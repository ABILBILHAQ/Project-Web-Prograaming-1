import { analyzeSentimentLocally, type Sentiment } from "./gemini";

export interface RecommendationInput {
  comment: string;
  sentiment: Sentiment;
  confidence: number;
  prodi?: string | null;
}

interface ActionPlan {
  dampak: string;
  jangkaPendek: [string, string];
  jangkaPanjang: [string, string];
}

interface TopicProfile {
  id: string;
  label: string;
  keywords: string[];
  plans: Record<Sentiment, ActionPlan>;
}

const TOPIC_PROFILES: TopicProfile[] = [
  {
    id: "audio_visual",
    label: "Tata Suara (Sound System) & Perangkat Presentasi",
    keywords: [
      "sound system", "sound", "speaker", "mic", "mikrofon", "microphone", "audio",
      "suara", "kresek", "kedengeran", "terdengar", "proyektor", "projector", "infocus", "lcd", "layar",
    ],
    plans: {
      positive: {
        dampak: "Kejernihan tata suara dan tampilan visual di ruangan membuat seluruh mahasiswa baru dapat menyimak materi orientasi dengan fokus tinggi tanpa kelelahan mendengar.",
        jangkaPendek: [
          "Pertahankan setelan level audio, posisi speaker, dan operator teknis yang bertugas pada sesi ini untuk sesi berikutnya.",
          "Catat konfigurasi perangkat audio-visual ruangan ini sebagai standar pengecekan pra-acara harian.",
        ],
        jangkaPanjang: [
          "Tetapkan standar spesifikasi tata suara dan tata layar aula dalam pedoman teknis sarana PKKMB tahun mendatang.",
          "Jadwalkan pemeliharaan preventif perangkat audio-visual gedung utama sebelum masa orientasi dimulai.",
        ],
      },
      neutral: {
        dampak: "Kualitas perangkat audio-visual cukup membantu penyampaian materi, namun masih memerlukan penyesuaian distribusi suara/visual agar merata hingga barisan belakang.",
        jangkaPendek: [
          "Lakukan uji suara (sound check) ulang di titik tengah dan barisan belakang ruangan saat jeda sesi serta sesuaikan volume mixer.",
          "Siapkan mikrofon cadangan dan pastikan kontras tampilan slide di layar proyektor tetap terbaca dari jarak jauh.",
        ],
        jangkaPanjang: [
          "Evaluasi penempatan titik speaker penguat (delay speaker) berdasarkan kapasitas dan akustik gedung.",
          "Tunjuk petugas operator audio-visual khusus yang berjaga memantau kualitas suara sepanjang sesi berlangsung.",
        ],
      },
      negative: {
        dampak: "Gangguan tata suara (kresek-kresek, mati, atau tidak terdengar di belakang) membuat mahasiswa baru kehilangan informasi akademik penting dan cepat merasa jenuh.",
        jangkaPendek: [
          "Ganti segera mikrofon/kabel audio yang bermasalah, periksa koneksi mixer, dan tambahkan speaker penguat untuk menjangkau barisan belakang aula.",
          "Bagikan ringkasan poin materi sesi tersebut secara digital agar peserta di area belakang tidak tertinggal informasi.",
        ],
        jangkaPanjang: [
          "Lakukan audit serta perbaikan menyeluruh instalasi sound system aula kampus atau sewa perangkat audio profesional berkapasitas memadai.",
          "Wajibkan gladi bersih teknis (technical rehearsal) minimal H-1 dengan pengujian penuh di seluruh sudut kursi peserta.",
        ],
      },
    },
  },
  {
    id: "suhu_ventilasi",
    label: "Suhu Ruangan, Pendingin (AC) & Sirkulasi Udara",
    keywords: [
      "ac", "pendingin", "kipas", "blower", "panas", "gerah", "sumuk", "pengap", "engap",
      "sejuk", "adem", "suhu", "ventilasi", "sirkulasi", "keringat", "keringetan", "dijemur",
    ],
    plans: {
      positive: {
        dampak: "Suhu ruangan yang sejuk dan sirkulasi udara yang baik menjaga kebugaran fisik serta daya serap mahasiswa baru selama mengikuti rangkaian sesi dalam ruangan.",
        jangkaPendek: [
          "Pertahankan pengaturan suhu pendingin ruangan dan nyalakan AC minimal 30–45 menit sebelum peserta memasuki gedung.",
          "Koordinasikan tim perlengkapan untuk memantau kestabilan unit pendingin terutama pada jam puncak siang hari.",
        ],
        jangkaPanjang: [
          "Jadikan rasio kapasitas pendingin ruangan terhadap jumlah peserta sebagai acuan pemilihan venue PKKMB berikutnya.",
          "Pertahankan jadwal servis berkala seluruh unit AC gedung kampus menjelang kegiatan kemahasiswaan berskala besar.",
        ],
      },
      neutral: {
        dampak: "Kenyamanan suhu ruangan mulai menurun pada jam siang ketika gedung terisi penuh, sehingga berpotensi mengurangi konsentrasi peserta jika tidak diimbangi ventilasi tambahan.",
        jangkaPendek: [
          "Periksa unit AC yang belum menyala optimal, aktifkan seluruh pendingin lebih awal sebelum jam siang, dan tambahkan kipas/blower sirkulasi di titik padat.",
          "Atur kerapatan barisan duduk peserta serta buka jalur sirkulasi udara saat jeda pergantian sesi.",
        ],
        jangkaPanjang: [
          "Lakukan pengecekan tekanan freon dan kebersihan filter seluruh unit AC gedung serbaguna sebelum pelaksanaan PKKMB.",
          "Sesuaikan kuota peserta per ruangan atau bagi sesi paralel apabila beban termal gedung melebihi kapasitas AC.",
        ],
      },
      negative: {
        dampak: "Kondisi ruangan yang panas, gerah, atau pengap memicu kelelahan fisik, dehidrasi, dan pusing pada mahasiswa baru sehingga menghambat jalannya orientasi.",
        jangkaPendek: [
          "Kerahkan teknisi sarana kampus segera untuk memperbaiki unit AC yang mati dan pasang standing AC atau misty fan/blower tambahan di area peserta.",
          "Pastikan pasokan air minum isi ulang tersedia dekat pintu ruangan dan kurangi durasi aktivitas padat di area yang minim ventilasi.",
        ],
        jangkaPanjang: [
          "Tingkatkan kapasitas sistem pendingin dan ventilasi gedung utama kampus atau pindahkan sesi pleno ke venue berpendingin memadai.",
          "Susun batas maksimum okupansi ruangan dalam SOP K3 PKKMB guna mencegah penumpukan panas berlebih.",
        ],
      },
    },
  },
  {
    id: "ishoma_ibadah",
    label: "Alokasi Waktu Istirahat & Ibadah (Ishoma)",
    keywords: [
      "ibadah", "salat", "sholat", "solat", "mushola", "musala", "masjid",
      "ishoma", "isoma", "istirahat", "jeda", "wudhu", "terburu-buru", "buru-buru",
    ],
    plans: {
      positive: {
        dampak: "Ketersediaan waktu istirahat dan pelaksanaan ibadah yang tertib memberi ruang pemulihan energi bagi mahasiswa baru untuk mengikuti sesi lanjutan secara prima.",
        jangkaPendek: [
          "Pertahankan kedisiplinan jeda ishoma serta pengaturan alur peserta menuju fasilitas ibadah dan area makan.",
          "Teruskan pengingat waktu ibadah dan arahan lokasi mushola/masjid oleh pendamping kelompok.",
        ],
        jangkaPanjang: [
          "Bakukan durasi dan skema kloter ishoma saat ini ke dalam template rundown resmi PKKMB tahun mendatang.",
          "Pertahankan ketersediaan perlengkapan ibadah bersih dan titik wudhu yang memadai di sekitar lokasi acara.",
        ],
      },
      neutral: {
        dampak: "Durasi istirahat dan ibadah siang yang terasa sempit membuat mahasiswa baru tergesa-gesa, sehingga waktu pemulihan fisik dan ketenangan beribadah belum optimal.",
        jangkaPendek: [
          "Perpanjang slot waktu ishoma siang minimal 45–60 menit dan pangkas jeda seremonial/transisi antar-sesi yang tidak esensial.",
          "Bagi pergerakan peserta ke beberapa titik mushola/ruang ibadah terdekat per gugus untuk mengurai antrean wudhu.",
        ],
        jangkaPanjang: [
          "Kunci slot waktu ishoma sebagai waktu tetap (locked buffer) di rundown yang tidak boleh dipotong meski sesi pagi mundur.",
          "Siapkan ruang ibadah sementara berkapasitas besar di dekat aula utama lengkap dengan penunjuk arah dan keran wudhu tambahan.",
        ],
      },
      negative: {
        dampak: "Minimnya waktu istirahat dan ibadah memicu kelelahan berlebih serta ketidaknyamanan hak beribadah mahasiswa baru yang berdampak buruk pada fokus maupun kesehatan.",
        jangkaPendek: [
          "Revisi segera rundown harian dengan menambah durasi ishoma secara memadai serta hentikan seluruh penugasan/baris-berbaris selama jam ibadah dan makan.",
          "Buka ruang kelas/aula pendamping di dekat lokasi acara sebagai area salat berjamaah tambahan agar peserta tidak habis waktu di perjalanan.",
        ],
        jangkaPanjang: [
          "Tetapkan aturan wajib perlindungan jam ibadah dan istirahat minimum dalam buku pedoman penyelenggaraan PKKMB tingkat universitas.",
          "Evaluasi kapasitas titik wudhu dan tempat ibadah kampus dibandingkan jumlah total mahasiswa baru per gelombang.",
        ],
      },
    },
  },
  {
    id: "jadwal_waktu",
    label: "Manajemen Waktu & Ketepatan Rundown Acara",
    keywords: [
      "rundown", "jadwal", "waktu", "molor", "ngaret", "jam karet", "telat", "terlambat",
      "delay", "on time", "ontime", "tepat waktu", "durasi", "kelamaan", "kepagian", "kemalaman", "kesorean", "nunggu", "mundur",
    ],
    plans: {
      positive: {
        dampak: "Pelaksanaan acara yang tepat waktu mencerminkan budaya akademik yang disiplin serta menghargai waktu dan stamina mahasiswa baru.",
        jangkaPendek: [
          "Apresiasi kinerja divisi acara dan timekeeper yang berhasil menjaga ketepatan durasi setiap sesi sesuai rundown.",
          "Pertahankan pengingat waktu (cue card / timer) bagi setiap pemateri dan pengisi acara pada sesi berikutnya.",
        ],
        jangkaPanjang: [
          "Dokumentasikan manajemen alur transisi peserta dan buffer time rundown tahun ini sebagai acuan standar kepanitiaan mendatang.",
          "Terapkan sistem pengingat jadwal digital terpusat bagi seluruh penanggung jawab sesi dan narasumber.",
        ],
      },
      neutral: {
        dampak: "Terdapat pergeseran atau kepadatan jadwal pada beberapa sesi yang perlu diselaraskan agar ritme kegiatan tetap terjaga hingga penutupan.",
        jangkaPendek: [
          "Sisipkan jeda penyangga (buffer time) 10–15 menit antar-sesi utama dan informasikan pembaruan jadwal secara cepat melalui pendamping gugus.",
          "Perketat pengawasan timekeeper terhadap batas durasi tanya-jawab maupun pergantian pengisi acara.",
        ],
        jangkaPanjang: [
          "Tinjau ulang proporsi jumlah materi per hari agar alokasi waktu tiap sesi lebih realistis dengan mobilitas ratusan peserta.",
          "Siapkan skenario rundown cadangan (contingency plan) apabila pembicara tamu mengalami keterlambatan.",
        ],
      },
      negative: {
        dampak: "Rundown yang molor berulang kali menguras stamina mahasiswa baru, memotong waktu istirahat, dan menurunkan kepercayaan peserta terhadap kesiapan panitia.",
        jangkaPendek: [
          "Tunjuk timekeeper tegas di panggung utama, konfirmasi kehadiran narasumber minimal 60 menit sebelum sesi, dan pangkas jeda tunggu yang tidak produktif.",
          "Sampaikan pemberitahuan transparan kepada peserta jika terjadi penyesuaian jam pulang agar tidak mengganggu transportasi mahasiswa.",
        ],
        jangkaPanjang: [
          "Rombak desain rundown PKKMB dengan membatasi durasi maksimal tiap sesi paparan dan wajibkan simulasi alur mobilisasi peserta.",
          "Terapkan evaluasi ketepatan waktu harian berbasis indikator keterlambatan maksimal 10 menit per mata acara.",
        ],
      },
    },
  },
  {
    id: "penugasan_atribut",
    label: "Beban Penugasan, Resume & Atribut Peserta",
    keywords: [
      "tugas", "penugasan", "resume", "tenggat", "deadline", "kurang tidur", "begadang",
      "atribut", "nametag", "twibbon", "dresscode", "seragam", "perlengkapan", "barang bawaan", "memberatkan",
    ],
    plans: {
      positive: {
        dampak: "Penugasan yang terukur dan relevan membantu mahasiswa baru memahami esensi materi orientasi tanpa menimbulkan beban fisik maupun finansial.",
        jangkaPendek: [
          "Pertahankan kejelasan petunjuk teknis penugasan serta tenggat pengumpulan yang proporsional bagi mahasiswa baru.",
          "Berikan umpan balik apresiatif melalui pendamping kelompok atas karya/resume yang dikumpulkan peserta.",
        ],
        jangkaPanjang: [
          "Standarkan format penugasan edukatif ringan dan ramah mahasiswa ini pada pedoman akademik PKKMB mendatang.",
          "Gunakan platform pengumpulan tugas digital terpadu untuk memudahkan rekapitulasi tanpa kertas.",
        ],
      },
      neutral: {
        dampak: "Ketentuan penugasan atau kelengkapan atribut masih memerlukan perapian instruksi dan pelonggaran tenggat agar tidak membingungkan mahasiswa baru.",
        jangkaPendek: [
          "Seragamkan informasi teknis penugasan melalui satu kanal resmi dan beri kelonggaran waktu pengumpulan yang wajar.",
          "Sederhanakan format resume menjadi poin-poin inti materi agar peserta tetap memiliki waktu istirahat malam yang cukup.",
        ],
        jangkaPanjang: [
          "Susun panduan penugasan dan atribut tunggal sejak jauh hari sebelum hari-H guna mencegah perubahan instruksi mendadak.",
          "Tinjau relevansi setiap komponen tugas terhadap capaian pembelajaran orientasi kampus.",
        ],
      },
      negative: {
        dampak: "Volume penugasan yang berlebihan dengan tenggat sempit menyebabkan mahasiswa baru kurang tidur, kelelahan, dan tidak fokus menyimak sesi keesokan harinya.",
        jangkaPendek: [
          "Kurangi segera jumlah atau panjang tugas resume harian menjadi ringkasan poin inti saja serta perpanjang batas waktu pengumpulan (deadline).",
          "Larang pemberian tugas tambahan mendadak pada malam hari agar mahasiswa baru memperoleh jam tidur yang sehat.",
        ],
        jangkaPanjang: [
          "Reformasi sistem penugasan PKKMB menjadi aktivitas reflektif/kolaboratif di jam kegiatan sehingga tidak membebani waktu istirahat malam.",
          "Tetapkan batas beban maksimal tugas mandiri mahasiswa baru dalam aturan pengawasan kemahasiswaan rektorat/fakultas.",
        ],
      },
    },
  },
  {
    id: "konsumsi",
    label: "Kualitas Konsumsi, Pembagian Makanan & Air Minum",
    keywords: [
      "konsumsi", "makan", "makanan", "makan siang", "sarapan", "nasi", "snack", "cemilan",
      "catering", "katering", "minum", "minuman", "air", "galon", "tumbler", "refill", "porsi", "lauk", "menu", "basi", "higienis", "lapar", "laper", "haus", "dehidrasi", "kenyang",
    ],
    plans: {
      positive: {
        dampak: "Konsumsi yang enak, higienis, dan dibagikan secara cepat menjaga kecukupan gizi serta energi mahasiswa baru sepanjang kegiatan yang padat.",
        jangkaPendek: [
          "Pertahankan alur distribusi konsumsi per kelompok/gugus serta standar higienitas vendor katering pada hari berikutnya.",
          "Pastikan pendataan peserta dengan alergi atau pantangan makanan tetap terlayani dengan baik.",
        ],
        jangkaPanjang: [
          "Masukkan vendor katering dan skema distribusi cepat tahun ini ke daftar referensi mitra layak pakai PKKMB mendatang.",
          "Pertahankan penyediaan stasiun isi ulang air minum (water refill) untuk mendukung kampus ramah lingkungan.",
        ],
      },
      neutral: {
        dampak: "Penyediaan konsumsi sudah berjalan namun variasi menu, kecukupan porsi, atau kecepatan antrean pembagian masih dapat ditingkatkan.",
        jangkaPendek: [
          "Percepat distribusi konsumsi melalui pembagian per pendamping gugus dan pastikan titik isi ulang air minum mudah dijangkau.",
          "Koordinasikan dengan vendor katering terkait variasi menu dan ketepatan jam pengantaran sebelum waktu istirahat tiba.",
        ],
        jangkaPanjang: [
          "Lakukan pendataan preferensi/alergi makanan mahasiswa baru saat registrasi ulang sebelum PKKMB dimulai.",
          "Tetapkan standar gizi, porsi minimum, dan uji kelayakan kemasan dalam kontrak pengadaan konsumsi.",
        ],
      },
      negative: {
        dampak: "Kendala kualitas makanan, keterlambatan distribusi, atau kurangnya air minum berisiko memicu gangguan pencernaan, maag, dan dehidrasi pada mahasiswa baru.",
        jangkaPendek: [
          "Tegur dan evaluasi segera vendor katering terkait kualitas/kesegaran makanan, periksa kelayakan konsumsi sebelum dibagikan, dan tambah stok air mineral/galon di lokasi.",
          "Majukan jam pembagian makan tepat sesuai jadwal istirahat agar peserta yang memiliki riwayat maag tidak terlambat makan.",
        ],
        jangkaPanjang: [
          "Ganti vendor katering yang gagal memenuhi standar higienitas serta terapkan klausul uji sampel makanan (food testing) sebelum distribusi massal.",
          "Perbanyak titik stasiun air minum gratis di setiap area kegiatan luar maupun dalam ruangan.",
        ],
      },
    },
  },
  {
    id: "sikap_panitia",
    label: "Sikap Panitia, Pendamping Kelompok & Etika Disiplin",
    keywords: [
      "panitia", "pendamping", "mentor", "kakak", "kating", "senior", "komdis", "tatib", "koordinator", "koor",
      "ramah", "membantu", "helpful", "sigap", "gercep", "disiplin", "ketertiban",
      "bentak", "bentakan", "perpeloncoan", "pelonco", "senioritas", "galak", "jutek", "sinis", "judes", "nyolot", "ngegas", "arahan", "koordinasi", "miskom", "dadakan",
    ],
    plans: {
      positive: {
        dampak: "Sikap panitia dan kakak pendamping yang ramah, disiplin tanpa perpeloncoan, serta suportif menciptakan rasa aman dan mempercepat adaptasi mahasiswa baru.",
        jangkaPendek: [
          "Sampaikan apresiasi pada briefing evaluasi harian kepada jajaran panitia dan pendamping kelompok atas pelayanan yang humanis serta tertib.",
          "Dorong pendamping kelompok untuk terus mendampingi tanya-jawab informasi perkuliahan bagi anggota gugusnya.",
        ],
        jangkaPanjang: [
          "Jadikan budaya orientasi humanis bebas bentakan dan perpeloncoan ini sebagai kode etik wajib seluruh kepanitiaan PKKMB berikutnya.",
          "Rekrut pendamping berkinerja terbaik tahun ini sebagai fasilitator pelatihan (Training of Trainers) panitia tahun depan.",
        ],
      },
      neutral: {
        dampak: "Koordinasi dan penyampaian arahan antar-panitia memerlukan keseragaman komunikasi agar mahasiswa baru menerima instruksi yang jelas dan konsisten.",
        jangkaPendek: [
          "Selaraskan seluruh pengumuman melalui satu pintu koordinasi sebelum diteruskan oleh pendamping ke masing-masing kelompok.",
          "Ingatkan seluruh divisi pada briefing pagi untuk menjaga komunikasi yang ramah, solutif, dan konsisten kepada peserta.",
        ],
        jangkaPanjang: [
          "Perkuat pelatihan komunikasi efektif, manajemen massa, dan penyamaan SOP antar-divisi sebelum kegiatan PKKMB berlangsung.",
          "Bangun kanal informasi resmi terpusat (buku saku digital / pengumuman terverifikasi) guna mencegah simpang siur informasi.",
        ],
      },
      negative: {
        dampak: "Sikap panitia yang kurang ramah, nada tinggi/bentakan, atau miskoordinasi instruksi menimbulkan tekanan psikologis dan merusak citra lingkungan akademik kampus.",
        jangkaPendek: [
          "Lakukan evaluasi dan teguran langsung pada briefing harian terhadap oknum/divisi terkait, serta hentikan segala bentuk komunikasi bernada intimidatif.",
          "Pastikan perubahan informasi tidak disampaikan mendadak dan selesaikan silang instruksi antar-divisi sebelum diumumkan ke peserta.",
        ],
        jangkaPanjang: [
          "Terapkan pakta integritas anti-perpeloncoan bersanksi tegas serta seleksi dan pelatihan etika pelayanan bagi seluruh calon panitia PKKMB.",
          "Sediakan mekanisme pengawasan kemahasiswaan independen di lapangan untuk menjaga standar humanis selama orientasi.",
        ],
      },
    },
  },
  {
    id: "materi_akademik",
    label: "Konten Materi, Pengenalan Prodi & Narasumber",
    keywords: [
      "materi", "kurikulum", "pengenalan prodi", "akademik", "sks", "krs", "dosen", "narasumber",
      "pemateri", "pembicara", "presentasi", "slide", "ppt", "seminar", "talkshow", "workshop",
      "informatif", "edukatif", "daging", "wawasan", "insight", "tanya jawab", "diskusi",
    ],
    plans: {
      positive: {
        dampak: "Penyampaian materi pengenalan prodi dan kurikulum yang jelas membekali mahasiswa baru dengan pemahaman akademik yang kuat sejak awal perkuliahan.",
        jangkaPendek: [
          "Bagikan materi slide/modul pengenalan prodi dan kurikulum dalam format digital agar dapat dipelajari kembali oleh mahasiswa baru.",
          "Sampaikan ucapan terima kasih serta umpan balik positif peserta kepada narasumber/pemateri terkait.",
        ],
        jangkaPanjang: [
          "Pertahankan struktur materi pengenalan kurikulum dan format pemaparan interaktif ini dalam silabus orientasi tahun depan.",
          "Kembangkan repositori buku panduan akademik digital mahasiswa baru per program studi yang diperbarui setiap tahun.",
        ],
      },
      neutral: {
        dampak: "Muatan materi orientasi sudah tersampaikan, namun membutuhkan pengayaan visual atau porsi diskusi interaktif agar lebih mudah dipahami seluruh mahasiswa baru.",
        jangkaPendek: [
          "Perbanyak porsi sesi tanya-jawab interaktif atau kuis singkat di sela paparan materi agar peserta tetap aktif terlibat.",
          "Lengkapi pemaparan lisan dengan ringkasan visual/poin praktis terkait sistem perkuliahan kampus.",
        ],
        jangkaPanjang: [
          "Kurasi ulang topik dan durasi setiap sesi seminar agar lebih ringkas, aplikatif, dan dekat dengan kebutuhan awal mahasiswa baru.",
          "Berikan panduan singkat (speaker brief) kepada narasumber untuk menyertakan studi kasus nyata kehidupan perkuliahan.",
        ],
      },
      negative: {
        dampak: "Penyampaian materi yang monoton, terlalu panjang, atau kurang jelas membuat mahasiswa baru mengantuk dan gagal menangkap informasi penting perkuliahan.",
        jangkaPendek: [
          "Batasi durasi paparan satu arah, sisipkan sesi tanya-jawab dua arah atau ice breaking singkat di tengah pergantian materi.",
          "Distribusikan rangkuman tertulis poin-poin penting akademik (KRS, SKS, aturan prodi) agar mahasiswa tetap memperoleh panduan yang jelas.",
        ],
        jangkaPanjang: [
          "Ubah metode penyampaian materi PKKMB dari ceramah pasif panjang menjadi format talkshow interaktif, demonstrasi, dan diskusi kelompok kecil.",
          "Evaluasi daftar topik serta pemilihan narasumber berdasarkan relevansi dan kemampuan komunikasi di hadapan mahasiswa baru.",
        ],
      },
    },
  },
  {
    id: "organisasi_ukm",
    label: "Pengenalan Organisasi Kemahasiswaan & Expo UKM",
    keywords: [
      "ukm", "expo", "ormawa", "organisasi", "bem", "bpm", "hima", "hmj", "himpunan", "komunitas", "booth", "stand", "oprec", "minat", "bakat",
    ],
    plans: {
      positive: {
        dampak: "Pengenalan Expo UKM dan ormawa yang inspiratif mendorong mahasiswa baru menyalurkan minat, bakat, serta aktif berorganisasi secara positif di kampus.",
        jangkaPendek: [
          "Publikasikan tautan pendaftaran (open recruitment) dan kontak resmi seluruh UKM/ormawa agar minat mahasiswa baru langsung terfasilitasi.",
          "Apresiasi pengurus UKM dan ormawa yang telah menyajikan stand serta demonstrasi kegiatan secara menarik.",
        ],
        jangkaPanjang: [
          "Pertahankan konsep Expo UKM interaktif dan perluas waktu kunjungan stand pada penyelenggaraan PKKMB tahun berikutnya.",
          "Buat katalog digital profil UKM dan organisasi mahasiswa yang dapat diakses kapan saja melalui portal kampus.",
        ],
      },
      neutral: {
        dampak: "Sesi pengenalan organisasi memberi gambaran awal bagi mahasiswa baru, namun ruang interaksi atau informasi pendaftaran UKM masih perlu diperluas.",
        jangkaPendek: [
          "Bagikan daftar lengkap profil singkat, jadwal latihan, dan kanal media sosial tiap UKM/ormawa melalui grup gugus peserta.",
          "Atur jadwal kunjungan bergilir ke area booth expo agar tidak menumpuk pada satu titik.",
        ],
        jangkaPanjang: [
          "Format ulang sesi pengenalan ormawa dengan kombinasi demonstrasi panggung singkat dan waktu eksplorasi stand yang lebih leluasa.",
          "Integrasikan sistem pendaftaran minat UKM secara daring terpusat pasca-PKKMB.",
        ],
      },
      negative: {
        dampak: "Pengenalan organisasi yang kurang tertata atau minim informasi menyulitkan mahasiswa baru mengenali wadah pengembangan diri di lingkungan kampus.",
        jangkaPendek: [
          "Susun dan sebarkan informasi ringkas seluruh UKM/himpunan beserta alur pendaftarannya secara digital kepada mahasiswa baru.",
          "Tertibkan alur antrean dan tata letak stand expo agar setiap organisasi mendapat kesempatan interaksi yang merata.",
        ],
        jangkaPanjang: [
          "Rancang tata ruang Expo UKM di area yang lebih representatif dengan pengaturan jadwal kunjungan terjadwal per fakultas/gugus.",
          "Wajibkan setiap UKM menyiapkan materi pengenalan ringkas dan ramah pemula sebelum hari pelaksanaan expo.",
        ],
      },
    },
  },
  {
    id: "campus_tour",
    label: "Campus Tour & Pengenalan Fasilitas Kampus",
    keywords: [
      "campus tour", "tur kampus", "keliling kampus", "pengenalan kampus",
      "laboratorium", "perpustakaan", "lokasi", "denah", "gedung fakultas",
    ],
    plans: {
      positive: {
        dampak: "Kegiatan campus tour yang terarah memudahkan mahasiswa baru mengenali lokasi gedung kuliah, laboratorium, dan perpustakaan sebelum perkuliahan aktif dimulai.",
        jangkaPendek: [
          "Bagikan peta/denah digital kampus beserta panduan akses layanan perpustakaan dan laboratorium kepada seluruh kelompok.",
          "Pertahankan pendampingan rute berkelompok yang tertib dan informatif oleh kakak pemandu.",
        ],
        jangkaPanjang: [
          "Kembangkan peta kampus digital interaktif (QR/web map) sebagai pelengkap kegiatan campus tour fisik tahun mendatang.",
          "Libatkan petugas laboratorium dan pustakawan secara langsung untuk demo singkat layanan akademik di tiap pos kunjungan.",
        ],
      },
      neutral: {
        dampak: "Pengenalan area kampus cukup membantu orientasi awal, namun pengaturan rute atau durasi kunjungan tiap fasilitas dapat dioptimalkan.",
        jangkaPendek: [
          "Lengkapi kegiatan tur dengan pembagian denah gedung utama agar mahasiswa dapat meninjau ulang lokasi ruang kuliah masing-masing.",
          "Atur rotasi keberangkatan antar-kelompok supaya tidak terjadi penumpukan di satu titik fasilitas.",
        ],
        jangkaPanjang: [
          "Susun rute campus tour berbasis program studi/fakultas agar mahasiswa lebih fokus pada laboratorium dan gedung yang paling sering digunakan.",
          "Pasang penunjuk arah (signage) permanen yang jelas bagi mahasiswa baru di persimpangan utama kampus.",
        ],
      },
      negative: {
        dampak: "Rute campus tour yang melelahkan, kurang terkoordinasi, atau terburu-buru membuat mahasiswa baru kelelahan tanpa memahami fungsi fasilitas utama kampus.",
        jangkaPendek: [
          "Persingkat rute jalan kaki di bawah terik matahari, sediakan titik istirahat teduh, dan bagikan denah digital fasilitas kampus.",
          "Pastikan setiap pemandu kelompok menguasai penjelasan fungsi gedung sebelum memandu peserta.",
        ],
        jangkaPanjang: [
          "Jadwalkan campus tour pada pagi hari yang sejuk dengan sistem pos rotasi terstruktur serta dukungan tur virtual.",
          "Bekali pemandu campus tour dengan naskah informasi standar mengenai prosedur peminjaman lab dan perpustakaan.",
        ],
      },
    },
  },
  {
    id: "icebreaking_interaksi",
    label: "Ice Breaking, Dinamika Kelompok & Rangkaian Seremoni",
    keywords: [
      "ice breaking", "icebreaking", "games", "game", "permainan", "yel-yel", "yel yel",
      "kelompok", "gugus", "akrab", "canggung", "hiburan", "pensi", "penampilan", "pembukaan", "penutupan", "inagurasi", "inaugurasi", "megah",
    ],
    plans: {
      positive: {
        dampak: "Sesi ice breaking, yel-yel, dan rangkaian acara yang meriah berhasil mencairkan kecanggungan serta membangun keakraban lintas program studi.",
        jangkaPendek: [
          "Pertahankan variasi permainan kolaboratif dan interaksi kelompok yang menjaga semangat peserta di sela sesi materi.",
          "Dokumentasikan momen kekompakan gugus dan yel-yel terbaik sebagai apresiasi penutupan PKKMB.",
        ],
        jangkaPanjang: [
          "Kumpulkan daftar modul ice breaking dan konsep acara yang paling disukai peserta ke dalam bank aktivitas PKKMB tahun depan.",
          "Perkuat kegiatan kolaborasi lintas jurusan untuk menumbuhkan jejaring pertemanan mahasiswa baru sejak hari pertama.",
        ],
      },
      neutral: {
        dampak: "Rangkaian aktivitas dan seremoni sudah berjalan cukup baik, namun perlu penyeimbangan durasi dengan sesi istirahat dan keterlibatan seluruh peserta.",
        jangkaPendek: [
          "Pilih variasi ice breaking singkat (5–10 menit) yang inklusif dan dapat diikuti seluruh peserta di tempat tanpa menyita waktu sesi lain.",
          "Jaga proporsi waktu antara kemeriahan acara panggung dan kebutuhan jeda pemulihan peserta.",
        ],
        jangkaPanjang: [
          "Rancang variasi aktivitas interaktif yang ramah bagi peserta dengan beragam karakter (introvert maupun ekstrovert).",
          "Uji coba durasi setiap segmen hiburan/games pada saat gladi bersih agar tepat sasaran dan tidak molor.",
        ],
      },
      negative: {
        dampak: "Aktivitas hiburan atau ice breaking yang monoton, canggung (garing/cringe), atau terlalu menguras fisik menurunkan antusiasme partisipasi mahasiswa baru.",
        jangkaPendek: [
          "Ganti segera bentuk ice breaking yang kurang diminati dengan kuis interaktif ringan atau peregangan singkat yang menyegarkan fokus.",
          "Hindari permainan yang bersifat mempermalukan peserta di depan umum dan utamakan aktivitas kolaboratif sukarela.",
        ],
        jangkaPanjang: [
          "Latih tim MC dan fasilitator lapangan dalam teknik menghidupkan suasana audiens besar secara menyenangkan dan inklusif.",
          "Libatkan survei preferensi mahasiswa angkatan sebelumnya dalam merancang konsep games dan inaugurasi PKKMB.",
        ],
      },
    },
  },
  {
    id: "medis_k3",
    label: "Kesehatan, Kesiapsiagaan Tim Medis & K3",
    keywords: [
      "medis", "tim medis", "kesehatan", "k3", "p3k", "obat", "ambulans", "posko",
      "sakit", "pusing", "pingsan", "tumbang", "lemas", "tidak enak badan", "upacara",
    ],
    plans: {
      positive: {
        dampak: "Kesigapan tim medis dan K3 dalam menangani peserta yang kurang sehat memberikan jaminan keselamatan fisik serta ketenangan bagi seluruh mahasiswa baru.",
        jangkaPendek: [
          "Sampaikan apresiasi khusus kepada tim medis/K3 serta pastikan stok obat-obatan, oksigen, dan air minum di posko kesehatan tetap penuh hingga hari terakhir.",
          "Pertahankan penempatan personel medis keliling di titik-titik kegiatan lapangan/upacara.",
        ],
        jangkaPanjang: [
          "Dokumentasikan SOP tanggap cepat dan tata letak posko medis tahun ini sebagai standar wajib keselamatan PKKMB berikutnya.",
          "Perkuat kemitraan dengan klinik kampus/KSR PMI untuk pelatihan pertolongan pertama bagi pendamping gugus.",
        ],
      },
      neutral: {
        dampak: "Layanan kesehatan sudah tersedia, namun pemantauan preventif terhadap kondisi fisik peserta saat kegiatan luar ruang tetap perlu diperketat.",
        jangkaPendek: [
          "Ingatkan mahasiswa baru untuk sarapan sebelum acara serta beri tanda khusus bagi peserta dengan riwayat kesehatan tertentu.",
          "Pastikan jalur evakuasi menuju posko kesehatan bebas hambatan di setiap titik kumpul.",
        ],
        jangkaPanjang: [
          "Wajibkan pengisian formulir skrining riwayat kesehatan mahasiswa baru sebelum hari pelaksanaan PKKMB.",
          "Sediakan area teduh khusus bagi peserta dengan kondisi medis rentan saat sesi upacara lapangan.",
        ],
      },
      negative: {
        dampak: "Banyaknya peserta yang kelelahan/tumbang atau lambatnya penanganan kesehatan membahayakan keselamatan fisik mahasiswa baru selama orientasi.",
        jangkaPendek: [
          "Tambah personel medis dan stok P3K di lapangan segera, wajibkan cek sarapan pagi, serta pindahkan sesi luar ruang yang terik ke area teduh.",
          "Izinkan peserta yang merasa pusing atau memiliki riwayat penyakit untuk langsung beristirahat di posko medis tanpa prosedur berbelit.",
        ],
        jangkaPanjang: [
          "Evaluasi total batas durasi upacara berdiri di lapangan terbuka dan terapkan protokol K3 berbasis skrining kesehatan pra-PKKMB.",
          "Siagakan unit ambulans, ruang observasi berpendingin, dan rasio petugas medis yang memadai di setiap zona kegiatan.",
        ],
      },
    },
  },
  {
    id: "ruang_kebersihan",
    label: "Kapasitas Ruang, Toilet & Kebersihan Lingkungan",
    keywords: [
      "aula", "gedung", "ruang", "ruangan", "kursi", "meja", "tempat duduk", "sempit", "sesak", "desak", "umpel",
      "toilet", "wc", "kamar mandi", "kotor", "bersih", "kebersihan", "sampah", "bau", "becek", "parkir", "parkiran", "lapangan",
    ],
    plans: {
      positive: {
        dampak: "Ruangan yang rapi, bersih, dan tertata nyaman memberikan kesan pertama yang profesional terhadap fasilitas lingkungan kampus.",
        jangkaPendek: [
          "Pertahankan jadwal pembersihan berkala area kegiatan, toilet, dan ketersediaan tempat sampah di titik kumpul peserta.",
          "Apresiasi tim perlengkapan dan petugas kebersihan kampus yang menjaga kerapian sarana sepanjang acara.",
        ],
        jangkaPanjang: [
          "Pertahankan standar tata ruang dan manajemen kebersihan venue ini untuk kegiatan kemahasiswaan berskala besar lainnya.",
          "Kampanyekan budaya peduli kebersihan mandiri bagi seluruh peserta dan panitia di setiap akhir sesi.",
        ],
      },
      neutral: {
        dampak: "Kapasitas ruang dan fasilitas penunjang masih mencukupi secara umum, namun penataan alur keluar-masuk dan kebersihan titik padat perlu dijaga konsisten.",
        jangkaPendek: [
          "Jadwalkan pengecekan kebersihan toilet serta pengosongan tempat sampah tambahan pada saat jeda istirahat siang.",
          "Atur pembagian zona duduk per kelompok/prodi agar pemanfaatan ruang lebih rapi dan tidak berdesakan.",
        ],
        jangkaPanjang: [
          "Hitung ulang rasio kapasitas kursi, toilet, dan kantong parkir terhadap jumlah peserta per gelombang PKKMB.",
          "Tambahkan fasilitas tempat sampah terpilah dan penunjuk lokasi toilet terdekat di sekitar venue utama.",
        ],
      },
      negative: {
        dampak: "Ruangan yang terlalu sempit/sesak atau fasilitas toilet yang kotor menurunkan kenyamanan dasar dan kesehatan lingkungan selama kegiatan berlangsung.",
        jangkaPendek: [
          "Koordinasikan petugas kebersihan segera untuk membersihkan toilet/area kotor, pastikan air bersih mengalir, dan tambah tempat sampah di titik keramaian.",
          "Urai kepadatan ruangan dengan menata ulang jarak baris duduk atau membagi peserta ke ruang paralel/layar relay.",
        ],
        jangkaPanjang: [
          "Gunakan sistem pembagian sesi bergelombang (shift/hybrid) apabila jumlah mahasiswa baru melebihi kapasitas nyaman gedung.",
          "Tingkatkan standar sanitasi toilet dan sarana prasarana gedung kampus sebelum masa penerimaan mahasiswa baru.",
        ],
      },
    },
  },
  {
    id: "wifi_teknologi",
    label: "Koneksi Internet, Kelistrikan & Sistem Digital",
    keywords: [
      "wifi", "internet", "sinyal", "signal", "kuota", "jaringan", "lemot", "lag", "ngelag",
      "server", "website", "web", "link", "form", "qr", "absen", "absensi", "presensi", "colokan", "stop kontak", "charger", "lowbat",
    ],
    plans: {
      positive: {
        dampak: "Dukungan sistem digital dan jaringan yang lancar mempercepat proses presensi serta akses materi daring tanpa menghambat jalannya sesi.",
        jangkaPendek: [
          "Pertahankan kesiapan server/formulir daring dan pemantauan bandwidth jaringan di area kegiatan utama.",
          "Terus manfaatkan sistem presensi dan distribusi informasi digital yang terbukti efisien.",
        ],
        jangkaPanjang: [
          "Integrasikan sistem presensi dan evaluasi digital PKKMB dengan portal akademik mahasiswa baru secara permanen.",
          "Dokumentasikan kapasitas infrastruktur jaringan yang digunakan sebagai acuan teknis acara kampus berikutnya.",
        ],
      },
      neutral: {
        dampak: "Penggunaan layanan digital selama acara perlu didukung cadangan akses agar peserta yang terkendala sinyal perangkat tetap terlayani lancar.",
        jangkaPendek: [
          "Sediakan opsi presensi/pengisian formulir cadangan melalui pendamping gugus apabila jaringan seluler di dalam gedung melambat.",
          "Uji akses tautan materi/formulir sebelum dibagikan serentak kepada ratusan peserta.",
        ],
        jangkaPanjang: [
          "Perkuat jangkauan access point WiFi kampus di gedung aula besar tempat berkumpulnya mahasiswa baru.",
          "Gunakan platform formulir ringan hemat kuota yang tahan terhadap lonjakan akses bersamaan.",
        ],
      },
      negative: {
        dampak: "Gangguan jaringan internet, sistem absensi error, atau minimnya akses daya menghambat kelancaran administrasi peserta dan memicu antrean panjang.",
        jangkaPendek: [
          "Aktifkan segera mekanisme presensi manual/offline cadangan per pendamping kelompok dan perbaiki tautan/server yang mengalami gangguan.",
          "Koordinasikan penambahan kapasitas bandwidth WiFi ruangan dengan unit TI kampus atau hindari akses serentak di satu detik yang sama.",
        ],
        jangkaPanjang: [
          "Lakukan uji beban (load testing) sistem presensi/web PKKMB sebelum hari-H serta tambah infrastruktur WiFi di area blank spot aula.",
          "Wajibkan ketersediaan prosedur cadangan non-jaringan untuk seluruh tahapan krusial registrasi peserta.",
        ],
      },
    },
  },
];

const CONTRAST_REGEX = /\b(?:namun|tetapi|akan tetapi|tapi|cuma|cuman|hanya saja|sayangnya|meskipun|walaupun)\b/i;

const STOPWORDS = new Set([
  "yang", "dan", "di", "ke", "dari", "pada", "untuk", "dengan", "atau", "ini", "itu", "juga",
  "sudah", "telah", "akan", "ada", "jadi", "karena", "agar", "supaya", "saat", "ketika", "dalam",
  "kami", "kita", "saya", "aku", "mahasiswa", "baru", "maba", "pkkmb", "acara", "kegiatan", "kampus",
  "sangat", "sekali", "banget", "bgt", "agak", "cukup", "lebih", "kurang", "tidak", "gak", "ga",
  "nggak", "belum", "masih", "bisa", "dapat", "harus", "perlu", "mohon", "tolong", "semua", "para",
  "nya", "sih", "deh", "dong", "lah", "kok", "pun", "seperti", "secara", "terhadap", "mengenai",
]);

const MILD_CRITIQUE_WORDS = [
  "namun", "tetapi", "tapi", "agak", "kurang", "belum", "terburu-buru", "buru-buru",
  "molor", "panas", "sempit", "kresek", "telat", "lama", "tidak optimal", "mohon", "perlu diperbaiki",
];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface MatchedTopic {
  profile: TopicProfile;
  matchedTerms: string[];
  clauseSentiment: Sentiment;
}

function findTopicsInText(text: string, fallbackSentiment: Sentiment): MatchedTopic[] {
  const norm = normalizeText(text);
  const padded = ` ${norm} `;
  const found: MatchedTopic[] = [];

  for (const profile of TOPIC_PROFILES) {
    const hits: string[] = [];
    for (const kw of profile.keywords) {
      const normKw = normalizeText(kw);
      if (
        padded.includes(` ${normKw} `) ||
        (normKw.length >= 5 && norm.includes(normKw))
      ) {
        hits.push(kw);
      }
    }
    if (hits.length > 0) {
      found.push({
        profile,
        matchedTerms: Array.from(new Set(hits)).slice(0, 4),
        clauseSentiment: fallbackSentiment,
      });
    }
  }

  // Urutkan berdasarkan jumlah kata kunci spesifik yang cocok pada komentar
  found.sort((a, b) => b.matchedTerms.length - a.matchedTerms.length);
  return found;
}

function extractKeySubjectTerms(comment: string): string[] {
  const tokens = normalizeText(comment)
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  return Array.from(new Set(tokens)).slice(0, 4);
}

/**
 * Menghasilkan analisis dampak & rekomendasi tindakan konkret yang unik
 * berdasarkan isi spesifik komentar mahasiswa dan sentimennya (tanpa template seragam).
 */
export function buildContextualRecommendation(row: RecommendationInput): string {
  const cleanComment = row.comment.trim();
  const prodiText = row.prodi && row.prodi.trim() ? row.prodi.trim() : "Umum";
  const confidencePct = Math.round(row.confidence * 100);
  const sentimenMap: Record<Sentiment, string> = {
    positive: "Positif",
    negative: "Negatif",
    neutral: "Netral",
  };
  const sentimenLabel = sentimenMap[row.sentiment] || row.sentiment;

  // 1. Deteksi apakah komentar memiliki klausa kontras (mis. "pembukaan megah, namun istirahat terburu-buru")
  const hasContrast = CONTRAST_REGEX.test(cleanComment);
  let matchedTopics: MatchedTopic[] = [];

  if (hasContrast) {
    const parts = cleanComment.split(CONTRAST_REGEX).map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      const localSent = analyzeSentimentLocally(part).sentiment;
      const hasCritiqueCue = MILD_CRITIQUE_WORDS.some((w) => part.toLowerCase().includes(w));
      const effectiveSent: Sentiment =
        localSent !== "neutral" ? localSent : hasCritiqueCue ? "negative" : row.sentiment;
      const partTopics = findTopicsInText(part, effectiveSent);
      for (const pt of partTopics) {
        if (!matchedTopics.some((m) => m.profile.id === pt.profile.id)) {
          matchedTopics.push(pt);
        }
      }
    }
  }

  if (matchedTopics.length === 0) {
    matchedTopics = findTopicsInText(cleanComment, row.sentiment);
  }

  // Ambil maksimal 2 topik paling dominan dari isi komentar
  const primaryTopics = matchedTopics.slice(0, 2);
  const keyTerms =
    primaryTopics.length > 0
      ? Array.from(new Set(primaryTopics.flatMap((t) => t.matchedTerms))).slice(0, 5)
      : extractKeySubjectTerms(cleanComment);

  const quotedTerms = keyTerms.length > 0 ? keyTerms.map((k) => `"${k}"`).join(", ") : "pelaksanaan kegiatan";
  const temaLabel =
    primaryTopics.length > 0
      ? primaryTopics.map((t) => t.profile.label).join(" & ")
      : `Evaluasi Pelaksanaan PKKMB (${prodiText})`;

  // 2. Susun Ringkasan Masalah / Poin Utama berdasarkan isi komentar + sentimen
  let ringkasan = "";
  if (hasContrast && primaryTopics.length >= 2) {
    const posT = primaryTopics.find((t) => t.clauseSentiment === "positive");
    const negT = primaryTopics.find((t) => t.clauseSentiment === "negative" || t.clauseSentiment === "neutral" && t !== posT);
    if (posT && negT) {
      ringkasan =
        `Mahasiswa Program Studi ${prodiText} menyampaikan evaluasi berimbang (sentimen ${sentimenLabel}, keyakinan ${confidencePct}%): ` +
        `mengapresiasi aspek ${posT.profile.label.toLowerCase()} (${posT.matchedTerms.join(", ")}), ` +
        `namun memberikan catatan perbaikan khusus pada aspek ${negT.profile.label.toLowerCase()} (${negT.matchedTerms.join(", ")}). ` +
        `Kutipan masukan: "${cleanComment}"`;
    }
  }

  if (!ringkasan) {
    if (row.sentiment === "positive") {
      ringkasan =
        `Mahasiswa Program Studi ${prodiText} memberikan apresiasi positif (${confidencePct}%) khususnya terkait ${temaLabel.toLowerCase()} ` +
        `dengan sorotan pada aspek ${quotedTerms}. Masukan mahasiswa ("${cleanComment}") menunjukkan keberhasilan panitia pada aspek tersebut.`;
    } else if (row.sentiment === "negative") {
      ringkasan =
        `Mahasiswa Program Studi ${prodiText} melaporkan keluhan kritis (${confidencePct}%) pada aspek ${temaLabel.toLowerCase()}, ` +
        `terutama menyangkut ${quotedTerms}. Catatan mahasiswa ("${cleanComment}") menuntut perbaikan operasional segera dari panitia terkait.`;
    } else {
      const hasMildIssue = MILD_CRITIQUE_WORDS.some((w) => cleanComment.toLowerCase().includes(w));
      ringkasan = hasMildIssue
        ? `Mahasiswa Program Studi ${prodiText} menyampaikan observasi evaluatif (${sentimenLabel} ${confidencePct}%) mengenai ${temaLabel.toLowerCase()} ` +
          `dengan catatan spesifik pada ${quotedTerms} ("${cleanComment}") yang perlu dioptimalkan oleh panitia.`
        : `Mahasiswa Program Studi ${prodiText} memberikan catatan observasi (${sentimenLabel} ${confidencePct}%) terkait ${temaLabel.toLowerCase()} ` +
          `menyangkut ${quotedTerms}: "${cleanComment}".`;
    }
  }

  // 3. Susun Analisis Dampak & Rekomendasi Tindakan Konkret spesifik per topik + sentimen
  let dampak = "";
  const shortTermActions: string[] = [];
  const longTermActions: string[] = [];

  if (primaryTopics.length === 1) {
    const t = primaryTopics[0];
    // Untuk sentimen Netral yang memuat keluhan spesifik di klausa kontras, gunakan rencana 'neutral' topik tersebut (yang sudah spesifik membahas perbaikan terukurnya)
    const planKey: Sentiment = hasContrast && t.clauseSentiment === "negative" && row.sentiment === "neutral"
      ? "neutral"
      : row.sentiment;
    const plan = t.profile.plans[planKey];
    dampak = plan.dampak;
    shortTermActions.push(...plan.jangkaPendek);
    longTermActions.push(...plan.jangkaPanjang);
  } else if (primaryTopics.length >= 2) {
    const [t1, t2] = primaryTopics;
    const key1: Sentiment = hasContrast ? t1.clauseSentiment : row.sentiment;
    const key2: Sentiment = hasContrast
      ? (t2.clauseSentiment === "negative" && row.sentiment === "neutral" ? "neutral" : t2.clauseSentiment)
      : row.sentiment;

    const p1 = t1.profile.plans[key1];
    const p2 = t2.profile.plans[key2];

    dampak = `${p1.dampak} Di sisi lain, terkait ${t2.profile.label.toLowerCase()}: ${p2.dampak.charAt(0).toLowerCase()}${p2.dampak.slice(1)}`;
    shortTermActions.push(p1.jangkaPendek[0], p2.jangkaPendek[0]);
    longTermActions.push(p1.jangkaPanjang[0], p2.jangkaPanjang[0]);
  } else {
    // Fallback dinamis berbasis ekstraksi kata kunci langsung dari komentar apabila di luar 11 topik baku
    const focusPhrase = keyTerms.length > 0 ? keyTerms.join(", ") : "pelaksanaan sesi orientasi";
    if (row.sentiment === "positive") {
      dampak = `Pengalaman positif mahasiswa ${prodiText} terkait ${focusPhrase} memperkuat antusiasme, rasa nyaman, dan kesiapan mengikuti rangkaian orientasi kampus.`;
      shortTermActions.push(
        `Pertahankan kualitas pelaksanaan terkait ${focusPhrase} yang telah diapresiasi peserta dari ${prodiText} pada sesi berikutnya.`,
        `Sampaikan umpan balik positif ini kepada divisi penanggung jawab terkait sebagai tolok ukur pelayanan harian.`
      );
      longTermActions.push(
        `Bakukan praktik baik terkait ${focusPhrase} ke dalam standar operasional penyelenggaraan PKKMB tahun mendatang.`,
        `Jadikan keberhasilan pada aspek ${focusPhrase} sebagai studi kasus pembekalan panitia baru.`
      );
    } else if (row.sentiment === "negative") {
      dampak = `Kendala terkait ${focusPhrase} yang dikeluhkan mahasiswa ${prodiText} berpotensi menghambat kenyamanan, fokus, dan kelancaran partisipasi peserta baru.`;
      shortTermActions.push(
        `Lakukan pengecekan lapangan dan penanganan langsung oleh divisi terkait terhadap masalah ${focusPhrase} sebelum sesi berikutnya dimulai.`,
        `Koordinasikan solusi perbaikan cepat bersama pendamping kelompok ${prodiText} agar kendala serupa tidak berulang.`
      );
      longTermActions.push(
        `Evaluasi akar permasalahan pada aspek ${focusPhrase} dan perbarui prosedur teknis kepanitiaan PKKMB periode mendatang.`,
        `Tetapkan indikator pengawasan mutu khusus terkait ${focusPhrase} dalam daftar periksa kesiapan pra-acara.`
      );
    } else {
      dampak = `Catatan mahasiswa ${prodiText} mengenai ${focusPhrase} memberikan masukan objektif untuk menyempurnakan ketertiban dan kejelasan pelaksanaan kegiatan.`;
      shortTermActions.push(
        `Tinjau langsung kondisi terkait ${focusPhrase} di lapangan dan sesuaikan teknis pelaksanaannya agar lebih optimal bagi peserta ${prodiText}.`,
        `Perjelas penyampaian informasi mengenai ${focusPhrase} melalui kanal komunikasi resmi pendamping gugus.`
      );
      longTermActions.push(
        `Gunakan masukan terkait ${focusPhrase} sebagai bahan penyempurnaan perencanaan teknis PKKMB tahun depan.`,
        `Susun panduan informasi tertulis yang lebih terperinci mengenai ${focusPhrase} bagi mahasiswa baru.`
      );
    }
  }

  const sentimenNote =
    hasContrast && row.sentiment === "neutral"
      ? `${sentimenLabel} (${confidencePct}%) — Apresiasi disertai catatan perbaikan spesifik`
      : `${sentimenLabel} (${confidencePct}%)`;

  return `1. RINGKASAN MASALAH / POIN UTAMA:
${ringkasan}

2. ANALISIS DAMPAK TERHADAP MAHASISWA BARU:
${dampak}

3. REKOMENDASI TINDAKAN KONKRET:
- Tindakan Jangka Pendek:
  • ${shortTermActions[0]}
  • ${shortTermActions[1]}
- Tindakan Jangka Panjang:
  • ${longTermActions[0]}
  • ${longTermActions[1]}

4. KESIMPULAN & TEMA:
Tema Teridentifikasi: ${temaLabel}
Fokus Kata Kunci Komentar: ${keyTerms.length > 0 ? keyTerms.join(", ") : "-"}
Sentimen: ${sentimenNote}`;
}
