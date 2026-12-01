import { beforeAll, describe, expect, it } from "vitest";
import { setLocale } from "@/lib/i18n";
import {
  actorTypeLabel,
  auditActionLabel,
  auditActionOptions,
  auditMessageLabel,
  auditTargetIdLabel,
  authTypeLabel,
  contentKindLabel,
  jobErrorLabel,
  jobProgressLabel,
  jobTypeLabel,
  mediaTypeLabel,
  registryEventLabel,
  scopeLabel,
  targetTypeLabel,
  uploadStateLabel,
  upstreamHealthMessageLabel,
} from "@/lib/labels";

function expectLocalizedEnglish(value: string) {
  expect(value).not.toBe("");
  expect(value).not.toMatch(/[\u3400-\u9fff]/);
}

describe("dynamic label localization", () => {
  beforeAll(() => setLocale("en"));

  it("localizes registry and account enums", () => {
    for (const value of ["manifest", "blob", "unknown"]) expectLocalizedEnglish(contentKindLabel(value));
    for (const value of [
      "application/vnd.oci.image.index.v1+json",
      "application/vnd.oci.image.manifest.v1+json",
      "application/vnd.oci.image.config.v1+json",
      "application/vnd.oci.image.layer.v1.tar+gzip",
      "application/vnd.oci.empty.v1+json",
      "unknown",
    ]) expectLocalizedEnglish(mediaTypeLabel(value));
    for (const value of ["pull", "push", "delete", "manage", "admin", "unknown"]) expectLocalizedEnglish(scopeLabel(value));
    for (const value of ["anonymous", "challenge", "basic", "bearer", "unknown"]) expectLocalizedEnglish(authTypeLabel(value));
  });

  it("localizes audit, job, upload, and upstream messages", () => {
    for (const value of ["storage.gc", "storage.fsck", "cache.eviction", "unknown"]) expectLocalizedEnglish(jobTypeLabel(value));
    for (const value of ["user", "anonymous", "token", "system", "unknown"]) expectLocalizedEnglish(actorTypeLabel(value));
    for (const value of ["user", "token", "upstream", "repository", "upload", "cache", "config", "storage", "unknown"]) expectLocalizedEnglish(targetTypeLabel(value));
    for (const value of ["manifest.pull", "blob.pull", "manifest.cache", "blob.cache", "unknown"]) expectLocalizedEnglish(registryEventLabel(value));
    for (const value of ["created", "uploading", "completed", "cancelled", "unknown"]) expectLocalizedEnglish(uploadStateLabel(value));
    for (const action of auditActionOptions()) expectLocalizedEnglish(action.label);
    for (const value of ["config.runtime.update", "auth.login.failure", "unknown"]) expectLocalizedEnglish(auditActionLabel(value));
    for (const value of ["invalid credentials", "login rate limited", "current password is incorrect", "range request streamed without caching", "cache bypass", "process restarted", "job_123", "unexpected failure text"]) expectLocalizedEnglish(auditMessageLabel(value));
    for (const value of ["配置更新", "invalid credentials", "unexpected failure text"]) expectLocalizedEnglish(jobErrorLabel(value));
    for (const value of ["collecting orphan content and cache eviction candidates", "evicting digest 1/3", "unknown"]) expectLocalizedEnglish(jobProgressLabel(value));
    for (const value of ["upstream returned HTTP 401", "upstream token endpoint returned 500", "dial tcp: connection refused", "unknown"]) expectLocalizedEnglish(upstreamHealthMessageLabel(value));
    for (const value of ["registry-auth", "web-session", "unknown"]) expectLocalizedEnglish(auditTargetIdLabel("config", value));
    for (const value of ["settings", "gc", "unknown"]) expectLocalizedEnglish(auditTargetIdLabel("storage", value));
  });
});
