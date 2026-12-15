import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { Loader2, Send, ArrowRight, CheckCircle2, Upload, FileSpreadsheet, FileText, UserRound, VenetianMask, ShieldAlert, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Layout } from "@/components/Layout";
import { SentimentBadge, type Sentiment } from "@/components/SentimentBadge";
import { supabase } from "@/integrations/supabase/client";
import {
  analyzeSentimentWithGemini,
  type SentimentAnalysisResult,
} from "@/lib/gemini";
import {
  addStoredFeedback,
  addBatchStoredFeedbacks,
  submitFeedbackWithSync,
  bulkSubmitFeedbackWithSync,
  getAdminSession,
  maskAnonymousName,
} from "@/lib/feedbackStore";
import { detectProfanity } from "@/lib/profanity";
import { toast } from "sonner";

const PRODI_OPTIONS = [
  {
    fakultas: "Fakultas Teknik",
    list: [
      "Teknik Informatika",
      "Teknik Sipil",
      "Teknik Elektro",
      "Teknik Mesin",
      "Teknik Industri",
      "Teknik Kimia",
    ],
  },
  {
    fakultas: "Fakultas Ekonomi & Bisnis",
    list: [
      "Manajemen",
      "Akuntansi",
      "Ekonomi Pembangunan",
      "Bisnis Digital",
    ],
  },
  {
    fakultas: "Fakultas Ilmu Komputer",
    list: [
      "Sistem Informasi",
      "Ilmu Komputer",
      "Teknologi Informasi",
      "Keamanan Siber",
    ],
  },
  {
    fakultas: "Fakultas Hukum",
    list: ["Ilmu Hukum"],
  },
  {
    fakultas: "Fakultas Ilmu Sosial & Politik",
    list: [
      "Ilmu Komunikasi",
      "Hubungan Internasional",
      "Administrasi Publik",
      "Sosiologi",
    ],
  },
  {
    fakultas: "Fakultas Kedokteran & Kesehatan",
    list: [
      "Kedokteran",
      "Keperawatan",
      "Farmasi",
      "Kesehatan Masyarakat",
      "Gizi",
    ],
  },
  {
    fakultas: "Fakultas Pertanian",
    list: [
      "Agribisnis",
      "Agroteknologi",
      "Peternakan",
      "Teknologi Pangan",
    ],
  },
  {
    fakultas: "Fakultas Pendidikan",
    list: [
      "Pendidikan Bahasa Indonesia",
      "Pendidikan Bahasa Inggris",
      "Pendidikan Matematika",
      "Pendidikan IPA",
      "PGSD",
    ],
  },
];

const feedbackSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama wajib diisi (minimal 2 karakter)")
    .max(100, "Nama maksimal 100 karakter"),
  prodi: z
    .string()
    .trim()
    .min(2, "Prodi/Fakultas wajib dipilih"),
  comment: z
    .string()
    .trim()
    .min(5, "Komentar minimal 5 karakter")
    .max(1000, "Komentar maksimal 1000 karakter"),
});

interface AnalysisResult extends SentimentAnalysisResult {}

const Feedback = () => {
  const [name, setName] = useState("");
  // Default anonim: identitas pengirim tidak disimpan kecuali responden memilih menampilkan nama
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submittedAsAnonymous, setSubmittedAsAnonymous] = useState(true);
  const [submittedName, setSubmittedName] = useState("");
  const [prodi, setProdi] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Deteksi & blokir kata tidak sopan, kasar, atau jorok secara real-time
  const nameProfanity = useMemo(() => detectProfanity(name), [name]);
  const commentProfanity = useMemo(() => detectProfanity(comment), [comment]);
  const isBlockedByProfanity = nameProfanity.hasProfanity || commentProfanity.hasProfanity;

  useEffect(() => {
    const checkAdmin = async () => {
      const localAdmin = getAdminSession();
      if (localAdmin) {
        setIsAdmin(true);
        return;
      }
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData?.session) return;
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", sessionData.session.user.id);
        setIsAdmin((roleData || []).some((r) => r.role === "admin"));
      } catch {}
    };
    checkAdmin();
  }, []);

  const parseCSV = (text: string): Record<string, string>[] => {
    const rows: string[][] = [];
    let cur: string[] = [];
    let field = "";
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuotes) {
        if (c === '"' && text[i + 1] === '"') {
          field += '"';
          i++;
        } else if (c === '"') {
          inQuotes = false;
        } else {
          field += c;
        }
      } else {
        if (c === '"') inQuotes = true;
        else if (c === ",") {
          cur.push(field);
          field = "";
        } else if (c === "\n" || c === "\r") {
          if (c === "\r" && text[i + 1] === "\n") i++;
          cur.push(field);
          field = "";
          if (cur.some((x) => x.length)) rows.push(cur);
          cur = [];
        } else field += c;
      }
    }
    if (field.length || cur.length) {
      cur.push(field);
      if (cur.some((x) => x.length)) rows.push(cur);
    }
    if (!rows.length) return [];
    const headers = rows[0].map((h) => h.trim().toLowerCase());
    return rows.slice(1).map((r) => {
      const o: Record<string, string> = {};
      headers.forEach((h, i) => (o[h] = (r[i] ?? "").trim()));
      return o;
    });
  };

  const handleImportFile = async (file: File) => {
    setImporting(true);
    try {
      const text = await file.text();
      let parsed: any[] = [];
      if (file.name.toLowerCase().endsWith(".json")) {
        const j = JSON.parse(text);
        parsed = Array.isArray(j) ? j : j.rows || [];
      } else {
        parsed = parseCSV(text);
      }

      const rows = parsed
        .map((r: any) => ({
          name: r.name || r.nama || null,
          prodi: r.prodi || r.fakultas || r["program studi"] || r["prodi/fakultas"] || "",
          comment: r.comment || r.komentar || r.ulasan || r.feedback || "",
          sentiment: (r.sentiment || r.sentimen || "").toLowerCase() || undefined,
          confidence: r.confidence ? Number(r.confidence) : undefined,
        }))
        .filter((r: any) => r.prodi && r.comment);

      if (!rows.length) {
        toast.error("File tidak berisi data valid. Pastikan ada kolom 'prodi' dan 'comment'.");
        return;
      }

      const VALID_SENTIMENTS = ["positive", "negative", "neutral"];
      const total = rows.length;
      const toInsert: Array<{
        name: string | null;
        prodi: string;
        comment: string;
        sentiment: Sentiment;
        confidence: number;
      }> = [];

      toast.info(`Memproses dan mengimpor ${total} baris feedback...`);

      const concurrency = 3;
      let idx = 0;
      const worker = async () => {
        while (idx < total) {
          const i = idx++;
          const r = rows[i];
          try {
            const prodi = (r.prodi || "").trim();
            const comment = (r.comment || "").trim();
            const name = r.name ? String(r.name).trim() || null : null;

            if (!prodi || prodi.length < 2 || !comment || comment.length < 5) continue;
            if (detectProfanity(name).hasProfanity || detectProfanity(comment).hasProfanity) continue;

            let sentiment: Sentiment | undefined =
              r.sentiment && VALID_SENTIMENTS.includes(r.sentiment)
                ? (r.sentiment as Sentiment)
                : undefined;
            let confidence = r.confidence ?? undefined;

            if (!sentiment) {
              const aiResult = await analyzeSentimentWithGemini(comment);
              sentiment = aiResult.sentiment;
              confidence = aiResult.confidence;
            }

            toInsert.push({
              name,
              prodi,
              comment,
              sentiment: sentiment || "neutral",
              confidence: confidence ?? 0.85,
            });
          } catch (e: any) {
            console.warn(`Error processing row ${i + 1}:`, e);
          }
        }
      };

      await Promise.all(Array.from({ length: concurrency }, worker));

      const inserted = await bulkSubmitFeedbackWithSync(toInsert);

      toast.success(`Berhasil mengimpor ${inserted.length} data feedback ke database.`);
    } catch (e: any) {
      toast.error(e?.message || "Gagal membaca file");
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const cleanName = name.trim();

    const parsed = feedbackSchema.safeParse({ name: cleanName, prodi, comment });
    const fieldErrors: Record<string, string> = {};
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        if (issue.path[0]) fieldErrors[String(issue.path[0])] = issue.message;
      });
    }

    if (nameProfanity.hasProfanity) {
      fieldErrors.name = nameProfanity.message;
    }
    if (commentProfanity.hasProfanity) {
      fieldErrors.comment = commentProfanity.message;
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      if (nameProfanity.hasProfanity || commentProfanity.hasProfanity) {
        toast.error("Pengiriman ditolak: mohon hapus kata tidak sopan, kasar, atau jorok terlebih dahulu.");
      }
      return;
    }

    setLoading(true);
    try {
      const aiResult = await analyzeSentimentWithGemini(comment);

      await submitFeedbackWithSync({
        name: cleanName,
        is_anonymous: isAnonymous,
        prodi,
        comment,
        sentiment: aiResult.sentiment,
        confidence: aiResult.confidence,
      });

      setSubmittedAsAnonymous(isAnonymous);
      setSubmittedName(cleanName);
      setResult(aiResult);
      toast.success("Feedback Anda berhasil dikirim dan tersimpan di database MySQL.");
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("Terjadi kendala saat menyimpan feedback.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setName("");
    setIsAnonymous(true);
    setProdi("");
    setComment("");
    setResult(null);
    setErrors({});
  };

  return (
    <Layout>
      <div className="container py-10 md:py-16 max-w-2xl">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-medium mb-3">
            <FileText className="h-3.5 w-3.5 text-primary" />
            Kuesioner Evaluasi Mahasiswa
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Form Evaluasi PKKMB</h1>
          <p className="text-muted-foreground">
            Sampaikan kesan, kritik, dan saran Anda terhadap pelaksanaan kegiatan PKKMB.
          </p>
        </div>

        {isAdmin && (
          <Card className="p-4 mb-6 shadow-card border-dashed bg-muted/30">
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-primary/10 p-2 shrink-0">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 text-sm space-y-2">
                <p className="font-semibold">Import Data Feedback (Admin)</p>
                <p className="text-muted-foreground text-xs">
                  Upload file CSV atau JSON. Kolom wajib:{" "}
                  <code className="text-xs bg-muted px-1 rounded">prodi</code>,{" "}
                  <code className="text-xs bg-muted px-1 rounded">comment</code>. Kolom sentimen yang belum terisi akan diproses otomatis oleh sistem.
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,.json,text/csv,application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportFile(f);
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => fileRef.current?.click()}
                  disabled={importing}
                >
                  {importing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="mr-2 h-4 w-4" />
                  )}
                  {importing ? "Mengimpor..." : "Pilih File"}
                </Button>
              </div>
            </div>
          </Card>
        )}

        {!result ? (
          <Card className="p-6 md:p-8 shadow-card">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Nama Lengkap <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Muhammad Rizky"
                    maxLength={100}
                    autoComplete="name"
                    className={errors.name || nameProfanity.hasProfanity ? "border-destructive focus-visible:ring-destructive" : ""}
                  />
                  {nameProfanity.hasProfanity ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-md border border-destructive/60 bg-destructive/15 px-3 py-2 text-xs text-destructive"
                    >
                      <Ban className="h-4 w-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Nama Diblokir</p>
                        <p>{nameProfanity.message}</p>
                      </div>
                    </div>
                  ) : (
                    errors.name && <p className="text-xs text-destructive">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-2 pt-1">
                  <Label id="identity-label" className="text-xs text-muted-foreground">
                    Mode Tampilan Nama di Halaman Publik
                  </Label>
                  <RadioGroup
                    aria-labelledby="identity-label"
                    value={isAnonymous ? "anonim" : "nama"}
                    onValueChange={(val) => setIsAnonymous(val === "anonim")}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <Label
                      htmlFor="identity-anonim"
                      className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors font-normal ${
                        isAnonymous ? "border-primary bg-primary/10" : "border-border bg-background/30 hover:bg-background/50"
                      }`}
                    >
                      <RadioGroupItem value="anonim" id="identity-anonim" className="mt-0.5" />
                      <span className="space-y-0.5">
                        <span className="flex items-center gap-1.5 text-sm font-semibold">
                          <VenetianMask className="h-4 w-4 text-primary" /> Anonim
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          Huruf tengah disamarkan dengan &quot;*&quot; (Admin tetap melihat nama lengkap).
                        </span>
                      </span>
                    </Label>
                    <Label
                      htmlFor="identity-nama"
                      className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors font-normal ${
                        !isAnonymous ? "border-primary bg-primary/10" : "border-border bg-background/30 hover:bg-background/50"
                      }`}
                    >
                      <RadioGroupItem value="nama" id="identity-nama" className="mt-0.5" />
                      <span className="space-y-0.5">
                        <span className="flex items-center gap-1.5 text-sm font-semibold">
                          <UserRound className="h-4 w-4 text-primary" /> Tidak Anonim
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          Nama lengkap tampil utuh pada halaman evaluasi publik.
                        </span>
                      </span>
                    </Label>
                  </RadioGroup>

                  <p className="text-xs text-muted-foreground pt-0.5">
                    Tampil di publik sebagai:{" "}
                    <span className="font-semibold text-foreground">
                      {name.trim()
                        ? isAnonymous
                          ? maskAnonymousName(name)
                          : name.trim()
                        : isAnonymous
                        ? "M******d R***y"
                        : "Muhammad Rizky"}
                    </span>
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prodi">
                  Program Studi / Fakultas <span className="text-destructive">*</span>
                </Label>
                <Select value={prodi} onValueChange={(val) => setProdi(val)}>
                  <SelectTrigger id="prodi" className={errors.prodi ? "border-destructive" : ""}>
                    <SelectValue placeholder="Pilih Program Studi Anda..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {PRODI_OPTIONS.map((group) => (
                      <SelectGroup key={group.fakultas}>
                        <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2 py-1">
                          {group.fakultas}
                        </SelectLabel>
                        {group.list.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
                {errors.prodi && <p className="text-xs text-destructive">{errors.prodi}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">
                  Komentar / Ulasan <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tuliskan pengalaman, catatan, atau masukan Anda mengenai rangkaian acara PKKMB..."
                  rows={6}
                  maxLength={1000}
                  required
                  className={errors.comment || commentProfanity.hasProfanity ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {commentProfanity.hasProfanity && (
                  <div
                    role="alert"
                    id="profanity-warning"
                    className="flex items-start gap-2.5 rounded-lg border border-destructive/60 bg-destructive/15 p-3 text-xs text-destructive animate-fade-in"
                  >
                    <Ban className="h-4 w-4 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">Komentar Diblokir Otomatis</p>
                      <p>{commentProfanity.message}</p>
                    </div>
                  </div>
                )}
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>
                    {!commentProfanity.hasProfanity && errors.comment && (
                      <span className="text-destructive">{errors.comment}</span>
                    )}
                  </span>
                  <span>{comment.length}/1000</span>
                </div>
              </div>

              <Button
                type="submit"
                variant={isBlockedByProfanity ? "destructive" : "default"}
                className={`w-full shadow-elegant gap-2 ${
                  isBlockedByProfanity ? "disabled:opacity-95 cursor-not-allowed" : ""
                }`}
                size="lg"
                disabled={loading || isBlockedByProfanity}
                id="btn-submit-feedback"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses ulasan...
                  </>
                ) : isBlockedByProfanity ? (
                  <>
                    <Ban className="h-4 w-4" />
                    Diblokir — Hapus Kata Tidak Pantas
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Kirim Feedback
                  </>
                )}
              </Button>
            </form>
          </Card>
        ) : (
          <Card className="p-6 md:p-8 shadow-card animate-fade-in border">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-sentiment-positive-bg mb-3">
                <CheckCircle2 className="h-7 w-7 text-sentiment-positive" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Terima Kasih!</h2>
              <p className="text-muted-foreground text-sm">
                Masukan Anda telah berhasil dicatat ke dalam sistem evaluasi PKKMB.
              </p>
            </div>

            <div className="bg-muted/40 rounded-lg p-5 mb-6 space-y-4 border">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold mb-1">
                  Dikirim Sebagai
                </p>
                <p className="text-sm font-medium flex items-center gap-1.5">
                  {submittedAsAnonymous ? (
                    <>
                      <VenetianMask className="h-4 w-4 text-primary" /> {maskAnonymousName(submittedName)}
                      <span className="text-xs font-normal text-muted-foreground">(Anonim di publik)</span>
                    </>
                  ) : (
                    <>
                      <UserRound className="h-4 w-4 text-primary" /> {submittedName}
                    </>
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold mb-2">
                  Hasil Klasifikasi Sentimen
                </p>
                <div className="flex items-center gap-3">
                  <SentimentBadge sentiment={result.sentiment} className="text-sm px-3 py-1.5" />
                  <span className="text-sm text-muted-foreground">
                    Tingkat Keyakinan:{" "}
                    <span className="font-semibold text-foreground">
                      {(result.confidence * 100).toFixed(0)}%
                    </span>
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1 font-semibold">
                  Catatan Ringkasan
                </p>
                <p className="text-sm text-foreground/90 leading-relaxed">{result.reasoning}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={reset} variant="outline" className="flex-1">
                Kirim Feedback Lain
              </Button>
              <Button asChild className="flex-1 shadow-elegant">
                <Link to="/dashboard">
                  Lihat Dashboard Evaluasi
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Feedback;
