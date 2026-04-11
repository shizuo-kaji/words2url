// Unicode letters (\p{L}), digits (\p{N}), 1–24 characters
const WORD_PATTERN = /^[\p{L}\p{N}]{1,24}$/u;

export type TripletParts = {
  word1: string;
  word2: string;
  word3: string;
  tripletKey: string;
  tripletSlug: string;
};

function normalizeWord(raw: string, label: string) {
  const normalized = raw.trim().toLowerCase();

  if (!WORD_PATTERN.test(normalized)) {
    throw new Error(`${label} must be 1–24 letters, digits, or Unicode characters.`);
  }

  return normalized;
}

function normalizeOptionalWord(raw: string) {
  const normalized = raw.trim().toLowerCase();
  if (!normalized) {
    return "";
  }

  if (!WORD_PATTERN.test(normalized)) {
    throw new Error("Word 3 must be empty or 1–24 letters, digits, or Unicode characters.");
  }

  return normalized;
}

function toPascalCase(word: string) {
  return `${word[0].toUpperCase()}${word.slice(1)}`;
}

export function buildTriplet(word1: string, word2: string, word3: string): TripletParts {
  const normalized1 = normalizeWord(word1, "Word 1");
  const normalized2 = normalizeWord(word2, "Word 2");
  const normalized3 = normalizeOptionalWord(word3);
  const tripletKey = [normalized1, normalized2, normalized3].filter(Boolean).map(toPascalCase).join("");

  return {
    word1: normalized1,
    word2: normalized2,
    word3: normalized3,
    tripletKey,
    tripletSlug: tripletKey.toLowerCase()
  };
}

export function normalizeTripletLookup(input: string) {
  // Keep Unicode letters and digits, strip spaces/punctuation
  const cleaned = [...input].filter((ch) => /[\p{L}\p{N}]/u.test(ch)).join("").toLowerCase();
  if (!cleaned) {
    throw new Error("Triplet is empty.");
  }

  return cleaned;
}

export function buildAbsoluteTripletUrl(tripletKey: string) {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").trim().replace(/\/$/, "");
  return `${baseUrl}/${tripletKey}`;
}

export function validateTargetUrl(input: string) {
  const value = input.trim();
  const parsed = new URL(value);

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Target URL must start with http:// or https://.");
  }

  return parsed.toString();
}
