const acak = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function acakUrutan(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buatOpsiAcak(jawabanBenar, pengecoh, format = (v) => String(v)) {
  const unik = [...new Set([jawabanBenar, ...pengecoh])].slice(0, 4);
  const huruf = ["A", "B", "C", "D"];
  const diacak = acakUrutan(unik);
  const options = {};
  let correct_option = "A";
  diacak.forEach((val, idx) => {
    options[huruf[idx]] = format(val);
    if (val === jawabanBenar) correct_option = huruf[idx];
  });
  return { options, correct_option };
}

function idUnik(prefix) {
  return `local-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// 1. TIU — Numerik (beragam pola)
export function soalNumerik() {
  const tipe = randInt(1, 4);

  if (tipe === 1) {
    const a = randInt(12, 48);
    const b = randInt(3, 12);
    const c = randInt(10, 40);
    const benar = a * b + c;
    const { options, correct_option } = buatOpsiAcak(benar, [
      benar + b,
      benar - b,
      benar + 10,
      benar - 12,
    ]);
    return {
      id: idUnik("num"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      question_text: `Berapakah hasil dari (${a} × ${b}) + ${c}?`,
      options,
      correct_option,
      explanation: `Kerjakan perkalian dulu: ${a} × ${b} = ${a * b}, lalu ditambah ${c} = ${benar}.`,
    };
  }

  if (tipe === 2) {
    const harga = acak([80000, 100000, 120000, 150000, 200000, 250000]);
    const diskon = acak([10, 15, 20, 25, 30]);
    const benar = harga - (harga * diskon) / 100;
    const { options, correct_option } = buatOpsiAcak(
      benar,
      [benar + 10000, benar - 10000, (harga * diskon) / 100, harga - 5000],
      (v) => `Rp${v.toLocaleString("id-ID")}`
    );
    return {
      id: idUnik("num"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      question_text: `Sebuah buku seharga Rp${harga.toLocaleString("id-ID")} mendapat diskon ${diskon}%. Berapa harga yang harus dibayar?`,
      options,
      correct_option,
      explanation: `Potongan harga = ${diskon}% × Rp${harga.toLocaleString("id-ID")} = Rp${((harga * diskon) / 100).toLocaleString("id-ID")}. Harga bayar = Rp${benar.toLocaleString("id-ID")}.`,
    };
  }

  if (tipe === 3) {
    const kecepatan = acak([40, 50, 60, 80]);
    const jam = acak([2, 3, 4]);
    const benar = kecepatan * jam;
    const { options, correct_option } = buatOpsiAcak(
      benar,
      [benar + 20, benar - 20, kecepatan + jam, benar + 40],
      (v) => `${v} km`
    );
    return {
      id: idUnik("num"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      question_text: `Sebuah mobil melaju dengan kecepatan tetap ${kecepatan} km/jam selama ${jam} jam. Berapa jarak yang ditempuh?`,
      options,
      correct_option,
      explanation: `Jarak = Kecepatan × Waktu = ${kecepatan} × ${jam} = ${benar} km.`,
    };
  }

  const pekerja1 = acak([4, 5, 6]);
  const hari1 = acak([6, 8, 10, 12]);
  const totalKerja = pekerja1 * hari1;
  const faktor = [2, 3, 4, 5, 6, 8, 10, 12].filter(
    (f) => f !== pekerja1 && totalKerja % f === 0
  );
  const pekerja2 = acak(faktor);
  const benar = totalKerja / pekerja2;
  const { options, correct_option } = buatOpsiAcak(
    benar,
    [benar + 2, Math.max(1, benar - 2), benar + 4, benar + 1],
    (v) => `${v} hari`
  );
  return {
    id: idUnik("num"),
    topic_id: 1,
    sub_category: "TIU-Numerik",
    question_text: `Sebuah pekerjaan selesai oleh ${pekerja1} orang dalam ${hari1} hari. Jika dikerjakan oleh ${pekerja2} orang, berapa hari pekerjaan itu selesai?`,
    options,
    correct_option,
    explanation: `Perbandingan berbalik nilai: (${pekerja1} × ${hari1}) ÷ ${pekerja2} = ${totalKerja} ÷ ${pekerja2} = ${benar} hari.`,
  };
}

// 2. TIU — Deret Angka
export function soalDeret() {
  const tipe = randInt(1, 3);

  if (tipe === 1) {
    const start = randInt(2, 15);
    const step = randInt(3, 9);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const benar = start + step * 4;
    const { options, correct_option } = buatOpsiAcak(benar, [
      benar + step,
      benar - 1,
      benar + 2,
      benar - step + 1,
    ]);
    return {
      id: idUnik("deret"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      question_text: `Lanjutkan deret angka berikut: ${seq.join(", ")}, ...`,
      options,
      correct_option,
      explanation: `Setiap angka bertambah tetap +${step}. Jadi angka berikutnya adalah ${seq[3]} + ${step} = ${benar}.`,
    };
  }

  if (tipe === 2) {
    const start = randInt(2, 5);
    const rasio = acak([2, 3]);
    const seq = [start, start * rasio, start * rasio ** 2, start * rasio ** 3];
    const benar = start * rasio ** 4;
    const { options, correct_option } = buatOpsiAcak(benar, [
      benar + start,
      benar - rasio,
      seq[3] + start * rasio,
      benar * 2,
    ]);
    return {
      id: idUnik("deret"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      question_text: `Lanjutkan deret geometri berikut: ${seq.join(", ")}, ...`,
      options,
      correct_option,
      explanation: `Setiap angka dikali ${rasio}. Jadi angka berikutnya adalah ${seq[3]} × ${rasio} = ${benar}.`,
    };
  }

  const a = randInt(1, 6);
  const seq = [a, a + 2, a + 5, a + 9, a + 14];
  const benar = a + 20;
  const { options, correct_option } = buatOpsiAcak(benar, [
    benar - 1,
    benar + 2,
    benar + 1,
    benar - 2,
  ]);
  return {
    id: idUnik("deret"),
    topic_id: 1,
    sub_category: "TIU-Numerik",
    question_text: `Tentukan angka selanjutnya dari deret: ${seq.join(", ")}, ...`,
    options,
    correct_option,
    explanation: `Selisihnya naik bertahap: +2, +3, +4, +5, sehingga berikutnya +6 → ${seq[4]} + 6 = ${benar}.`,
  };
}

// 3. TIU — Verbal (Analogi, Sinonim, Antonim)
export function soalVerbal() {
  const bank = [
    {
      q: "GURU : SEKOLAH = DOKTER : ...",
      ans: "Rumah sakit",
      wrong: ["Pasien", "Stetoskop", "Obat"],
      exp: "Hubungannya adalah profesi dan tempat kerjanya.",
    },
    {
      q: "Sinonim kata 'AKURAT' menurut KBBI adalah ...",
      ans: "Saksama / tepat",
      wrong: ["Terburu-buru", "Perkiraan", "Sederhana"],
      exp: "Akurat berarti teliti, saksama, cermat, dan tepat benar.",
    },
    {
      q: "Antonim kata 'STAGNAN' adalah ...",
      ans: "Dinamis / berkembang",
      wrong: ["Mandek", "Statis", "Lambat"],
      exp: "Stagnan berarti terhenti atau tidak berubah, lawannya adalah dinamis/berkembang.",
    },
    {
      q: "Sinonim kata 'KOLABORASI' adalah ...",
      ans: "Kerja sama",
      wrong: ["Persaingan", "Pemisahan", "Perdebatan"],
      exp: "Kolaborasi berarti perbuatan bekerja sama untuk membuat sesuatu.",
    },
    {
      q: "API : PANAS = ES : ...",
      ans: "Dingin",
      wrong: ["Air", "Beku", "Putih"],
      exp: "Hubungannya adalah benda dan sifat utamanya.",
    },
    {
      q: "Antonim kata 'OPTIMAL' adalah ...",
      ans: "Suboptimal / kurang maksimal",
      wrong: ["Terbaik", "Maksimal", "Efektif"],
      exp: "Optimal berarti terbaik/tertinggi, lawannya adalah kurang maksimal.",
    },
    {
      q: "PENULIS : BUKU = KOMPONIS : ...",
      ans: "Lagu",
      wrong: ["Piano", "Panggung", "Penyanyi"],
      exp: "Hubungannya adalah pencipta dan hasil karyanya.",
    },
    {
      q: "Sinonim kata 'INTEGRITAS' adalah ...",
      ans: "Kejujuran / keteguhan moral",
      wrong: ["Kepopuleran", "Kekayaan", "Kecepatan"],
      exp: "Integritas adalah mutu/keadaan yang menunjukkan kesatuan utuh dan kejujuran.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("verbal"),
    topic_id: 4,
    sub_category: "TIU-Verbal",
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 4. TIU — Silogisme (Penalaran Logis)
export function soalSilogisme() {
  const bank = [
    {
      q: "Semua peserta SKD wajib membawa kartu ujian. Budi adalah peserta SKD. Kesimpulan yang tepat adalah ...",
      ans: "Budi wajib membawa kartu ujian.",
      wrong: [
        "Budi tidak perlu membawa kartu ujian.",
        "Sebagian peserta SKD bukan Budi.",
        "Tidak dapat disimpulkan.",
      ],
      exp: "Aturan 'semua A adalah B'. Karena Budi termasuk A (peserta SKD), maka Budi pasti B.",
    },
    {
      q: "Jika hujan deras, maka lapangan basah. Lapangan tidak basah. Kesimpulan yang benar adalah ...",
      ans: "Tidak terjadi hujan deras.",
      wrong: [
        "Hujan sangat deras.",
        "Lapangan akan segera kering.",
        "Semua orang memakai payung.",
      ],
      exp: "Modus tollens: jika P → Q dan Q tidak terjadi, maka P juga tidak terjadi.",
    },
    {
      q: "Semua ASN menjunjung nilai integritas. Sebagian mahasiswa adalah ASN. Kesimpulannya ...",
      ans: "Sebagian mahasiswa menjunjung nilai integritas.",
      wrong: [
        "Semua mahasiswa adalah ASN.",
        "Tidak ada mahasiswa yang berintegritas.",
        "Semua ASN adalah mahasiswa.",
      ],
      exp: "Bagian mahasiswa yang termasuk ASN otomatis ikut sifat semua ASN (berintegritas).",
    },
    {
      q: "Tidak ada pegawai yang malas mendapat promosi. Rina mendapat promosi. Kesimpulannya ...",
      ans: "Rina bukan pegawai yang malas.",
      wrong: [
        "Rina adalah pegawai yang malas.",
        "Semua pegawai rajin mendapat promosi.",
        "Rina bekerja lembur setiap hari.",
      ],
      exp: "Karena syarat promosi tidak berlaku bagi yang malas, berarti Rina tidak malas.",
    },
    {
      q: "Jika lampu merah menyala, kendaraan berhenti. Hari ini lampu merah menyala. Kesimpulan yang tepat adalah ...",
      ans: "Kendaraan berhenti.",
      wrong: [
        "Kendaraan berjalan lebih cepat.",
        "Jalan sedang diperbaiki.",
        "Tidak dapat disimpulkan.",
      ],
      exp: "Modus ponens: jika P → Q dan P terjadi, maka Q pasti terjadi.",
    },
    {
      q: "Semua mamalia menyusui. Paus adalah mamalia. Kesimpulan yang tepat adalah ...",
      ans: "Paus menyusui.",
      wrong: [
        "Paus adalah ikan bertelur.",
        "Sebagian mamalia tidak menyusui.",
        "Semua yang menyusui adalah paus.",
      ],
      exp: "Premis umum mencakup seluruh anggota kelompok mamalia, termasuk paus.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("silo"),
    topic_id: 4,
    sub_category: "TIU-Silogisme",
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 5. TIU — Figural (Visual SVG di App.jsx)
export function soalFigural() {
  const bank = [
    {
      q: "Perhatikan pola jumlah sisi bangun datar berikut. Bangun berikutnya yang paling tepat adalah ...",
      figural: { type: "sides", seq: [3, 4, 5] },
      ans: "Segi enam (6 sisi)",
      wrong: ["Segi tiga (3 sisi)", "Lingkaran", "Segi empat (4 sisi)"],
      exp: "Jumlah sisi bertambah +1 setiap langkah: 3 → 4 → 5 → 6 sisi (heksagon).",
    },
    {
      q: "Perhatikan pola rotasi arah panah searah jarum jam (90° per langkah). Arah panah berikutnya adalah ...",
      figural: { type: "arrow", seq: [0, 90, 180] },
      ans: "Panah ke kiri (270°)",
      wrong: ["Panah ke atas (0°)", "Panah ke kanan (90°)", "Panah ke bawah (180°)"],
      exp: "Panah berputar 90° searah jarum jam: Atas → Kanan → Bawah → Kiri.",
    },
    {
      q: "Perhatikan pola jumlah titik dalam kotak berikut. Kotak ke-4 berisi berapa titik?",
      figural: { type: "dots", seq: [2, 4, 6] },
      ans: "8 titik",
      wrong: ["7 titik", "9 titik", "5 titik"],
      exp: "Jumlah titik bertambah +2 setiap kotak: 2 → 4 → 6 → 8 titik.",
    },
    {
      q: "Perhatikan pola warna kotak yang bergantian. Bentuk selanjutnya adalah ...",
      figural: { type: "color", seq: ["hijau", "biru", "hijau"] },
      ans: "Kotak biru",
      wrong: ["Kotak hijau", "Kotak kuning", "Kotak merah"],
      exp: "Polanya berselang-seling: hijau, biru, hijau, lalu biru.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("fig"),
    topic_id: 1,
    sub_category: "TIU-Figural",
    question_text: item.q,
    figural: item.figural,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 6. TWK — Tes Wawasan Kebangsaan
export function soalTWK() {
  const bank = [
    {
      q: "Pancasila sebagai dasar negara Indonesia tercantum secara sah dalam Pembukaan UUD 1945 alinea ke-...",
      ans: "Alinea ke-4",
      wrong: ["Alinea ke-1", "Alinea ke-2", "Alinea ke-3"],
      exp: "Alinea ke-4 Pembukaan UUD 1945 memuat tujuan negara dan rumusan lima sila Pancasila.",
    },
    {
      q: "Semboyan 'Bhinneka Tunggal Ika' diambil dari kitab Sutasoma karya ...",
      ans: "Mpu Tantular",
      wrong: ["Mpu Prapanca", "Mpu Gandring", "Mpu Sedah"],
      exp: "Kitab Sutasoma ditulis oleh Mpu Tantular pada masa Kerajaan Majapahit.",
    },
    {
      q: "Perubahan (amandemen) UUD NRI Tahun 1945 dilakukan oleh lembaga ...",
      ans: "MPR",
      wrong: ["DPR", "Mahkamah Agung", "Presiden"],
      exp: "Sesuai Pasal 3 dan Pasal 37 UUD 1945, MPR berwenang mengubah dan menetapkan UUD.",
    },
    {
      q: "Sila ke-3 Pancasila ('Persatuan Indonesia') dilambangkan dengan gambar ...",
      ans: "Pohon beringin",
      wrong: ["Bintang", "Rantai emas", "Kepala banteng"],
      exp: "Pohon beringin melambangkan tempat berteduh yang kokoh bagi seluruh rakyat Indonesia.",
    },
    {
      q: "Sikap menolak gratifikasi atau suap saat menjalankan tugas ASN mencerminkan nilai ...",
      ans: "Integritas",
      wrong: ["Hedonisme", "Apatisme", "Oportunisme"],
      exp: "Integritas adalah keselarasan antara hati, perkataan, dan perbuatan yang jujur.",
    },
    {
      q: "Dalam bahasa Indonesia baku sesuai KBBI, penulisan yang benar adalah ...",
      ans: "Aktivitas & praktik",
      wrong: ["Aktifitas & praktek", "Aktivitas & praktek", "Aktifitas & praktik"],
      exp: "Bentuk baku menurut KBBI adalah 'aktivitas' (pakai v) dan 'praktik' (pakai i).",
    },
    {
      q: "Upaya warga negara ikut menjaga keutuhan wilayah dan nama baik bangsa merupakan wujud dari ...",
      ans: "Bela negara",
      wrong: ["Privatisasi", "Individualisme", "Sentralisasi"],
      exp: "Bela negara tidak hanya mengangkat senjata, tetapi juga berkontribusi positif sesuai profesi.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("twk"),
    topic_id: 2,
    sub_category: "TWK",
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 7. TKP — Tes Karakteristik Pribadi (Bobot 1-5 asli ala CPNS!)
export function soalTKP() {
  const bank = [
    {
      q: "Saat antrean pelayanan sedang panjang, seorang warga datang dengan nada tinggi karena buru-buru. Sikap terbaik Anda adalah ...",
      choices: [
        { text: "Menenangkan warga dengan ramah, mendengarkan keluhannya, lalu tetap melayani sesuai prosedur.", score: 5 },
        { text: "Meminta warga menunggu dengan sabar sampai gilirannya tiba.", score: 4 },
        { text: "Menyuruh petugas keamanan mengurusnya agar tidak mengganggu.", score: 2 },
        { text: "Menjawab dengan nada tinggi juga karena ia tidak sopan.", score: 1 },
      ],
      exp: "Pelayanan publik mengutamakan empati, komunikasi tenang, dan tetap adil sesuai SOP (skor 5).",
    },
    {
      q: "Instansi Anda mulai menerapkan aplikasi digital baru yang terasa rumit bagi beberapa rekan senior. Apa yang Anda lakukan?",
      choices: [
        { text: "Mempelajari aplikasi dengan cepat lalu menawarkan bantuan/tutorial singkat kepada rekan yang kesulitan.", score: 5 },
        { text: "Fokus mempelajari aplikasi untuk pekerjaan sendiri saja.", score: 3 },
        { text: "Menunggu sampai ada pelatihan resmi dari pusat.", score: 2 },
        { text: "Mengeluh dan tetap memakai cara lama secara diam-diam.", score: 1 },
      ],
      exp: "Nilai TIK & Jejaring Kerja tinggi ditunjukkan dengan adaptif dan mau membantu tim (skor 5).",
    },
    {
      q: "Anda diberi tenggat waktu tugas mendadak yang bertepatan dengan rencana santai akhir pekan. Sikap terbaik Anda adalah ...",
      choices: [
        { text: "Mengatur ulang prioritas dan menyelesaikan tugas tepat waktu dengan kualitas terbaik.", score: 5 },
        { text: "Mengerjakan seadanya agar cepat selesai.", score: 2 },
        { text: "Meminta teman menggantikan seluruh tugas tersebut.", score: 1 },
        { text: "Menunda pekerjaan hingga Senin pagi meski terlambat.", score: 3 },
      ],
      exp: "Profesionalisme ASN menuntut tanggung jawab terhadap target kerja (skor 5).",
    },
    {
      q: "Di grup kerja kantor, muncul pesan berita yang belum jelas kebenarannya tentang kebijakan pemerintah. Langkah Anda ...",
      choices: [
        { text: "Tidak langsung menyebarkan, memeriksa sumber resmi terlebih dahulu, lalu mengingatkan dengan santun.", score: 5 },
        { text: "Mengabaikan pesan tersebut dan keluar dari percakapan.", score: 3 },
        { text: "Ikut mengomentari berdasarkan dugaan pribadi.", score: 2 },
        { text: "Langsung meneruskan ke grup keluarga agar cepat tahu.", score: 1 },
      ],
      exp: "Anti-radikalisme dan literasi digital menuntut verifikasi fakta sebelum berbagi (skor 5).",
    },
    {
      q: "Anda ditempatkan di daerah baru dengan bahasa dan adat istiadat yang berbeda. Sikap Anda adalah ...",
      choices: [
        { text: "Berusaha belajar, menghormati adat setempat, dan aktif berbaur dengan masyarakat.", score: 5 },
        { text: "Tetap sopan namun hanya bergaul dengan rekan sedaerah.", score: 3 },
        { text: "Menganggap kebiasaan daerah asal sendiri paling benar.", score: 1 },
        { text: "Menghindari kegiatan sosial agar tidak salah bicara.", score: 2 },
      ],
      exp: "Kompetensi sosial budaya menghargai keberagaman dan adaptif di lingkungan baru (skor 5).",
    },
  ];
  const item = acak(bank);
  const shuffled = acakUrutan(item.choices);
  const huruf = ["A", "B", "C", "D"];
  const options = {};
  const scores = {};
  let correct_option = "A";
  shuffled.forEach((c, idx) => {
    options[huruf[idx]] = c.text;
    scores[huruf[idx]] = c.score;
    if (c.score === 5) correct_option = huruf[idx];
  });
  return {
    id: idUnik("tkp"),
    topic_id: 5,
    sub_category: "TKP",
    question_text: item.q,
    options,
    scores,
    correct_option,
    explanation: item.exp,
  };
}

// 8. SKB — Seleksi Kompetensi Bidang (Umum: Pemerintahan, ASN & SPBE)
export function soalSKB() {
  const bank = [
    {
      q: "Nilai dasar ASN yang dikenal sebagai 'BerAKHLAK' terdiri dari berapa nilai inti?",
      ans: "7 nilai inti",
      wrong: ["5 nilai inti", "6 nilai inti", "8 nilai inti"],
      exp: "BerAKHLAK: Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif (7 nilai).",
    },
    {
      q: "Program pemerintah untuk menyatukan layanan administrasi berbasis digital disebut ...",
      ans: "SPBE (Sistem Pemerintahan Berbasis Elektronik)",
      wrong: ["UMKM Digital", "BPS Terpadu", "SIUP Online"],
      exp: "SPBE bertujuan mewujudkan tata kelola pemerintahan yang bersih, efektif, dan transparan secara digital.",
    },
    {
      q: "Prinsip pelayanan publik di mana prosedur, biaya, dan waktu layanan diumumkan secara terbuka disebut ...",
      ans: "Transparansi",
      wrong: ["Sentralisasi", "Birokrasi", "Eksklusivitas"],
      exp: "Transparansi memastikan masyarakat mudah mengakses informasi layanan tanpa biaya tersembunyi.",
    },
    {
      q: "Dalam pengelolaan arsip kantor, surat yang masih sering dipakai untuk kegiatan sehari-hari disebut ...",
      ans: "Arsip aktif",
      wrong: ["Arsip inaktif", "Arsip statis", "Arsip musnah"],
      exp: "Arsip aktif adalah arsip yang frekuensi penggunaannya masih tinggi dalam pelaksanaan kerja.",
    },
    {
      q: "Undang-Undang yang menjadi payung hukum terbaru tentang Aparatur Sipil Negara (ASN) adalah ...",
      ans: "UU No. 20 Tahun 2023",
      wrong: ["UU No. 11 Tahun 2008", "UU No. 1 Tahun 1974", "UU No. 40 Tahun 2007"],
      exp: "UU No. 20 Tahun 2023 mengatur manajemen ASN, hak, kewajiban, serta digitalisasi manajemen ASN.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("skb"),
    topic_id: 2,
    sub_category: "SKB",
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 9. Sains Dasar — Fisika & Kimia (tetap ada)
export function soalFisika() {
  const m = randInt(2, 12);
  const a = randInt(2, 10);
  const benar = m * a;
  const { options, correct_option } = buatOpsiAcak(
    benar,
    [benar + m, Math.max(1, benar - a), m + a, benar + 6],
    (v) => `${v} N`
  );
  return {
    id: idUnik("fis"),
    topic_id: 3,
    sub_category: "SAINS-Fisika",
    question_text: `Benda bermassa ${m} kg didorong dengan percepatan ${a} m/s². Berapa gaya (F) yang bekerja?`,
    options,
    correct_option,
    explanation: `Hukum II Newton: F = m × a = ${m} × ${a} = ${benar} Newton.`,
  };
}

export function soalKimia() {
  const item = acak([
    { nama: "Air jeruk nipis", ph: 2, sifat: "Asam" },
    { nama: "Cuka makan", ph: 3, sifat: "Asam" },
    { nama: "Air murni", ph: 7, sifat: "Netral" },
    { nama: "Air sabun", ph: 9, sifat: "Basa" },
    { nama: "Larutan soda kue", ph: 8, sifat: "Basa" },
  ]);
  const { options, correct_option } = buatOpsiAcak(item.sifat, [
    "Asam",
    "Netral",
    "Basa",
    "Garam kuat",
  ]);
  return {
    id: idUnik("kim"),
    topic_id: 3,
    sub_category: "SAINS-Kimia",
    question_text: `Jika ${item.nama} memiliki nilai pH sekitar ${item.ph}, maka sifat larutannya adalah ...`,
    options,
    correct_option,
    explanation: `Skala pH: < 7 berarti Asam, = 7 Netral, dan > 7 Basa.`,
  };
}

// Paket latihan campuran lama (backward compatible)
export function buatRondeLokal(jumlah = 5) {
  return buatPaketUjian("campuran", jumlah);
}

// Paket lengkap: SKD | SKB | TWK | TIU | TKP | Verbal | Numerik | Figural | Silogisme | Campuran
export function buatPaketUjian(mode = "campuran", jumlah = 5) {
  const daftar = [];

  if (mode === "skd") {
    const porsiTwk = Math.max(1, Math.round(jumlah * 0.3));
    const porsiTiu = Math.max(1, Math.round(jumlah * 0.4));
    const porsiTkp = Math.max(1, jumlah - porsiTwk - porsiTiu);
    const poolTiu = [soalNumerik, soalDeret, soalVerbal, soalSilogisme, soalFigural];
    for (let i = 0; i < porsiTwk; i++) daftar.push(soalTWK());
    for (let i = 0; i < porsiTiu; i++) daftar.push(poolTiu[i % poolTiu.length]());
    for (let i = 0; i < porsiTkp; i++) daftar.push(soalTKP());
    return daftar;
  }

  const mapPool = {
    campuran: [soalNumerik, soalDeret, soalVerbal, soalSilogisme, soalFigural, soalTWK, soalTKP, soalSKB, soalFisika, soalKimia],
    twk: [soalTWK],
    tiu: [soalNumerik, soalDeret, soalVerbal, soalSilogisme, soalFigural],
    tkp: [soalTKP],
    skb: [soalSKB],
    verbal: [soalVerbal],
    numerik: [soalNumerik, soalDeret],
    figural: [soalFigural],
    silogisme: [soalSilogisme],
    sains: [soalFisika, soalKimia],
  };

  const pool = mapPool[mode] || mapPool.campuran;
  for (let i = 0; i < jumlah; i++) {
    const gen = pool[i % pool.length];
    daftar.push(gen());
  }
  return daftar;
}
