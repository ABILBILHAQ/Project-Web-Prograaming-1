import { Link } from "react-router-dom";
import { ArrowRight, MessageSquarePlus, BarChart3, FileText, CheckCircle2 } from "lucide-react";
import { SchoolIcon } from "@/components/SchoolIcon";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/Layout";
import { preloadRoute } from "@/lib/preload";
import kampusBg from "@/assets/kampus-bg.jpg";

const Index = () => {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden border-b bg-background">
        {/* Preload gambar ber-hash tanpa pernah menampilkan ikon broken image */}
        <img src={kampusBg} alt="" aria-hidden="true" fetchPriority="high" className="hidden" />
        {/* Gambar latar kampus: proporsi banner horizontal/landscape penuh dari ujung ke ujung seperti desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url("${kampusBg}"), url("/backgrounKampus.jpg")`,
          }}
        />
        {/* Overlay warna tema agar gambar tidak terlalu terang namun gedung tetap terlihat jelas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(ellipse at 50% 15%, hsl(var(--primary) / 0.20) 0%, transparent 65%), " +
              "linear-gradient(180deg, hsl(var(--background) / 0.72) 0%, hsl(var(--card) / 0.68) 50%, hsl(var(--background) / 0.88) 100%)",
          }}
        />
        <div className="relative z-20 container px-4 sm:px-8 py-5 sm:py-12 md:py-24">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-accent text-accent-foreground text-[11px] sm:text-xs font-medium mb-2 sm:mb-6">
              <SchoolIcon size={14} className="text-primary" />
              Sistem Evaluasi PKKMB Kampus
            </div>
            <h1 className="text-xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-2 sm:mb-6 leading-snug sm:leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
              Evaluasi Kepuasan Mahasiswa terhadap{" "}
              <span className="text-primary">Kegiatan PKKMB</span>
            </h1>
            <p className="text-[11px] sm:text-base md:text-lg text-foreground/85 mb-3.5 sm:mb-8 max-w-2xl mx-auto leading-relaxed">
              Platform evaluasi berkala untuk menghimpun dan menganalisis aspirasi, kritik, serta saran mahasiswa baru secara terstruktur guna mendukung peningkatan mutu kegiatan pengenalan kampus.
            </p>
            <div className="flex flex-row flex-wrap gap-2 sm:gap-3 justify-center">
              <Button asChild size="lg" className="shadow-elegant h-8 px-3.5 text-xs sm:h-11 sm:px-8 sm:text-sm">
                <Link
                  to="/feedback"
                  onMouseEnter={() => preloadRoute("feedback")}
                  onTouchStart={() => preloadRoute("feedback")}
                >
                  Isi Form Evaluasi
                  <ArrowRight className="ml-1.5 sm:ml-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-background/40 backdrop-blur-sm h-8 px-3.5 text-xs sm:h-11 sm:px-8 sm:text-sm">
                <Link
                  to="/dashboard"
                  onMouseEnter={() => preloadRoute("dashboard")}
                  onTouchStart={() => preloadRoute("dashboard")}
                >
                  Lihat Dashboard
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container py-16 md:py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Alur Kerja Evaluasi</h2>
          <p className="text-muted-foreground">
            Tiga tahapan sederhana dalam pengumpulan dan pengolahan data evaluasi
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            {
              icon: MessageSquarePlus,
              step: "01",
              title: "Pengumpulan Feedback",
              desc: "Mahasiswa menyampaikan ulasan melalui form online, atau panitia mengunggah rekap data kuesioner.",
            },
            {
              icon: FileText,
              step: "02",
              title: "Klasifikasi Sentimen",
              desc: "Sistem memetakan ulasan ke dalam kategori positif, netral, atau evaluatif secara objektif.",
            },
            {
              icon: BarChart3,
              step: "03",
              title: "Laporan & Tindak Lanjut",
              desc: "Hasil diolah menjadi metrik kepuasan dan rekomendasi konkret untuk perbaikan kegiatan selanjutnya.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative bg-card rounded-xl border p-6 shadow-card hover:shadow-elegant transition-shadow"
              >
                <div className="absolute -top-3 -right-3 bg-primary text-primary-foreground text-xs font-bold px-2.5 py-1 rounded-full">
                  {item.step}
                </div>
                <div className="h-12 w-12 rounded-lg bg-accent flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-gradient-soft">
        <div className="container py-12 md:py-16 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            Sampaikan Pengalaman PKKMB Anda
          </h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Setiap masukan sangat berharga untuk menciptakan masa orientasi yang lebih berkesan dan bermanfaat.
          </p>
          <Button asChild size="lg" className="shadow-elegant">
            <Link
              to="/feedback"
              onMouseEnter={() => preloadRoute("feedback")}
              onTouchStart={() => preloadRoute("feedback")}
            >
              Mulai Evaluasi Sekarang
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
