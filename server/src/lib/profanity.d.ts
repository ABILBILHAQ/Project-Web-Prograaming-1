export type ProfanityCategory = "kasar" | "tidak_sopan" | "jorok";

export interface ProfanityMatch {
  word: string;
  masked: string;
  canonical: string;
  category: ProfanityCategory;
}

export interface ProfanityCheckResult {
  hasProfanity: boolean;
  matches: ProfanityMatch[];
  categories: ProfanityCategory[];
  message: string;
}

export const KATA_KASAR: string[];
export const KATA_TIDAK_SOPAN: string[];
export const KATA_JOROK: string[];
export const FRASA_TERLARANG: Array<{ phrase: string; category: ProfanityCategory }>;

export function registerProfanityTerms(terms: string[], category: ProfanityCategory): void;
export function maskProfaneWord(word: string): string;
export function detectProfanity(text: string | null | undefined): ProfanityCheckResult;
