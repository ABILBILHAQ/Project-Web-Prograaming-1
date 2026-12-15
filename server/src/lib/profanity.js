/**
 * profanity.js
 * SATU SUMBER KAMUS UTAMA (Single Source of Truth) untuk Frontend (Vite/React) & Backend (Express).
 * Tambahkan kosakata baru langsung pada array KATA_KASAR, KATA_TIDAK_SOPAN, KATA_JOROK,
 * atau FRASA_TERLARANG di bawah ini — otomatis berlaku di Form Web maupun API Server.
 * (Mendukung kata tunggal, frasa multi-kata, maupun huruf besar/kecil).
 */

export const KATA_KASAR = [
  "anjing", "anj", "anjg", "ajg", "anying", "anjying", "njing", "njink", "anjink", "anjrit", "anjrot", "anjir", "anjirr",
  "babi", "babik", "celeng", "bagong", "monyet", "kunyuk", "anjay",
  "bangsat", "bngst", "bgst", "bangsad",
  "bajingan", "bjngn", "bajindul",
  "brengsek", "brngsk", "berengsek",
  "keparat", "bedebah", "kampret", "kmprt", "kampang", "kmpng",
  "ngehe", "ngehek", "sialan", "laknat", "jahanam", "iblis", "setan", "dajjal",
  "biadab", "kebiadaban", "kurangajar", "sontoloyo", "jadah", "haramjadah",
  "bangkai", "bangke", "bangkee", "modar", "mampos", "matek", "bongko",
  "asu", "asw", "jancok", "jancuk", "jncok", "jncuk", "dancok", "dancuk", "diancok", "ancok", "ancuk", "cuk",
  "matamu", "ndasmu", "raimu", "dapuranmu", "cangkemmu", "cangkeman", "gundulmu", "dengkulmu", "mbahmu",
  "kehed", "koplok", "koplak", "somplak", "geblek", "belegug", "borokokok", "siah", "goblog", "koclok", "semprul",
  "pantek", "pantak", "pante", "kimak", "kimbek", "pukimak", "pukima", "pukimai", "puki",
  "cibai", "cibay", "lancau", "lanciau", "sundal", "sundala", "telaso", "tailaso",
  "fuck", "fucking", "fucker", "motherfucker", "fuckyou", "fucku", "fck", "fcku", "fuk", "fak", "fakk", "fakyu", "fakju",
  "stfu", "gtfo", "mofo",
  "shit", "shitty", "bullshit", "bitch", "btch", "bitchy", "bastard", "asshole", "arsehole",
  "dickhead", "dumbass", "jackass", "scumbag", "prick", "wanker", "twat", "douche", "douchebag", "cunt",
];

export const KATA_TIDAK_SOPAN = [
  "goblok", "gblk", "gubluk", "goblug", "kegoblokan",
  "tulul", "tlll", "tll", "tlul", "tlol", "tolol", "ketololan",
  "bego", "begok", "bgo", "bgu", "konyol", "konyolnya",
  "bodoh", "bdoh", "bdh", "kebodohan", "bonga", "bongak",
  "dongo", "dongok", "dng", "idiot", "dungu", "pandir", "oon", "bloon", "pekok",
  "sinting", "sableng", "sarap", "gendeng",
  "bacot", "bacod", "bcd", "nyocot", "cocot", "cocotmu",
  "pecundang", "penjilat", "benalu", "munafik", "murahan", "rendahan",
  "bapakmu", "bapaklu", "emaklu", "emakmu", "nenekmu", "neneklu", "otakmu", "otaklu", "mukalu", "mulutlu",
  "moron", "retard", "retarded",
];

export const KATA_JOROK = [
  "kontol", "kntl", "kntol", "konthol", "kondol",
  "memek", "mmk", "mmek", "pepek", "ppk", "ppek", "tempik", "tempek", "turuk", "nonok",
  "titit", "titid", "tytyd", "itil", "klitoris", "jembut", "jmbt", "jembod",
  "peler", "pler", "pelir", "peli", "pentil", "toket", "tetek", "nenen",
  "pantat", "bokong", "silit", "bool", "dubur", "anus", "sempak",
  "ngentot", "ngntt", "ngentod", "ngntd", "entot", "entod",
  "ngewe", "ngwe", "ewe", "ngewek", "kenthu", "kentu", "wikwik", "skidipapap",
  "coli", "colmek", "clmk", "ngocok", "onani", "masturbasi", "sepong", "nyepong", "blowjob", "handjob", "sodomi",
  "bokep", "bkp", "porno", "porn", "hentai", "ecchi", "jav",
  "sange", "sangean", "sagne", "horny", "mesum", "cabul", "bejat", "birahi", "bugil", "telanjang", "openbo",
  "lonte", "pelacur", "jablay", "perek", "lacur", "psk", "mucikari", "germo",
  "tai", "taik", "tahi", "taek", "berak", "mencret", "ngising", "modol", "eek",
  "dick", "cock", "penis", "vagina", "pussy", "boobs", "tits", "tiddies", "cum", "cumshot", "jizz", "fap",
  "nude", "nudes", "slut", "whore", "nsfw", "kentu", "kenta", "kenta kentu",
];

export const FRASA_TERLARANG = [
  { phrase: "kurang ajar", category: "tidak_sopan" },
  { phrase: "otak udang", category: "tidak_sopan" },
  { phrase: "otak kosong", category: "tidak_sopan" },
  { phrase: "otak pea", category: "tidak_sopan" },
  { phrase: "otak sampah", category: "tidak_sopan" },
  { phrase: "gak punya otak", category: "tidak_sopan" },
  { phrase: "ga punya otak", category: "tidak_sopan" },
  { phrase: "tidak punya otak", category: "tidak_sopan" },
  { phrase: "gak berotak", category: "tidak_sopan" },
  { phrase: "ga berotak", category: "tidak_sopan" },
  { phrase: "ga tau diri", category: "tidak_sopan" },
  { phrase: "gak tau diri", category: "tidak_sopan" },
  { phrase: "tidak tahu diri", category: "tidak_sopan" },
  { phrase: "tutup mulut", category: "tidak_sopan" },
  { phrase: "banyak bacot", category: "tidak_sopan" },
  { phrase: "diam lu", category: "tidak_sopan" },
  { phrase: "diem lu", category: "tidak_sopan" },
  { phrase: "brisik lu", category: "tidak_sopan" },
  { phrase: "bapak lu", category: "tidak_sopan" },
  { phrase: "bapak lo", category: "tidak_sopan" },
  { phrase: "emak lu", category: "tidak_sopan" },
  { phrase: "emak lo", category: "tidak_sopan" },
  { phrase: "muka lu", category: "tidak_sopan" },
  { phrase: "muka lo", category: "tidak_sopan" },
  { phrase: "otak lu", category: "tidak_sopan" },
  { phrase: "otak lo", category: "tidak_sopan" },
  { phrase: "mulut sampah", category: "tidak_sopan" },
  { phrase: "panitia sampah", category: "tidak_sopan" },
  { phrase: "acara sampah", category: "tidak_sopan" },
  { phrase: "kampus sampah", category: "tidak_sopan" },
  { phrase: "manusia sampah", category: "tidak_sopan" },
  { phrase: "orang sampah", category: "tidak_sopan" },
  { phrase: "dasar sampah", category: "tidak_sopan" },
  { phrase: "sampah banget", category: "tidak_sopan" },
  { phrase: "sampah masyarakat", category: "tidak_sopan" },
  { phrase: "anak haram", category: "kasar" },
  { phrase: "anak jadah", category: "kasar" },
  { phrase: "haram jadah", category: "kasar" },
  { phrase: "mati aja", category: "kasar" },
  { phrase: "mampus lu", category: "kasar" },
  { phrase: "mampus lo", category: "kasar" },
  { phrase: "fuck you", category: "kasar" },
  { phrase: "makan tai", category: "jorok" },
  { phrase: "biji pelir", category: "jorok" },
  { phrase: "open bo", category: "jorok" },
  { phrase: "ayam kampus", category: "jorok" },
  { phrase: "ena ena", category: "jorok" },
];

const WORD_MAP = new Map();
const PHRASE_LIST = FRASA_TERLARANG.map((f) => ({
  phrase: String(f.phrase || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(),
  category: f.category,
})).filter((f) => f.phrase);

export function registerProfanityTerms(terms, category) {
  for (const raw of terms) {
    const clean = String(raw || "").toLowerCase().trim();
    if (!clean) continue;
    if (/\s/.test(clean)) {
      const normPhrase = clean.replace(/[^a-z0-9]+/g, " ").trim();
      if (normPhrase && !PHRASE_LIST.some((p) => p.phrase === normPhrase)) {
        PHRASE_LIST.push({ phrase: normPhrase, category });
      }
    } else {
      WORD_MAP.set(clean, category);
    }
  }
}

registerProfanityTerms(KATA_KASAR, "kasar");
registerProfanityTerms(KATA_TIDAK_SOPAN, "tidak_sopan");
registerProfanityTerms(KATA_JOROK, "jorok");

const CATEGORY_LABELS = {
  kasar: "kata kasar/umpatan",
  tidak_sopan: "kata tidak sopan",
  jorok: "kata jorok/vulgar",
};

const ENCLITIC_SUFFIXES = ["nya", "mu", "lu", "lo", "ku"];

export function maskProfaneWord(word) {
  const chars = Array.from(String(word || "").trim());
  if (chars.length <= 2) return `${chars[0] || "*"}*`;
  return `${chars[0]}${"*".repeat(Math.min(6, chars.length - 2))}${chars[chars.length - 1]}`;
}

function decodeLeet(token) {
  return token
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4|@/g, "a")
    .replace(/5|\$/g, "s")
    .replace(/7/g, "t");
}

function generateCandidates(rawToken) {
  const candidates = new Set();
  const addVariants = (base) => {
    if (!base) return;
    const forms = new Set([base]);
    // Variasi penyusutan huruf berulang (3x -> 3, 2, atau 1 huruf, mis. "tlllll" -> "tlll", "tll", "tl")
    forms.add(base.replace(/([a-z])\1{3,}/g, "$1$1$1"));
    forms.add(base.replace(/([a-z])\1{2,}/g, "$1$1"));
    forms.add(base.replace(/([a-z])\1{2,}/g, "$1"));
    const c2 = base.replace(/([a-z])\1+/g, "$1");
    if (c2.length >= 3) forms.add(c2);

    for (const f of forms) {
      if (!f) continue;
      candidates.add(f);
      for (const suf of ENCLITIC_SUFFIXES) {
        if (f.endsWith(suf) && f.length - suf.length >= 3) {
          candidates.add(f.slice(0, -suf.length));
        }
      }
      if (f.startsWith("ke") && f.endsWith("an") && f.length - 4 >= 4) {
        candidates.add(f.slice(2, -2));
      }
    }
  };

  if (/^[a-z]+$/.test(rawToken)) {
    addVariants(rawToken);
  }
  if (/[013457@$]/.test(rawToken) && /[a-z@]/.test(rawToken)) {
    const decoded = decodeLeet(rawToken).replace(/[^a-z]/g, "");
    if (decoded.length >= 2) addVariants(decoded);
  }
  return Array.from(candidates);
}

export function detectProfanity(text) {
  if (!text || !String(text).trim()) {
    return { hasProfanity: false, matches: [], categories: [], message: "" };
  }

  let working = String(text).toLowerCase();
  working = working.replace(/(?:^|(?<=\s))([a-z0-9](?:[.\-_][a-z0-9]){2,})(?=$|\s)/g, (m) =>
    m.replace(/[.\-_]/g, "")
  );
  working = working.replace(/([a-z0-9])!+([a-z0-9])/g, "$1i$2");

  const matches = [];
  const seen = new Set();

  const cleanSpaced = working.replace(/[^a-z0-9]+/g, " ").trim();
  const padded = ` ${cleanSpaced} `;
  for (const { phrase, category } of PHRASE_LIST) {
    if (padded.includes(` ${phrase} `) && !seen.has(phrase)) {
      seen.add(phrase);
      matches.push({
        word: phrase,
        masked: phrase.split(" ").map(maskProfaneWord).join(" "),
        canonical: phrase,
        category,
      });
    }
  }

  const tokens = working.split(/[^a-z0-9@$]+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const nextTok = i + 1 < tokens.length ? tokens[i + 1] : "";
    for (const candidate of generateCandidates(tok)) {
      const cat = WORD_MAP.get(candidate);
      if (cat) {
        if (candidate === "tai" && nextTok === "lalat") break;
        if (!seen.has(candidate)) {
          seen.add(candidate);
          matches.push({
            word: tok,
            masked: maskProfaneWord(tok),
            canonical: candidate,
            category: cat,
          });
        }
        break;
      }
    }
  }

  if (matches.length === 0) {
    return { hasProfanity: false, matches: [], categories: [], message: "" };
  }

  const categories = Array.from(new Set(matches.map((m) => m.category)));
  const labelText = categories.map((c) => CATEGORY_LABELS[c]).join(", ");
  const maskedList = matches.map((m) => `"${m.masked}"`).join(", ");

  return {
    hasProfanity: true,
    matches,
    categories,
    message: `Diblokir karena mengandung ${labelText} (${maskedList}). Hapus kata tersebut untuk membuka kunci pengiriman.`,
  };
}
