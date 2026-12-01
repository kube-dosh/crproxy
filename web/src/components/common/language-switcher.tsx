import { Languages } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  return (
    <label className={cn("inline-flex h-9 items-center gap-1.5 rounded-md border bg-background px-2 text-xs text-muted-foreground shadow-sm", className)}>
      <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">{t("语言")}</span>
      <select
        aria-label={t("语言")}
        value={locale}
        onChange={(event) => setLocale(event.target.value as "en" | "zh-CN")}
        className="cursor-pointer bg-transparent pr-0.5 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="en">EN</option>
        <option value="zh-CN">{t("中文")}</option>
      </select>
    </label>
  );
}
