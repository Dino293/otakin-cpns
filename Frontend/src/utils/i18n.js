// Kamus Bahasa Lengkap OtakinCPNS v3.4 (Indonesia & English)

export const LANGUAGES = [
  { code: "id", id: "id", value: "id", label: "Indonesia", name: "Indonesia" },
  { code: "en", id: "en", value: "en", label: "English", name: "English" },
];

export const TRANSLATIONS = {
  id: {
    // Header & Navigasi
    greeting: "Halo",
    days: "hari",
    leaderboard: "Peringkat",
    installApp: "Pasang Aplikasi",
    menu: "Menu",
    close: "Tutup",
    save: "Simpan",
    done: "Selesai",
    clear: "Hapus",
    home: "Beranda",
    homeSub: "Pilih paket soal & misi",
    profile: "Profil Saya",
    radar: "Radar Potensi",
    radarSub: "Grafik 6 sisi kemampuan",
    viewRadar: "Lihat Radar",
    stats: "Statistik Belajar",
    statsSub: "Grafik nilai & riwayat KKM",
    achievements: "Pencapaian",
    achievementsSub: "Lencana & progres misi",
    leaderboardSub: "Papan peringkat mingguan",
    settings: "Pengaturan",
    settingsSub: "Tema, suara, teks & bahasa",
    helpAdmin: "Bantuan & Admin",
    helpAdminSub: "Panduan & kontak admin",
    logout: "Keluar",

    // Aksi Utama Beranda
    skdBadge: "Standar CAT BKN",
    skdTitle: "Simulasi SKD 110 Soal",
    skdDesc: "30 TWK, 35 TIU, 45 TKP • Durasi 100 Menit",
    startSkd: "Mulai Simulasi SKD",
    dailyBadge: "Harian • 10–15 Soal",
    dailyTitle: "Soal Harian AI",
    dailyDesc: "Paket acak baru setiap hari untuk menjaga ritme belajar.",
    startPractice: "Mulai Latihan",

    // Latihan Kustom & Misi
    difficulty: "Tingkat Kesulitan",
    diffEasy: "Mudah",
    diffNormal: "Biasa",
    diffHard: "Sulit",
    diffExtreme: "Sangat Sulit",
    diffAll: "Semua",
    questionCount: "Jumlah Soal",
    questionsUnit: "Soal",
    dailyMissions: "Misi Harian",
    missionAnswer15: "Jawab 15 soal hari ini",
    missionDailyAi: "Selesaikan Soal Harian AI",
    missionSkd: "Coba 1 kali Simulasi SKD",

    // Mode Latihan Cerdas
    smartPracticeTitle: "Mode Latihan Cerdas",
    weaknessBadge: "Analisis Kelemahan",
    weaknessEmptyTitle: "Petakan Kelemahan dari Tryout Pertama",
    weaknessEmptyDesc: "Selesaikan 1 sesi latihan agar sistem mendeteksi materi yang perlu ditingkatkan.",
    startInitialTest: "Mulai Tes Awal",
    wrongBankTitle: "Ulang Soal Salah",
    wrongBankDesc: "Soal yang pernah keliru otomatis tersimpan hingga berhasil dijawab benar.",
    wrongBankEmpty: "Belum Ada Soal Salah",
    speedrunTitle: "Mode Kilat 5 Menit",
    speedrunDesc: "30 soal cepat dalam 5 menit dengan pengali skor beruntun.",
    startSpeedrun: "Mulai Mode Kilat",
    duelTitle: "Tantang Teman",
    duelDesc: "Adu skor pada paket soal yang sama menggunakan kode tantangan.",
    createWaLink: "Buat Link WA",
    duelPlaceholder: "Tempel kode OTK-... atau tautan",
    duelStart: "Mulai Duel",

    // Sub-Materi & Bank Soal
    focusSubtopic: "Latihan Fokus Sub-Materi",
    questionBankDb: "Bank Soal Database",
    start: "Mulai",

    // Pengaturan
    theme: "Tema Tampilan",
    darkMode: "Mode Gelap",
    lightMode: "Mode Terang",
    lofiMusic: "Musik Lo-Fi Fokus",
    lofiDesc: "Instrumen santai bebas hak cipta (Web Audio)",
    volume: "Volume Musik",
    soundEffects: "Efek Suara",
    textSize: "Ukuran Teks",
    sizeSmall: "Kecil",
    sizeNormal: "Normal",
    sizeLarge: "Besar",
    language: "Bahasa",

    // Laporan Hasil Simulasi
    reportHeader: "Laporan Hasil Simulasi",
    totalScore: "Total Skor",
    accuracy: "Akurasi",
    bonusXp: "Bonus XP",
    categoryBreakdown: "Rincian Nilai per Kategori",
    showReview: "Lihat Pembahasan Soal",
    hideReview: "Tutup Pembahasan Soal",
    saveScoreCard: "Simpan Kartu Skor",
    shareChallenge: "Tantang Teman (WA)",
    printPdf: "Cetak / Simpan PDF",
    backHome: "Kembali ke Beranda",
    allExplanations: "Pembahasan Semua Soal",
    correct: "Benar",
    wrong: "Salah",
    unanswered: "Kosong",
    askAiTrick: "Tanya Trik Cepat AI",
    help: "Bantuan",
  },

  en: {
    // Header & Navigation
    greeting: "Hello",
    days: "days",
    leaderboard: "Leaderboard",
    installApp: "Install App",
    menu: "Menu",
    close: "Close",
    save: "Save",
    done: "Done",
    clear: "Clear",
    home: "Home",
    homeSub: "Choose exam packs & missions",
    profile: "My Profile",
    radar: "Potential Radar",
    radarSub: "6-axis skill chart",
    viewRadar: "View Radar",
    stats: "Learning Stats",
    statsSub: "Score trends & passing history",
    achievements: "Achievements",
    achievementsSub: "Badges & mission progress",
    leaderboardSub: "Weekly ranking board",
    settings: "Settings",
    settingsSub: "Theme, audio, text size & language",
    helpAdmin: "Help & Admin",
    helpAdminSub: "Guide & admin contact",
    logout: "Sign Out",

    // Primary Home Actions
    skdBadge: "Official CAT Standard",
    skdTitle: "110-Question SKD Simulation",
    skdDesc: "30 TWK, 35 TIU, 45 TKP • 100 Minutes",
    startSkd: "Start SKD Simulation",
    dailyBadge: "Daily • 10–15 Questions",
    dailyTitle: "Daily AI Practice",
    dailyDesc: "A fresh random set every day to keep your study streak active.",
    startPractice: "Start Practice",

    // Custom Practice & Missions
    difficulty: "Difficulty Level",
    diffEasy: "Easy",
    diffNormal: "Normal",
    diffHard: "Hard",
    diffExtreme: "Very Hard",
    diffAll: "All",
    questionCount: "Question Count",
    questionsUnit: "Questions",
    dailyMissions: "Daily Missions",
    missionAnswer15: "Answer 15 questions today",
    missionDailyAi: "Finish Daily AI Practice",
    missionSkd: "Complete 1 SKD Simulation",

    // Smart Practice Modes
    smartPracticeTitle: "Smart Practice Modes",
    weaknessBadge: "Weakness Analysis",
    weaknessEmptyTitle: "Map Your Weaknesses from Your First Tryout",
    weaknessEmptyDesc: "Complete 1 practice session so the system can highlight topics to improve.",
    startInitialTest: "Start Initial Test",
    wrongBankTitle: "Review Mistakes",
    wrongBankDesc: "Missed questions are saved automatically until you answer them right.",
    wrongBankEmpty: "No Mistakes Yet",
    speedrunTitle: "5-Minute Blitz",
    speedrunDesc: "30 rapid questions in 5 minutes with streak score multipliers.",
    startSpeedrun: "Start 5-Minute Blitz",
    duelTitle: "Challenge a Friend",
    duelDesc: "Compete on the exact same question set using a challenge code.",
    createWaLink: "Create WA Link",
    duelPlaceholder: "Paste OTK-... code or link",
    duelStart: "Start Duel",

    // Subtopics & DB Bank
    focusSubtopic: "Focused Subtopic Practice",
    questionBankDb: "Database Question Bank",
    start: "Start",

    // Settings
    theme: "Appearance",
    darkMode: "Dark Mode",
    lightMode: "Light Mode",
    lofiMusic: "Focus Lo-Fi Music",
    lofiDesc: "Royalty-free chill instrument (Web Audio)",
    volume: "Music Volume",
    soundEffects: "Sound Effects",
    textSize: "Text Size",
    sizeSmall: "Small",
    sizeNormal: "Normal",
    sizeLarge: "Large",
    language: "Language",

    // Result Report
    reportHeader: "Simulation Result Report",
    totalScore: "Total Score",
    accuracy: "Accuracy",
    bonusXp: "Bonus XP",
    categoryBreakdown: "Score Breakdown by Category",
    showReview: "Show Answer Explanations",
    hideReview: "Hide Answer Explanations",
    saveScoreCard: "Save Score Card",
    shareChallenge: "Challenge Friend (WA)",
    printPdf: "Print / Save PDF",
    backHome: "Back to Home",
    allExplanations: "All Question Explanations",
    correct: "Correct",
    wrong: "Wrong",
    unanswered: "Skipped",
    askAiTrick: "Ask AI Quick Trick",
    help: "Help",
  },
};

export function t(arg1, arg2 = "id") {
  let lang = "id";
  let key = arg1;

  // Mendukung t("key", lang) maupun t(lang, "key")
  if (arg1 === "id" || arg1 === "en") {
    lang = arg1;
    key = arg2;
  } else if (arg2 === "id" || arg2 === "en") {
    lang = arg2;
    key = arg1;
  }

  const dict = TRANSLATIONS[lang] || TRANSLATIONS.id;
  return dict[key] || TRANSLATIONS.id[key] || key;
}

export default t;
