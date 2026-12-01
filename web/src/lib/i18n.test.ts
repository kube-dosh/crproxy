import { afterEach, describe, expect, it, vi } from "vitest";

type LocaleModule = typeof import("./i18n");

function installBrowser(storedLocale?: string) {
  const storage = new Map<string, string>();
  if (storedLocale) storage.set("crproxy-locale", storedLocale);
  const description = { content: "" };
  const documentElement = { lang: "" };
  const setItem = vi.fn((key: string, value: string) => storage.set(key, value));

  vi.stubGlobal("window", {
    localStorage: {
      getItem: vi.fn((key: string) => storage.get(key) ?? null),
      setItem,
    },
  });
  vi.stubGlobal("document", {
    documentElement,
    querySelector: vi.fn((selector: string) => selector === 'meta[name="description"]' ? description : null),
  });

  return { description, documentElement, setItem };
}

async function loadI18n(): Promise<LocaleModule> {
  vi.resetModules();
  return import("./i18n");
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("i18n", () => {
  it("defaults to English when no preference is stored", async () => {
    installBrowser();
    const i18n = await loadI18n();

    expect(i18n.getLocale()).toBe("en");
    expect(i18n.t("登录控制台")).toBe("Sign in");
    expect(i18n.dateLocale()).toBe("en-US");
    expect(i18n.acceptLanguage()).toBe("en-US,en;q=0.9");
  });

  it("restores a persisted Chinese preference", async () => {
    installBrowser("zh-CN");
    const i18n = await loadI18n();

    expect(i18n.getLocale()).toBe("zh-CN");
    expect(i18n.t("登录控制台")).toBe("登录控制台");
    expect(i18n.dateLocale()).toBe("zh-CN");
    expect(i18n.acceptLanguage()).toBe("zh-CN,zh;q=0.9,en;q=0.5");
  });

  it("updates persistence and document metadata when switching locale", async () => {
    const browser = installBrowser();
    const i18n = await loadI18n();

    i18n.setLocale("zh-CN");

    expect(i18n.getLocale()).toBe("zh-CN");
    expect(browser.documentElement.lang).toBe("zh-CN");
    expect(browser.description.content).toContain("镜像仓库");
    expect(browser.setItem).toHaveBeenCalledWith("crproxy-locale", "zh-CN");

    i18n.setLocale("en");

    expect(i18n.getLocale()).toBe("en");
    expect(browser.documentElement.lang).toBe("en");
    expect(browser.description.content).toContain("OCI registry");
  });

  it("interpolates named and positional parameters", async () => {
    installBrowser();
    const i18n = await loadI18n();

    expect(i18n.t("命中 {0}", { 0: 12 })).toBe("Hits 12");
    expect(i18n.tf`上游错误 ${7}`).toBe("Upstream errors 7");
    expect(i18n.t("已回收 {orphan} 项未使用数据，释放 {bytes}；清理 {evicted} 个缓存仓库。", {
      orphan: 2,
      bytes: "4 MiB",
      evicted: 1,
    })).toBe("Reclaimed 2 unused items and freed 4 MiB; cleaned 1 cache registries.");
  });
});
