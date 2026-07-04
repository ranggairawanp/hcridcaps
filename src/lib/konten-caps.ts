// Konten laporan CAPS per tipe.
// Bersumber dari materi CAPS: karakteristik, sifat produktif, situasi pendukung,
// penghambat, dan panduan pendekatan bagi atasan (bertanya + memberi tugas).
// Dipisah dari kode PDF agar mudah ditinjau dan disunting fasilitator.

export type TipeCaps = "Promotor" | "Controller" | "Analyzer" | "Supporter";

export interface KontenTipe {
  tipe: TipeCaps;
  posisi: string;            // posisi kuadran
  ringkas: string;           // deskripsi singkat
  karakteristik: string[];
  sifatProduktif: string[];
  situasiMendukung: string[];
  penghambat: string[];
  saranPengembangan: string[];
  // Panduan bagi atasan/superordinat
  caraBertanya: string[];
  caraMemberiTugas: string[];
  caraMembangunRelasi: string;
}

export const KONTEN: Record<TipeCaps, KontenTipe> = {
  Controller: {
    tipe: "Controller",
    posisi: "Aggressive dan Task Focus",
    ringkas:
      "Tegas, cepat, dan berorientasi hasil. Nyaman memimpin, mengambil keputusan dengan cepat, dan mendorong kemajuan. Fokus utama pada tugas dan pencapaian, bukan pada aspek relasi.",
    karakteristik: [
      "Terkendali, percaya diri, dan gigih dalam mengejar tujuan",
      "Bergerak dan mengambil keputusan dengan cepat",
      "Langsung dan kuat ketika memberi pendapat atau arahan",
      "Berani mengambil risiko dan cenderung konfrontatif bila perlu",
      "Kontak mata intens dan memberi tekanan untuk keputusan",
    ],
    sifatProduktif: [
      "Cepat bertindak dan percaya diri", "Gigih dan mendesak saat perlu",
      "Bersemangat untuk berubah dan fleksibel", "Memaksa dengan cara yang terarah",
    ],
    situasiMendukung: [
      "Diberi tanggung jawab dan kesempatan memimpin",
      "Ada kebebasan menyelesaikan tugas dengan caranya sendiri",
      "Lingkungan bergerak cepat, menantang, dan kompetitif",
      "Memiliki otoritas dan dihargai atas hasil",
    ],
    penghambat: [
      "Situasi berada di luar kendali mereka",
      "Lingkungan lambat atau banyak gangguan",
      "Tidak ada yang memimpin atau bertanggung jawab",
      "Aktivitas fisik dan ruang gerak dibatasi",
    ],
    saranPengembangan: [
      "Melatih kesabaran dan mendengarkan sebelum menyimpulkan",
      "Memberi ruang bagi masukan orang lain sebelum memutuskan",
      "Memperhatikan dampak keputusan cepat pada aspek relasi tim",
    ],
    caraBertanya: [
      "Jangan tanyakan perasaan, tanyakan hal logis dan berbasis fakta",
      "Contoh: \u201cApa masalah dari ...?\u201d atau \u201cBagaimana rencana Anda menyelesaikan ini?\u201d",
      "Sampaikan bahwa jawaban mereka sedang membantu Anda",
    ],
    caraMemberiTugas: [
      "Sampaikan secara langsung: \u201cTolong lakukan ini.\u201d",
      "Beri alasan, tujuan, sumber daya, dan batas waktu yang jelas",
      "Setelah mereka menyanggupi, serahkan sepenuhnya dan percayakan",
    ],
    caraMembangunRelasi:
      "Hormati kebutuhan mereka akan otonomi dan hasil. Beri tantangan nyata, akui pencapaian secara langsung, dan hindari mengatur detail cara kerja mereka.",
  },
  Promotor: {
    tipe: "Promotor",
    posisi: "Aggressive dan People Focus",
    ringkas:
      "Antusias, ekspresif, dan senang berinteraksi. Bersemangat pada ide dan perubahan, menikmati perhatian, dan bergerak dengan energi tinggi. Fokus pada orang sekaligus dorongan untuk maju.",
    karakteristik: [
      "Ekspresif melalui gerak tubuh, mimik, dan intonasi",
      "Enerjik, banyak bicara, dan cepat mengatasi masalah",
      "Terbuka menjalin hubungan dan berbagi antusiasme",
      "Berani mengambil risiko dengan gaya yang dinamis",
      "Optimistis dan terbuka terhadap hal baru",
    ],
    sifatProduktif: [
      "Antusias dan berjiwa muda", "Bijaksana dan mudah beradaptasi",
      "Terampil secara sosial", "Bersemangat untuk berubah",
    ],
    situasiMendukung: [
      "Ada banyak perhatian dan kesempatan berinteraksi",
      "Boleh menceritakan apa yang mereka pelajari melalui diskusi",
      "Lingkungan optimis dan terbuka pada perubahan",
      "Ada aktivitas berorientasi tindakan",
    ],
    penghambat: [
      "Hanya ada rutinitas tanpa ruang eksplorasi",
      "Tugas analitis, detail, dan menuntut disiplin sistematis ketat",
      "Interaksi sosial dibatasi",
      "Lingkungan kaku tanpa petualangan",
    ],
    saranPengembangan: [
      "Melatih ketuntasan dan tindak lanjut pada detail",
      "Menyeimbangkan antusiasme dengan perencanaan yang matang",
      "Menjaga fokus agar tidak mudah teralih",
    ],
    caraBertanya: [
      "Ajukan pertanyaan terbuka: \u201cBisakah Anda ceritakan pendapat Anda tentang ...?\u201d",
      "Tunjukkan reaksi positif sesering mungkin: \u201cBagus, lanjutkan.\u201d",
      "Jangan menghentikan, cukup alihkan arah pembicaraan dengan halus",
    ],
    caraMemberiTugas: [
      "Beri mereka ruang bicara sebelum bertindak",
      "Sampaikan bahwa Anda memercayai mereka: \u201cBisakah saya serahkan ini kepada Anda?\u201d",
      "Beri umpan balik positif selama pekerjaan berjalan",
    ],
    caraMembangunRelasi:
      "Beri pengakuan dan ruang berekspresi. Rayakan kemajuan secara terbuka, libatkan mereka dalam diskusi, dan jaga suasana tetap hangat serta optimis.",
  },
  Analyzer: {
    tipe: "Analyzer",
    posisi: "Submissive dan Task Focus",
    ringkas:
      "Teliti, metodis, dan analitis. Mengandalkan fakta dan logika, bekerja dengan hati-hati dan terstruktur. Fokus pada tugas dengan tempo yang terukur dan pertimbangan mendalam.",
    karakteristik: [
      "Pendiam, teliti, dan berorientasi pada akurasi",
      "Mengandalkan fakta dan logika, bukan cerita atau kesan",
      "Tempo kerja terukur, hati-hati terhadap risiko",
      "Nyaman bekerja sendiri dan terstruktur dalam waktu",
      "Ekspresi terkendali dan tidak menyukai basa-basi",
    ],
    sifatProduktif: [
      "Pendiam dan teliti", "Metodis dan sistematis",
      "Analitis dan berbasis data", "Praktis dan ekonomis",
    ],
    situasiMendukung: [
      "Tersedia struktur dan sistematika yang jelas",
      "Ada keleluasaan untuk menelaah sebelum memutuskan",
      "Tekanan rendah dan perhatian pada kualitas hasil",
      "Aturan yang jelas dalam berinteraksi",
    ],
    penghambat: [
      "Tugas tanpa batasan dan arahan yang jelas",
      "Keputusan yang tidak didasarkan pada fakta dan data",
      "Banyak tekanan dan gangguan yang ramai",
      "Ketidakkonsistenan yang menjadi rutinitas",
    ],
    saranPengembangan: [
      "Melatih pengambilan keputusan lebih cepat saat data cukup",
      "Membuka diri pada masukan yang bersifat relasional",
      "Menyeimbangkan ketelitian dengan tenggat yang realistis",
    ],
    caraBertanya: [
      "Ajukan pertanyaan logis dan berbasis fakta, hindari menanyakan perasaan",
      "Contoh: \u201cApa masalah dari ...?\u201d, \u201cBagaimana rencana penyelesaiannya?\u201d",
      "Bila perlu menyampaikan hal negatif, beri alasan rasional dan singkat",
    ],
    caraMemberiTugas: [
      "Jelaskan \u201cmengapa\u201d dan \u201cbagaimana\u201d secara runtut",
      "Contoh: \u201cKita perlu menyelesaikan ini karena ... Sebaiknya mulai dari A, lalu B.\u201d",
      "Beri data, konteks, dan kerangka kerja yang terstruktur",
    ],
    caraMembangunRelasi:
      "Hargai ketelitian dan kebutuhan mereka akan data. Beri waktu untuk menelaah, hindari mendesak keputusan mendadak, dan tunjukkan penghormatan pada logika mereka.",
  },
  Supporter: {
    tipe: "Supporter",
    posisi: "Submissive dan People Focus",
    ringkas:
      "Loyal, hangat, dan kooperatif. Mengutamakan harmoni, relasi, dan rasa saling percaya. Fokus pada orang dengan tempo yang tenang dan pembawaan yang mendukung.",
    karakteristik: [
      "Ramah, terbuka pada perasaan, dan mudah didekati",
      "Mengutamakan keharmonisan dan menghindari konflik",
      "Tempo tenang, mendukung, dan sabar",
      "Loyal serta senang bekerja melalui dan bersama orang lain",
      "Ekspresif secara hangat namun tidak mendominasi",
    ],
    sifatProduktif: [
      "Loyal dan bermanfaat", "Reseptif dan sederhana",
      "Terampil secara sosial", "Idealis dan penuh kepercayaan",
    ],
    situasiMendukung: [
      "Dikelilingi keramahan, kehangatan, dan rasa hormat",
      "Ada keharmonisan dan perasaan yang positif",
      "Tersedia struktur, bimbingan, dan pengawasan yang mendukung",
      "Loyalitas mereka dihargai",
    ],
    penghambat: [
      "Konflik dianggap normal dalam lingkungan tertentu",
      "Sulit meminta bantuan dan tidak ada yang mengulurkan tangan",
      "Banyak tekanan dan perubahan yang tidak konsisten",
      "Pemimpin yang terlalu mendominasi",
    ],
    saranPengembangan: [
      "Melatih keberanian menyuarakan pendapat dan meminta bantuan",
      "Membangun ketahanan menghadapi konflik yang sehat",
      "Menyeimbangkan kebutuhan orang lain dengan kebutuhan diri",
    ],
    caraBertanya: [
      "Ciptakan suasana santai sebelum dan selama percakapan",
      "Tunjukkan penghargaan: \u201cSaya menghargai kontribusi Anda minggu lalu.\u201d",
      "Sampaikan bahwa jawaban mereka membantu Anda",
    ],
    caraMemberiTugas: [
      "Jelaskan dengan lembut dan baca isyarat bila mereka cemas",
      "Sampaikan tugas itu membantu Anda, dan Anda ada bila dibutuhkan",
      "Contoh: \u201cJika Anda butuh bantuan, saya di sini.\u201d",
    ],
    caraMembangunRelasi:
      "Jaga kehangatan dan rasa aman. Beri penghargaan atas loyalitas, dorong dengan lembut alih-alih menekan, dan bantu mereka merasa nyaman menyuarakan kebutuhan.",
  },
};

// Ringkasan kuadran untuk diagram
export const KUADRAN = {
  sumbuX: { kiri: "Submissive", kanan: "Aggressive" },
  sumbuY: { atas: "Task Focus", bawah: "People Focus" },
  posisi: {
    Analyzer: { x: -1, y: 1 },
    Controller: { x: 1, y: 1 },
    Supporter: { x: -1, y: -1 },
    Promotor: { x: 1, y: -1 },
  },
};
