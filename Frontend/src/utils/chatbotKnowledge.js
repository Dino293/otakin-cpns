// Database Key-Value Chatbot (Bisa kamu tambah baris baru seperti di Excel)
export const CHATBOT_KB = [
  {
    keys: ["halo", "hai", "hi", "pagi", "siang", "sore", "malam", "assalamualaikum", "p"],
    answer: "Halo! Saya asisten OtakinCPNS. Ada yang bisa saya bantu soal aplikasi, login, atau materi CPNS?",
  },
  {
    keys: ["login", "masuk", "daftar", "register", "akun", "nik", "password", "sandi"],
    answer: "Untuk masuk, cukup pakai NIK (16 angka) dan Password. Kalau belum punya akun, klik tab 'Daftar Baru'. Akun ini terbuka untuk umum dan tidak perlu kode undangan.",
  },
  {
    keys: ["lupa password", "lupa sandi", "reset password", "ganti password"],
    answer: "Kalau lupa password, silakan hubungi Admin lewat tombol WhatsApp atau Email di bawah ya. Kalau masih bisa login, kamu bisa ganti password di menu Profil.",
  },
  {
    keys: ["nik asli", "sscasn", "aman", "privasi", "data"],
    answer: "Tenang, OtakinCPNS tidak terhubung ke SSCASN asli. NIK hanya dipakai sebagai ID unik simulasi dan password kamu sudah diacak (hash) biar aman.",
  },
  {
    keys: ["google", "simpan sandi", "email google", "google play"],
    answer: "Saat login di Chrome/HP, browser akan otomatis menawarkan 'Simpan Sandi ke Google'. Kamu juga bisa menambahkan Email Google di menu Profil.",
  },
  {
    keys: ["skd", "110", "waktu", "durasi", "menit", "cat", "bkn"],
    answer: "Simulasi SKD terdiri dari 110 soal (30 TWK, 35 TIU, 45 TKP) dengan batas waktu 100 menit (1 jam 40 menit), sama persis seperti aturan resmi CAT BKN.",
  },
  {
    keys: ["passing grade", "nilai ambang", "ambang batas", "lulus", "skor"],
    answer: "Nilai ambang batas (Passing Grade) SKD umum: TWK minimal 65, TIU minimal 80, dan TKP minimal 166. Skor maksimal total adalah 550.",
  },
  {
    keys: ["twk", "wawasan kebangsaan", "pancasila", "uud", "pilar negara"],
    answer: "TWK (Tes Wawasan Kebangsaan) menguji Nasionalisme, Integritas, Bela Negara, Pilar Negara, dan Bahasa Negara. Jawaban benar bernilai 5, salah 0.",
  },
  {
    keys: ["tiu", "inteligensi", "numerik", "verbal", "figural", "deret", "silogisme"],
    answer: "TIU (Tes Inteligensi Umum) menguji kemampuan Verbal (analogi, silogisme), Numerik (berhitung, deret), dan Figural (pola gambar). Benar = 5, salah = 0.",
  },
  {
    keys: ["tkp", "karakteristik", "pelayanan publik", "jejaring", "bobot"],
    answer: "TKP (Tes Karakteristik Pribadi) tidak ada jawaban bernilai 0. Setiap pilihan A–E punya bobot nilai 1 sampai 5. Cari jawaban yang paling melayani, jujur, dan profesional.",
  },
  {
    keys: ["skb", "berakhlak", "spbe", "uu asn"],
    answer: "SKB Umum membahas nilai dasar ASN BerAKHLAK, UU ASN No. 20 Tahun 2023, SPBE, dan kearsipan dasar.",
  },
  {
    keys: ["harian", "daily", "soal harian", "ai"],
    answer: "Kartu 'Soal Harian AI' di beranda memberi kamu 10–15 soal acak baru setiap hari untuk melatih kecepatan dan menjaga konsistensi belajar.",
  },
  {
    keys: ["misi", "xp", "level", "badge", "poin", "ranking"],
    answer: "Selesaikan 3 Misi Harian di beranda untuk dapat bonus XP! Semakin banyak XP, level kamu akan naik dari Pemula, Pejuang CPNS, Siap NIP, hingga Legend ASN.",
  },
  {
    keys: ["kesulitan", "mudah", "biasa", "netral", "sulit", "sangat sulit"],
    answer: "Kamu bisa pilih 4 tingkat kesulitan di beranda: Mudah, Biasa, Sulit, dan Sangat Sulit. Jumlah soalnya juga bebas pilih: 15, 30, 50, 75, atau 100 soal.",
  },
  {
    keys: ["curang", "screenshot", "copy", "salin", "pindah tab", "keluar", "peringatan"],
    answer: "Saat ujian berlangsung, sistem Anti-Curang aktif: copy-paste dimatikan, tombol Back dikunci, dan pindah tab/aplikasi akan dihitung pelanggaran. Jika 3 kali melanggar, ujian otomatis selesai.",
  },
  {
    keys: ["back", "kembali", "backspace", "keluar ujian"],
    answer: "Tombol Back sengaja dikunci saat ujian agar kamu tidak keluar tidak sengaja. Kalau memang mau berhenti, klik tombol 'Selesai' di layar ujian.",
  },
  {
    keys: ["tema", "gelap", "terang", "dark", "light", "kontras", "suara", "teks", "bahasa"],
    answer: "Semua pengaturan Tema (Terang/Gelap), Kontras Tinggi, Efek Suara, Teks Besar, dan Pilihan Bahasa ada di tombol Menu (garis 3) -> Pengaturan.",
  },
  {
    keys: ["profil", "avatar", "foto", "gambar", "nama"],
    answer: "Buka Menu (garis 3) -> Profil Saya untuk mengubah Nama, Email Google, Password, atau klik 'Acak Avatar Animasi' untuk ganti foto kartun kamu.",
  },
  {
    keys: ["pdf", "cetak", "print", "laporan", "hasil"],
    answer: "Setelah selesai mengerjakan soal, klik tombol 'Cetak / Simpan PDF Laporan Skor' di halaman hasil untuk menyimpan rincian nilaimu.",
  },
  {
    keys: ["offline", "internet", "sinyal", "install", "pwa", "aplikasi"],
    answer: "OtakinCPNS bisa di-install seperti aplikasi HP (PWA). Jika sinyal putus saat latihan, jawabanmu disimpan sementara di perangkat lalu otomatis dikirim saat online lagi.",
  },
  {
    keys: ["error", "bug", "rusak", "macet", "lemot", "tidak bisa", "gagal"],
    answer: "Coba refresh halaman atau bersihkan cache browser dulu. Jika masih error, laporkan langsung ke Admin lewat tombol WhatsApp atau Email di bawah ya!",
  },
  {
    keys: ["admin", "kontak", "wa", "whatsapp", "email", "keluhan", "aduan", "hubungi"],
    answer: "Kamu bisa langsung hubungi Admin lewat tombol WhatsApp atau Email yang ada di bagian bawah jendela chat ini.",
  },
  {
    keys: ["terima kasih", "makasih", "thanks", "oke", "ok", "siap"],
    answer: "Sama-sama! Semangat terus latihannya, semoga tahun ini lolos jadi ASN!",
  },
];

// Fungsi pencari jawaban paling cocok berdasarkan kata kunci
export function findBestAnswer(userText) {
  const cleanText = userText.toLowerCase().trim();
  if (!cleanText) return "Silakan ketik pertanyaan kamu ya.";

  let bestMatch = null;
  let highestScore = 0;

  for (const item of CHATBOT_KB) {
    let score = 0;
    for (const key of item.keys) {
      if (cleanText.includes(key)) {
        // Kata kunci lebih panjang dapat skor lebih tinggi
        score += key.length;
      }
    }
    if (score > highestScore) {
      highestScore = score;
      bestMatch = item.answer;
    }
  }

  if (bestMatch) return bestMatch;

  return "Maaf, saya belum paham pertanyaan itu. Coba ketik kata kunci seperti 'SKD', 'Passing Grade', 'Login', 'Anti-Curang', atau hubungi Admin lewat tombol WA/Email di bawah.";
}
