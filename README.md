
# OtakinCPNS

Media pembelajaran latihan CPNS berbasis web (PWA) dengan gaya gamifikasi ala Duolingo — dirancang agar belajar lebih fokus (*anti-brainrot*), ramah disabilitas, dan hemat biaya dengan generator soal otomatis tanpa token.

> **Catatan Keamanan & Privasi:** Aplikasi ini adalah **proyek portofolio / mode simulasi pribadi** dan **tidak terhubung dengan SSCASN asli**. Form simulasi NIK hanya menerima angka dummy dan disimpan dalam bentuk hash (bukan NIK asli).

## Fitur Utama

- **Generator Soal 0 Token (Procedural):** Soal TIU (numerik, deret angka) dan Fisika dasar selalu dibuat acak secara otomatis beserta kunci jawaban dan pembahasannya tanpa bergantung pada kuota API.
- **Gamifikasi & Anti-Brainrot:** Sesi pendek 5 soal per ronde, poin XP, *streak* harian, nyawa (hearts), dan papan peringkat mingguan (*leaderboard*).
- **Auto-Sync Offline-First:** Progres jawaban disimpan dulu di `localStorage` dan otomatis disinkronkan ke server MySQL saat koneksi tersedia. Dilengkapi `client_event_id` agar XP tidak tercatat ganda dan validasi durasi jawab (`≥ 2 detik`).
- **Akses Terbatas (Allowlist):** Halaman login memeriksa daftar email undangan (`allowed_emails`) dan kode undangan.
- **Ramah Disabilitas (Aksesibilitas):**
  - Pembaca soal otomatis (*Text-to-Speech* Bahasa Indonesia bawaan browser).
  - Pengaturan ukuran teks (Normal / Besar).
  - Mode kontras tinggi (*High Contrast*).
  - Navigasi kuis dengan keyboard (`1`–`4` untuk memilih jawaban A–D).
- **Ruang Admin:** Mengundang email baru ke daftar tamu dan menambah bank soal secara langsung dari antarmuka aplikasi.
- **Siap PWA & Privat:** Dilengkapi `manifest.json` untuk instalasi lintas perangkat serta `robots.txt` dan meta `noindex, nofollow`.

## Teknologi

- **Frontend:** React (Vite), Tailwind CSS v4, Web Speech API, PWA Manifest
- **Backend:** PHP 8+ (Native OOP, PDO, REST API JSON, CORS)
- **Database:** MySQL (Laragon)

## Struktur Folder

- `backend/` — Koneksi PDO, CORS, Response JSON, Model (`AuthModel`, `QuestionModel`, `SyncModel`), Endpoint API (`auth.php`, `questions.php`, `sync.php`, `admin.php`), dan `database/schema.sql`.
- `frontend/` — Aplikasi React + Tailwind CSS, `src/utils/proceduralGen.js`, `src/components/AdminPanel.jsx`, dan konfigurasi PWA (`public/manifest.json`, `public/robots.txt`).

## Cara Menjalankan di Lokal (Laragon)

1. Nyalakan **MySQL** di Laragon, lalu jalankan file `backend/database/schema.sql` lewat HeidiSQL/phpMyAdmin.
2. Jalankan backend PHP dari folder utama proyek:
   ```bash
   php -S localhost:8000
   ```
