/**
 * Kid-safe text filtering and sanitization utility
 * Ensures user-entered strings in speech/text blocks are free of inappropriate content and obvious PII (e.g. phone numbers, emails).
 */

const BAD_WORDS = new Set([
  "damn",
  "hell",
  "crap",
  "hate",
  "stupid",
  "idiot",
  "ugly",
  "loser",
  "jerk",
  "kill",
  "die",
  "punch",
]);

// Basic PII regex patterns: emails, phone numbers (7+ contiguous digits)
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g;

export interface SanitizeResult {
  cleanedText: string;
  hasProfanity: boolean;
  hasPII: boolean;
}

export function sanitizeKidText(input: string): SanitizeResult {
  if (!input || typeof input !== "string") {
    return { cleanedText: "", hasProfanity: false, hasPII: false };
  }

  let text = input;
  let hasPII = false;
  let hasProfanity = false;

  // Mask emails
  if (EMAIL_REGEX.test(text)) {
    hasPII = true;
    text = text.replace(EMAIL_REGEX, "[email protected]");
  }

  // Mask phone numbers
  if (PHONE_REGEX.test(text)) {
    hasPII = true;
    text = text.replace(PHONE_REGEX, "[phone number]");
  }

  // Mask bad words
  const words = text.split(/\b/);
  const cleanedWords = words.map((word) => {
    const lower = word.toLowerCase();
    if (BAD_WORDS.has(lower)) {
      hasProfanity = true;
      return "🌸"; // Replace with friendly flower icon
    }
    return word;
  });

  return {
    cleanedText: cleanedWords.join(""),
    hasProfanity,
    hasPII,
  };
}
