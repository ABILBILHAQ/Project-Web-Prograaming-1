// Jembatan kamus tunggal: seluruh kosakata diambil langsung dari server/src/lib/profanity.js
// sehingga setiap penambahan kosakata baru di server/src/lib/profanity.js otomatis langsung
// aktif di form frontend (Vite/React) maupun API backend (Express) tanpa perlu edit dua file.

export {
  KATA_KASAR,
  KATA_TIDAK_SOPAN,
  KATA_JOROK,
  FRASA_TERLARANG,
  registerProfanityTerms,
  maskProfaneWord,
  detectProfanity,
  type ProfanityCategory,
  type ProfanityMatch,
  type ProfanityCheckResult,
} from "../../server/src/lib/profanity.js";
