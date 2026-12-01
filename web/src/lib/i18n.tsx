import { useSyncExternalStore, type ReactNode } from "react";
import { enMessages } from "@/lib/i18n/messages";

export type Locale = "en" | "zh-CN";
type MessageParams = Record<string, string | number>;

const STORAGE_KEY = "crproxy-locale";
const SUPPORTED_LOCALES: Locale[] = ["en", "zh-CN"];
const htmlLang: Record<Locale, string> = { en: "en", "zh-CN": "zh-CN" };
const metaDescription: Record<Locale, string> = {
  en: "CRProxy OCI registry and multi-upstream pull-through cache console.",
  "zh-CN": "CRProxy OCI 镜像仓库与多上游 Pull-Through Cache 管理台",
};

function readStoredLocale(): Locale {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value && SUPPORTED_LOCALES.includes(value as Locale)) return value as Locale;
  } catch {
    // Storage may be unavailable in privacy-restricted browser contexts.
  }
  return "en";
}

let currentLocale: Locale = typeof window === "undefined" ? "en" : readStoredLocale();
const listeners = new Set<() => void>();

function applyDocumentLocale(locale: Locale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = htmlLang[locale];
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) description.content = metaDescription[locale];
}

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale) {
  if (!SUPPORTED_LOCALES.includes(locale)) return;
  if (locale === currentLocale) return;
  currentLocale = locale;
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // The in-memory locale still works when persistent storage is unavailable.
  }
  applyDocumentLocale(locale);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function interpolate(message: string, params?: MessageParams) {
  if (!params) return message;
  return message.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

export function t(source: string, params?: MessageParams): string {
  const message = currentLocale === "zh-CN" ? source : (enMessages[source] ?? source);
  return interpolate(message, params);
}

export function tf(strings: TemplateStringsArray, ...values: unknown[]): string {
  const source = strings.reduce((message, segment, index) => message + segment + (index < values.length ? `{${index}}` : ""), "");
  const message = currentLocale === "zh-CN" ? source : (enMessages[source] ?? source);
  return message.replace(/\{(\d+)\}/g, (match, index: string) => {
    const value = values[Number(index)];
    return value === undefined ? match : String(value);
  });
}

export function dateLocale(): string {
  return currentLocale === "zh-CN" ? "zh-CN" : "en-US";
}

export function acceptLanguage(): string {
  return currentLocale === "zh-CN" ? "zh-CN,zh;q=0.9,en;q=0.5" : "en-US,en;q=0.9";
}

export function formatDateTime(value: string | number | Date, options: Intl.DateTimeFormatOptions = {}): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(dateLocale(), options);
}

export function useI18n() {
  const locale = useSyncExternalStore(subscribe, getLocale, getLocale);
  return { locale, setLocale, t, tf };
}

export function I18nProvider({ children }: { children: ReactNode }) {
  // Apply persisted preferences before the first paint path completes.
  applyDocumentLocale(currentLocale);
  return children;
}

export function hasTranslation(source: string): boolean {
  return Object.prototype.hasOwnProperty.call(enMessages, source);
}
