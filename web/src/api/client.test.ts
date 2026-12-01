import { beforeAll, describe, expect, it } from "vitest";
import { ApiError, errorMessage } from "@/api/client";
import { setLocale } from "@/lib/i18n";

describe("errorMessage", () => {
  beforeAll(() => setLocale("en"));

  it("preserves localized API errors", () => {
    expect(errorMessage(new ApiError(400, "invalid_request", "Invalid request"))).toBe("Invalid request");
  });

  it("does not expose raw network or internal JavaScript errors", () => {
    expect(errorMessage(new TypeError("Failed to fetch"))).toBe("Network request failed. Check your connection and try again.");
    expect(errorMessage(new Error("unexpected internal detail"))).toBe("Operation failed. Please try again.");
  });
});
