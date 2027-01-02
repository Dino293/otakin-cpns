
# OtakinCPNS (v3)

Aplikasi web simulasi & latihan CAT CPNS (PWA) berbasis **React 19 + Tailwind CSS v4**, **PHP 8+ Native OOP**, **MySQL**, dan **Gemini 2.5 Flash AI**. Dirancang menyerupai sistem CAT BKN dengan analitik radar kemampuan, gamifikasi penuh, musik fokus Lo-Fi, dan perlindungan anti-curang.

**Live Demo:** [https://otakincpns.my.id](https://otakincpns.my.id)

> **Catatan Privasi:** Aplikasi ini adalah proyek simulasi belajar mandiri dan tidak terhubung dengan portal SSCASN resmi. Gunakan 16 digit NIK simulasi saat mendaftar.

---

## Fitur Utama (v3)

* **Simulasi SKD Standar CAT BKN:** 110 soal (30 TWK, 35 TIU, 45 TKP pembobotan 1–5), timer mundur 100 menit, indikator **Passing Grade Resmi BKN** (`TWK ≥ 65`, `TIU ≥ 80`, `TKP ≥ 166`), auto-save progres ujian, panel navigasi nomor, serta fitur **Ragu-Ragu** (kuning) dan **Coret Opsi** untuk eliminasi jawaban.
* **Integrasi Gemini 2.5 Flash AI:**
  * **Soal Harian AI (`ai_generate.php`):** 5 pilihan (A–E), 4 tingkat kesulitan, lengkap dengan sistem cache MySQL (hemat kuota API) & fallback offline.
  * **Trik Cepat 10 Detik (`ai_trick.php`):** Tombol bantuan AI khusus pada soal yang dijawab salah.
* **Analitik & Gamifikasi Modern:**
  * **Radar Potensi 6 Sisi (SVG):** Memetakan akurasi *TWK, TIU Numerik, TIU Verbal, TKP, Sains, & Psikologi* + **Deteksi Kelemahan Otomatis** dengan latihan perbaikan 1 klik.
  * **Halaman Statistik & Tren Nilai:** Grafik perkembangan skor dari waktu ke waktu, filter kategori/level, dan indikator 5 warna nilai.
  * **Sistem Achievement (12 Lencana):** Progres koleksi & bonus XP, plus **Profil Bergaya Game** (avatar animasi + 8 tema background profil).
* **Mode Latihan Interaktif:**
  * **Soal Salahku (Mistake Vault):** Pengulangan otomatis soal yang pernah salah (*spaced repetition*).
  * **Speedrun 5 Menit:** 30 soal kilat dengan sistem *Combo Multiplier* (hingga 4x) & rekor skor tertinggi.
  * **Tantang Teman (Duel Paket Soal):** Bagikan link/kode tantangan via WhatsApp dan adu skor langsung.
  * **Unduh Kartu Skor (PNG):** Generator kartu hasil estetik 1080×1350px via HTML5 Canvas API siap share ke WA/IG Story + Cetak PDF.
* **Bank Soal MySQL (100+ Soal) & Generator Procedural:** 5 kategori × 4 level kesulitan (*Mudah, Biasa, Sulit, Sangat Sulit*) + filter level.
* **Fokus, Aksesibilitas & Anti-Curang:** Musik fokus **Lo-Fi Chill** (Web Audio API, bebas copyright), 3 ukuran teks (*Kecil, Sedang, Besar*), Tema Terang/Gelap, 5 bahasa (`id`, `en`, `ms`, `ar` RTL, `ja`), *Text-to-Speech*, shortcut keyboard `1–5`, dan *Exam Lock* anti-curang.
* **Portal Super Admin (`#admin`):** Kelola Bank Soal (A–E + generator AI), Topik, Peserta (Aktif/Nonaktif, Reset XP, Export CSV), monitor `exam_sessions` (Export CSV), Aturan Sistem (`app_settings`), dan Allowlist.

---

## Teknologi

* **Frontend:** React 19 (Vite 8), Tailwind CSS v4, HTML5 Canvas API, Web Audio API, Web Speech API, PWA Manifest
* **Backend:** PHP 8+ (Native OOP, PDO, REST API JSON, CORS Whitelist), Google Gemini 2.5 Flash API
* **Database:** MySQL (Laragon / CWP Hosting)

---

## Struktur Folder

```text
otakin-cpns/
├── Backend/
│   ├── api/        # auth, questions, sync, admin, ai_generate, ai_trick, sessions
│   ├── config/     # Database.php, .env (diabaikan oleh .gitignore)
│   ├── core/       # Cors.php, Response.php
│   ├── database/   # migration_v3.sql & batch seeder soal
│   └── models/     # AuthModel, QuestionModel, SyncModel
└── Frontend/
    ├── public/     # logo.png, manifest.json, robots.txt, sw.js
    └── src/
        ├── components/ # AdminPanel, AuthScreen, ExamDashboard, NavbarDrawer,
        │               # ProfileModal, PotentialRadarModal, WeaknessTrackerCard,
        │               # AchievementModal, StatsAnalyticsPage, Fase3HubCards,
        │               # SettingsModal, HelpChatbotModal
        ├── hooks/      # useAntiCheat.js
        └── utils/      # proceduralGen.js, i18n.js, lofiAudio.js,
                        # scoreCardCanvas.js, duelCode.js, chatbotKnowledge.js
```
