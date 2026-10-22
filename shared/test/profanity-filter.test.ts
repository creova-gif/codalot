import { describe, expect, it } from "vitest";
import { sanitizeKidText } from "../lib/filter";

describe("Kid-Safe Text Filter (shared/lib/filter.ts)", () => {
  it("passes through clean kid text untouched", () => {
    const input = "Hello Nova! Look at my purple sunflower 🌻";
    const res = sanitizeKidText(input);
    expect(res.cleanedText).toBe(input);
    expect(res.hasProfanity).toBe(false);
    expect(res.hasPII).toBe(false);
  });

  it("masks inappropriate words with a friendly flower emoji", () => {
    const input = "You are stupid and I hate this";
    const res = sanitizeKidText(input);
    expect(res.cleanedText).toContain("🌸");
    expect(res.cleanedText).not.toContain("stupid");
    expect(res.cleanedText).not.toContain("hate");
    expect(res.hasProfanity).toBe(true);
  });

  it("masks email addresses to protect kid privacy", () => {
    const input = "My email is kiddo123@example.com talk to me";
    const res = sanitizeKidText(input);
    expect(res.cleanedText).toContain("[email protected]");
    expect(res.cleanedText).not.toContain("kiddo123@example.com");
    expect(res.hasPII).toBe(true);
  });

  it("masks phone numbers to prevent PII exposure", () => {
    const input = "Call me at (555) 123-4567";
    const res = sanitizeKidText(input);
    expect(res.cleanedText).toContain("[phone number]");
    expect(res.hasPII).toBe(true);
  });
});
