# OtakinCPNS

Aplikasi web simulasi & latihan CPNS (PWA) berbasis **React + Tailwind CSS v4**, **PHP Native OOP**, dan **MySQL**. Dirancang dengan sistem CAT mirip BKN, gamifikasi harian, generator soal 0-token, dan sistem anti-curang.

**Live Demo:** [https://otakincpns.my.id](https://otakincpns.my.id)

> **Catatan Privasi:** Aplikasi ini adalah proyek simulasi belajar mandiri dan tidak terhubung dengan portal SSCASN resmi. Gunakan 16 digit NIK simulasi saat mendaftar.

---

## Fitur Utama (v2)

* **Simulasi SKD Standar CAT BKN:** 110 soal (30 TWK, 35 TIU, 45 TKP dengan pembobotan nilai 1–5) dan timer mundur 100 menit, lengkap dengan panel navigasi nomor soal dan cetak/simpan PDF laporan skor.
* **Generator Soal Procedural (0 Token):** Soal TIU (Numerik, Verbal, Silogisme, Figural SVG), TWK, TKP, SKB Umum, dan Sains Dasar dibuat acak otomatis lengkap dengan **5 pilihan jawaban (A–E)** dan pembahasan.
* **4 Tingkat Kesulitan & Latihan Fleksibel:** Pilihan level *Mudah, Biasa, Sulit, Sangat Sulit* serta jumlah soal fleksibel (15, 30, 50, 75, 100 soal).
* **Gamifikasi & Misi Harian:** Sistem XP, level peserta, *streak* harian, papan peringkat mingguan (*leaderboard*), dan Misi Harian.
* **Sistem Anti-Curang (Exam Lock):** Deteksi pindah tab, blokir klik kanan/copy-paste/screenshot, kunci tombol *Back* & *Backspace*, dilengkapi popup bahaya dan efek suara alarm.
* **Autentikasi & Profil:** Registrasi & login dengan NIK + Password (`password_hash`), edit profil, dan generator avatar animasi otomatis.
* **UI Responsif & Aksesibilitas:** Layout 2 kolom di desktop & 1 kolom di mobile, Tema Terang/Gelap (Tailwind v4), multi-bahasa, efek suara, ukuran teks besar, pembaca soal (*Text-to-Speech*), dan *shortcut* keyboard (`1–5` untuk A–E).
* **Chatbot Bantuan & Panel Admin:** Tombol bantuan melayang di sudut kanan bawah (FAQ interaktif + kontak Admin) serta portal khusus `#admin` untuk kelola bank soal.
* **Auto-Sync Offline-First & PWA:** Jawaban tersimpan lokal saat sinyal putus dan otomatis tersinkronisasi ke MySQL saat online.

---

## Teknologi

* **Frontend:** React (Vite), Tailwind CSS v4, Web Speech API, Web Audio API, PWA Manifest
* **Backend:** PHP 8+ (Native OOP, PDO, REST API JSON, CORS)
* **Database:** MySQL (Laragon / CWP Hosting)

---

## Struktur Folder

```text
otakin-cpns/
├── Backend/
│   ├── api/        # Endpoint REST API (auth, questions, sync, admin, ai_generate)
│   ├── config/     # Koneksi PDO Database
│   ├── core/       # CORS & Response JSON helper
│   └── models/     # AuthModel, QuestionModel, SyncModel
└── Frontend/
    ├── public/     # manifest.json, robots.txt, ikon PWA
    └── src/
        ├── components/ # AuthScreen, ExamDashboard, NavbarDrawer, Modals, AdminPanel
        ├── hooks/      # useAntiCheat.js
        └── utils/      # proceduralGen.js, i18n.js
