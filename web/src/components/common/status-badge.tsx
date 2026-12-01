import { hasTranslation, t } from "@/lib/i18n";
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ value, labels }: { value?: string; labels?: Record<string, string> }) {
  const normalized = value || "unknown";
  const variant = normalized === "success" || normalized === "healthy" || normalized === "succeeded" || normalized === "normal" || normalized === "active"
    ? "success"
    : normalized === "failure" || normalized === "failed" || normalized === "unhealthy" || normalized === "critical" || normalized === "emergency" || normalized === "error"
      ? "destructive"
      : normalized === "warning" || normalized === "high" || normalized === "stale" || normalized === "queued" || normalized === "running"
        ? "warning"
        : "secondary";
  const fallback: Record<string, string> = { unknown: t("未知"), success: t("成功"), healthy: t("健康"), unhealthy: t("异常"), failure: t("失败"), failed: t("失败"), error: t("错误"), queued: t("排队中"), running: t("运行中"), succeeded: t("已完成"), active: t("活跃"), stale: t("已过期"), normal: t("正常"), high: t("高水位"), critical: t("临界"), emergency: t("紧急"), denied: t("已拒绝"), accepted: t("已受理"), disabled: t("已停用"), pending: t("处理中") };
  return <Badge variant={variant}>{labels?.[normalized] ?? fallback[normalized] ?? (hasTranslation(normalized) ? t(normalized) : t("未知"))}</Badge>;
}
