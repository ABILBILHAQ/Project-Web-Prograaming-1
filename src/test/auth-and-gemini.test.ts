import { describe, it, expect, beforeEach } from "vitest";
import {
  getAdminSession,
  setAdminSession,
  clearAdminSession,
  getStoredFeedbacks,
  addStoredFeedback,
  deleteStoredFeedback,
  deleteAllStoredFeedbacks,
  maskAnonymousName,
  formatPublicFeedbackName,
} from "@/lib/feedbackStore";
import {
  analyzeSentimentLocally,
  generateRecommendationWithGemini,
} from "@/lib/gemini";
import { detectProfanity } from "@/lib/profanity";

describe("Feedback Store & Admin Auth", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("should manage admin session correctly", () => {
    expect(getAdminSession()).toBeNull();

    const session = setAdminSession("admin@pkkmb.ac.id");
    expect(session.role).toBe("admin");
    expect(session.user.email).toBe("admin@pkkmb.ac.id");

    expect(getAdminSession()?.user.email).toBe("admin@pkkmb.ac.id");

    clearAdminSession();
    expect(getAdminSession()).toBeNull();
  });

  it("should initialize default feedbacks and allow CRUD operations", () => {
    const list = getStoredFeedbacks();
    expect(list.length).toBeGreaterThan(0);

    const newFeedback = addStoredFeedback({
      name: "Test User",
      prodi: "Informatika",
      comment: "Acara sangat memuaskan dan berkesan!",
      sentiment: "positive",
      confidence: 0.95,
    });

    expect(newFeedback.id).toBeDefined();
    const afterAdd = getStoredFeedbacks();
    expect(afterAdd[0].id).toBe(newFeedback.id);

    deleteStoredFeedback(newFeedback.id);
    const afterDelete = getStoredFeedbacks();
    expect(afterDelete.find((f) => f.id === newFeedback.id)).toBeUndefined();

    deleteAllStoredFeedbacks();
    expect(getStoredFeedbacks().length).toBeGreaterThan(0); // auto re-seeds if empty
  });

  it("should mask middle letters with '*' for public anonymous display while keeping full name for admin", () => {
    expect(maskAnonymousName("Rizky")).toBe("R***y");
    expect(maskAnonymousName("Budi")).toBe("B**i");
    expect(maskAnonymousName("Adi")).toBe("A*i");
    expect(maskAnonymousName("Al")).toBe("A*l");
    expect(maskAnonymousName("Muhammad Rizky")).toBe("M******d R***y");

    const anonRow = addStoredFeedback({
      name: "Muhammad Rizky",
      is_anonymous: true,
      prodi: "Teknik Informatika",
      comment: "Acaranya seru banget!",
      sentiment: "positive",
      confidence: 0.94,
    });

    // Di publik (Dashboard): huruf tengah disamarkan dengan "*"
    expect(formatPublicFeedbackName(anonRow)).toBe("M******d R***y");
    // Di Admin: nama lengkap asli tetap utuh (tidak anonim)
    expect(anonRow.name).toBe("Muhammad Rizky");

    const publicRow = addStoredFeedback({
      name: "Aisyah Putri",
      is_anonymous: false,
      prodi: "Sistem Informasi",
      comment: "Sangat bermanfaat!",
      sentiment: "positive",
      confidence: 0.91,
    });
    expect(formatPublicFeedbackName(publicRow)).toBe("Aisyah Putri");
    expect(publicRow.name).toBe("Aisyah Putri");
  });
});

describe("Gemini & Sentiment Analysis Service", () => {
  it("should classify positive sentiment correctly", () => {
    const res = analyzeSentimentLocally("Kegiatan PKKMB sangat seru, informatif, dan kakak panitianya ramah sekali!");
    expect(res.sentiment).toBe("positive");
    expect(res.confidence).toBeGreaterThan(0.7);
    expect(res.reasoning).toBeTruthy();
  });

  it("should classify negative sentiment correctly", () => {
    const res = analyzeSentimentLocally("Acaranya membosankan, sound system rusak dan rundown molor sekali.");
    expect(res.sentiment).toBe("negative");
    expect(res.confidence).toBeGreaterThan(0.7);
    expect(res.reasoning).toBeTruthy();
  });

  it("should classify neutral sentiment correctly", () => {
    const res = analyzeSentimentLocally("Informasi mengenai jadwal orientasi kampus telah dibagikan.");
    expect(res.sentiment).toBe("neutral");
  });

  // ── Bahasa Gaul / Slang ──

  it("should detect positive slang: mantul, kece, gokil", () => {
    const res = analyzeSentimentLocally("Acaranya mantul kece abis, kakak panitianya gokil seru bgt!");
    expect(res.sentiment).toBe("positive");
  });

  it("should detect positive slang: josss, gaskeun, sabi", () => {
    const res = analyzeSentimentLocally("Josss gaskeun sabi banget nih PKKMB nya, sat set beres semua.");
    expect(res.sentiment).toBe("positive");
  });

  it("should detect negative slang: zonk, bete, males", () => {
    const res = analyzeSentimentLocally("Zonk bete banget acaranya, males ikut karena garing ngebosenin.");
    expect(res.sentiment).toBe("negative");
  });

  it("should detect negative slang: cringe, ambyar, bikin males", () => {
    const res = analyzeSentimentLocally("Cringe parah sih ice breaking nya, ambyar bikin males semua.");
    expect(res.sentiment).toBe("negative");
  });

  it("should detect negative slang: capek bgt, nyiksa, buang waktu", () => {
    const res = analyzeSentimentLocally("Capek bgt nyiksa banget, buang waktu doang acara ini.");
    expect(res.sentiment).toBe("negative");
  });

  // ── Bahasa Campuran Indo-English ──

  it("should detect positive mixed: good vibes, so fun, amazing", () => {
    const res = analyzeSentimentLocally("Good vibes banget PKKMB nya, so fun and amazing experience!");
    expect(res.sentiment).toBe("positive");
  });

  it("should detect positive mixed: worth it, well organized", () => {
    const res = analyzeSentimentLocally("Totally worth it, well organized dan super helpful kakak mentornya.");
    expect(res.sentiment).toBe("positive");
  });

  it("should detect negative mixed: so boring, waste of time", () => {
    const res = analyzeSentimentLocally("So boring, literally waste of time dan bikin exhausted.");
    expect(res.sentiment).toBe("negative");
  });

  it("should detect negative mixed: not worth it, disappointing", () => {
    const res = analyzeSentimentLocally("Not worth it sih, disappointing dan unprofessional banget panitia nya.");
    expect(res.sentiment).toBe("negative");
  });

  // ── Negasi Gaul ──

  it("should handle gaul negation: gak seru, ga bagus", () => {
    const res = analyzeSentimentLocally("Gak seru ga bagus acaranya, nggak menarik sama sekali.");
    expect(res.sentiment).toBe("negative");
  });

  it("should handle negated negative (double negation becomes positive-ish)", () => {
    const res = analyzeSentimentLocally("Ternyata gak jelek juga sih, lumayan bagus mantap.");
    expect(res.sentiment).toBe("positive");
  });

  // ── Singkatan & Typo ──

  it("should detect positive abbreviations: makasih, sipp, mantep", () => {
    const res = analyzeSentimentLocally("Makasih bgt kakak panitia, sipp mantep acaranya!");
    expect(res.sentiment).toBe("positive");
  });

  // ── Slang Viral, Kampus, Daerah & Jaksel Baru ──

  it("should detect viral & campus positive slang: menyala abangku, gacor, materi daging, gercep, pw", () => {
    const res = analyzeSentimentLocally("Menyala abangku! Pematerinya gacor parah, materi daging semua, panitianya gercep dan tempatnya pw banget.");
    expect(res.sentiment).toBe("positive");
  });

  it("should detect regional positive slang: mbois pol, hade pisan, rancak bana, matur nuwun", () => {
    const res = analyzeSentimentLocally("Acaranya mbois pol, hade pisan pokonya rancak bana, matur nuwun kakak panitia!");
    expect(res.sentiment).toBe("positive");
  });

  it("should detect positive slang modifier 'parah' after positive word: ramah parah, seru parah", () => {
    const res = analyzeSentimentLocally("Kakak pendampingnya ramah parah dan gamesnya seru parah!");
    expect(res.sentiment).toBe("positive");
  });

  it("should handle elongated words typed by netizens: seruuuuu, kerennnn, boseeennn, capekkkk", () => {
    const pos = analyzeSentimentLocally("Acaranya seruuuuu dan kerennnn bangetttt!");
    expect(pos.sentiment).toBe("positive");

    const neg = analyzeSentimentLocally("Sumpah boseeennn dan capekkkk bangetttt di aula.");
    expect(neg.sentiment).toBe("negative");
  });

  it("should detect campus negative slang: ngaret, jam karet, komdis jutek, sumuk, boncos waktu", () => {
    const res = analyzeSentimentLocally("Rundown ngaret jam karet, ruangannya sumuk gerah pol, panitianya jutek dan ngegas mulu.");
    expect(res.sentiment).toBe("negative");
  });

  it("should detect Jaksel & Gen-Z mixed expressions: jujurly, high effort, red flag, hectic parah, drained", () => {
    const pos = analyzeSentimentLocally("Jujurly acaranya high effort banget, dapet insight baru dan absolute cinema!");
    expect(pos.sentiment).toBe("positive");

    const neg = analyzeSentimentLocally("Jujurly kecewa sih, jadwalnya hectic parah bikin social battery habis dan drained banget, big red flag.");
    expect(neg.sentiment).toBe("negative");
  });

  it("should handle fused & bridged negations: gaseru, gak terlalu bagus, ga worth it, nggak bikin bosen", () => {
    expect(analyzeSentimentLocally("Acaranya gaseru dan gajelas banget.").sentiment).toBe("negative");
    expect(analyzeSentimentLocally("Materinya gak terlalu bagus dan ga worth it.").sentiment).toBe("negative");
    expect(analyzeSentimentLocally("Untungnya pematerinya asik jadi nggak bikin bosen.").sentiment).toBe("positive");
    expect(analyzeSentimentLocally("Panas banget sih emang di lapangan.").sentiment).toBe("negative");
  });

  it("should generate structured recommendations tailored to specific comment content and sentiment", async () => {
    const soundNeg = await generateRecommendationWithGemini({
      comment: "Sound system di aula sering mati sehingga materi tidak terdengar.",
      sentiment: "negative",
      confidence: 0.88,
      prodi: "Teknik Elektro",
    });

    const ishomaNeutral = await generateRecommendationWithGemini({
      comment: "Acara pembukaannya megah dan sangat berkesan, namun waktu istirahat dan ibadah siang terasa agak terburu-buru.",
      sentiment: "neutral",
      confidence: 0.78,
      prodi: "Sistem Informasi",
    });

    const tugasNeg = await generateRecommendationWithGemini({
      comment: "Penugasan resume materi PKKMB agak terlalu banyak dalam tenggat waktu yang sempit, mahasiswa baru jadi kurang tidur.",
      sentiment: "negative",
      confidence: 0.92,
      prodi: "Ilmu Komunikasi",
    });

    const ukmPos = await generateRecommendationWithGemini({
      comment: "Expo UKM dan organisasi mahasiswa sangat inspiratif! Saya jadi tahu minat organisasi yang ingin diikuti.",
      sentiment: "positive",
      confidence: 0.94,
      prodi: "Manajemen",
    });

    expect(soundNeg.text).toContain("RINGKASAN");
    expect(soundNeg.text).toContain("REKOMENDASI TINDAKAN KONKRET");
    expect(soundNeg.text.toLowerCase()).toMatch(/mikrofon|speaker|sound/);

    // Komentar netral kontras (pembukaan megah + istirahat/ibadah terburu-buru) membahas kedua aspek spesifik
    expect(ishomaNeutral.text.toLowerCase()).toMatch(/ishoma|ibadah/);
    expect(ishomaNeutral.text).not.toEqual(soundNeg.text);

    // Dua komentar negatif dengan topik berbeda menghasilkan tindakan konkret yang berbeda pula
    expect(tugasNeg.text.toLowerCase()).toMatch(/resume|deadline|tidur/);
    expect(tugasNeg.text).not.toEqual(soundNeg.text);

    // Komentar positif tentang UKM menghasilkan rekomendasi spesifik UKM/ormawa
    expect(ukmPos.text.toLowerCase()).toMatch(/ukm|ormawa|recruitment/);
    expect(ukmPos.text).not.toEqual(ishomaNeutral.text);
  });
});

describe("Profanity, Impoliteness & Vulgarity Detector", () => {
  it("should detect rude/swearing words (kata kasar) including abbreviations and regional/English curses", () => {
    const r1 = detectProfanity("Panitianya anjing bgst jancok!");
    expect(r1.hasProfanity).toBe(true);
    expect(r1.categories).toContain("kasar");

    const r2 = detectProfanity("What the fuck acara apaan ini pantek");
    expect(r2.hasProfanity).toBe(true);
    expect(r2.categories).toContain("kasar");
  });

  it("should detect impolite personal insults (kata tidak sopan)", () => {
    const r1 = detectProfanity("Pematerinya goblok dan tolol banyak bacot");
    expect(r1.hasProfanity).toBe(true);
    expect(r1.categories).toContain("tidak_sopan");

    const r2 = detectProfanity("Dasar otak udang dan panitia sampah");
    expect(r2.hasProfanity).toBe(true);
    expect(r2.categories).toContain("tidak_sopan");
  });

  it("should detect vulgar/dirty words (kata jorok)", () => {
    const r = detectProfanity("Komentar jorok kontol memek ngentot tai");
    expect(r.hasProfanity).toBe(true);
    expect(r.categories).toContain("jorok");
    // Pesan peringatan menyamarkan kata kotor dengan bintang
    expect(r.message).toContain("k****l");
  });

  it("should detect obfuscated profanity (leetspeak, elongation, dots/dashes)", () => {
    expect(detectProfanity("Dasar 4nj1ng dan g0bl0k").hasProfanity).toBe(true);
    expect(detectProfanity("Acaranya anjiiiing b4ngsaattt").hasProfanity).toBe(true);
    expect(detectProfanity("Komentar a.n.j.i.n.g dan k-o-n-t-o-l").hasProfanity).toBe(true);
    expect(detectProfanity("Woi @su anj!ng").hasProfanity).toBe(true);
  });

  it("should NOT block polite constructive campus criticism or safe words with similar substrings", () => {
    expect(detectProfanity("Banyak sampah berserakan di lantai aula dan toilet kotor.").hasProfanity).toBe(false);
    expect(detectProfanity("Tim medis dan K3 PKKMB sangat sigap membantu mahasiswa!").hasProfanity).toBe(false);
    expect(detectProfanity("Acaranya keren gila! Analisis materinya sangat detail dan santai.").hasProfanity).toBe(false);
    expect(detectProfanity("Mohon tindak tegas apabila ada pelecehan verbal atau perpeloncoan.").hasProfanity).toBe(false);
    expect(detectProfanity("Rundown acara molor dan ruangan terasa panas.").hasProfanity).toBe(false);
  });

  it("should detect suffixed bad words (-nya, -mu, -lu, -lo, ke-...-an) and hard-block addStoredFeedback", () => {
    expect(detectProfanity("Gobloknya minta ampun").hasProfanity).toBe(true);
    expect(detectProfanity("Bacotmu berisik anjinglu").hasProfanity).toBe(true);
    expect(detectProfanity("Ketololan yang berulang").hasProfanity).toBe(true);
    // Kosakata baru dari server/src/lib/profanity.js (single source of truth)
    expect(detectProfanity("Dasar tulul").hasProfanity).toBe(true);
    expect(detectProfanity("Panitia tlll").hasProfanity).toBe(true);
    expect(detectProfanity("Acaranya tlul").hasProfanity).toBe(true);

    expect(() =>
      addStoredFeedback({
        name: "Budi",
        prodi: "Teknik Informatika",
        comment: "Acaranya anjing bangsat",
        sentiment: "negative",
        confidence: 0.9,
      })
    ).toThrow(/Diblokir/i);
  });
});
