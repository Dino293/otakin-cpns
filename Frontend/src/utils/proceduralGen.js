// Generator Soal 0-Token OtakinCPNS (5 Pilihan A-E + 4 Level Kesulitan)

const HURUF = ["A", "B", "C", "D", "E"];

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

// Membuat tepat 5 pilihan (A-E) acak
function buatOpsiAcak(jawabanBenar, pengecoh, format = (v) => String(v)) {
  const unik = [...new Set([jawabanBenar, ...pengecoh])];
  while (unik.length < 5) {
    if (typeof jawabanBenar === "number") {
      const tambahan = jawabanBenar + randInt(7, 30);
      if (!unik.includes(tambahan)) unik.push(tambahan);
    } else {
      unik.push(`Pilihan lain ${unik.length + 1}`);
    }
  }
  const diacak = acakUrutan(unik.slice(0, 5));
  const options = {};
  let correct_option = "A";
  diacak.forEach((val, idx) => {
    options[HURUF[idx]] = format(val);
    if (val === jawabanBenar) correct_option = HURUF[idx];
  });
  return { options, correct_option };
}

function idUnik(prefix) {
  return `local-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function skalaLevel(difficulty = "netral") {
  if (difficulty === "mudah") return 1;
  if (difficulty === "sulit") return 3;
  if (difficulty === "sangat_sulit") return 5;
  return 2; // netral
}

// 1. TIU — Numerik (beragam pola + skala level)
export function soalNumerik(difficulty = "netral") {
  const mult = skalaLevel(difficulty);
  const tipe = randInt(1, 4);

  if (tipe === 1) {
    const a = randInt(10, 25) * mult;
    const b = randInt(3, 9);
    const c = randInt(10, 35) * mult;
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
      difficulty,
      question_text: `Berapakah hasil dari (${a} × ${b}) + ${c}?`,
      options,
      correct_option,
      explanation: `Kerjakan perkalian dulu: ${a} × ${b} = ${a * b}, lalu ditambah ${c} = ${benar}.`,
    };
  }

  if (tipe === 2) {
    const harga = acak([80000, 100000, 120000, 150000, 200000, 250000]) * (mult > 2 ? 2 : 1);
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
      difficulty,
      question_text: `Sebuah buku seharga Rp${harga.toLocaleString("id-ID")} mendapat diskon ${diskon}%. Berapa harga yang harus dibayar?`,
      options,
      correct_option,
      explanation: `Potongan harga = ${diskon}% × Rp${harga.toLocaleString("id-ID")} = Rp${((harga * diskon) / 100).toLocaleString("id-ID")}. Harga bayar = Rp${benar.toLocaleString("id-ID")}.`,
    };
  }

  if (tipe === 3) {
    const kecepatan = acak([40, 50, 60, 80]);
    const jam = acak([2, 3, 4, 5]);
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
      difficulty,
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
    difficulty,
    question_text: `Sebuah pekerjaan selesai oleh ${pekerja1} orang dalam ${hari1} hari. Jika dikerjakan oleh ${pekerja2} orang, berapa hari pekerjaan itu selesai?`,
    options,
    correct_option,
    explanation: `Perbandingan berbalik nilai: (${pekerja1} × ${hari1}) ÷ ${pekerja2} = ${totalKerja} ÷ ${pekerja2} = ${benar} hari.`,
  };
}

// 2. TIU — Deret Angka
export function soalDeret(difficulty = "netral") {
  const tipe = difficulty === "mudah" ? 1 : randInt(1, 3);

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
      difficulty,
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
      difficulty,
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
    difficulty,
    question_text: `Tentukan angka selanjutnya dari deret: ${seq.join(", ")}, ...`,
    options,
    correct_option,
    explanation: `Selisihnya naik bertahap: +2, +3, +4, +5, sehingga berikutnya +6 → ${seq[4]} + 6 = ${benar}.`,
  };
}

// 3. TIU — Verbal (Analogi, Sinonim, Antonim — 5 Pilihan A-E)
export function soalVerbal(difficulty = "netral") {
  const bank = [
    {
      q: "GURU : SEKOLAH = DOKTER : ...",
      ans: "Rumah sakit",
      wrong: ["Pasien", "Stetoskop", "Obat", "Resep"],
      exp: "Hubungannya adalah profesi dan tempat kerjanya.",
    },
    {
      q: "Sinonim kata 'AKURAT' menurut KBBI adalah ...",
      ans: "Saksama / tepat",
      wrong: ["Terburu-buru", "Perkiraan", "Sederhana", "Berlebihan"],
      exp: "Akurat berarti teliti, saksama, cermat, dan tepat benar.",
    },
    {
      q: "Antonim kata 'STAGNAN' adalah ...",
      ans: "Dinamis / berkembang",
      wrong: ["Mandek", "Statis", "Lambat", "Tertahan"],
      exp: "Stagnan berarti terhenti atau tidak berubah, lawannya adalah dinamis/berkembang.",
    },
    {
      q: "Sinonim kata 'KOLABORASI' adalah ...",
      ans: "Kerja sama",
      wrong: ["Persaingan", "Pemisahan", "Perdebatan", "Pertentangan"],
      exp: "Kolaborasi berarti perbuatan bekerja sama untuk membuat sesuatu.",
    },
    {
      q: "API : PANAS = ES : ...",
      ans: "Dingin",
      wrong: ["Air", "Beku", "Putih", "Mencair"],
      exp: "Hubungannya adalah benda dan sifat utamanya.",
    },
    {
      q: "Antonim kata 'OPTIMAL' adalah ...",
      ans: "Kurang maksimal",
      wrong: ["Terbaik", "Maksimal", "Efektif", "Sempurna"],
      exp: "Optimal berarti terbaik/tertinggi, lawannya adalah kurang maksimal.",
    },
    {
      q: "PENULIS : BUKU = KOMPONIS : ...",
      ans: "Lagu",
      wrong: ["Piano", "Panggung", "Penyanyi", "Studio"],
      exp: "Hubungannya adalah pencipta dan hasil karyanya.",
    },
    {
      q: "Sinonim kata 'AKSELERASI' adalah ...",
      ans: "Percepatan",
      wrong: ["Perlambatan", "Perubahan", "Pengurangan", "Penyeimbangan"],
      exp: "Akselerasi berarti proses mempercepat atau percepatan.",
    },
    {
      q: "Antonim kata 'EPILOG' adalah ...",
      ans: "Prolog",
      wrong: ["Dialog", "Monolog", "Katalog", "Analog"],
      exp: "Epilog adalah bagian penutup, lawannya adalah Prolog (pembuka).",
    },
    {
      q: "Sinonim kata 'KONKRET' adalah ...",
      ans: "Nyata",
      wrong: ["Abstrak", "Khayalan", "Samar", "Ragu"],
      exp: "Konkret berarti benar-benar ada (berwujud, nyata).",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("verbal"),
    topic_id: 4,
    sub_category: "TIU-Verbal",
    difficulty,
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 4. TIU — Silogisme (Penalaran Logis — 5 Pilihan A-E)
export function soalSilogisme(difficulty = "netral") {
  const bank = [
    {
      q: "Semua peserta SKD wajib membawa kartu ujian. Budi adalah peserta SKD. Kesimpulan yang tepat adalah ...",
      ans: "Budi wajib membawa kartu ujian.",
      wrong: [
        "Budi tidak perlu membawa kartu ujian.",
        "Sebagian peserta SKD bukan Budi.",
        "Budi hanya membawa KTP.",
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
        "Hujan turun rintik-rintik.",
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
        "Sebagian ASN tidak berintegritas.",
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
        "Rina adalah atasan di kantor.",
      ],
      exp: "Karena syarat promosi tidak berlaku bagi yang malas, berarti Rina tidak malas.",
    },
    {
      q: "Jika lampu merah menyala, kendaraan berhenti. Hari ini lampu merah menyala. Kesimpulan yang tepat adalah ...",
      ans: "Kendaraan berhenti.",
      wrong: [
        "Kendaraan berjalan lebih cepat.",
        "Jalan sedang diperbaiki.",
        "Lampu hijau juga menyala.",
        "Tidak dapat disimpulkan.",
      ],
      exp: "Modus ponens: jika P → Q dan P terjadi, maka Q pasti terjadi.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("silo"),
    topic_id: 4,
    sub_category: "TIU-Silogisme",
    difficulty,
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 5. TIU — Figural (Visual SVG di App.jsx — 5 Pilihan A-E)
export function soalFigural(difficulty = "netral") {
  const bank = [
    {
      q: "Perhatikan pola jumlah sisi bangun datar berikut. Bangun berikutnya yang paling tepat adalah ...",
      figural: { type: "sides", seq: [3, 4, 5] },
      ans: "Segi enam (6 sisi)",
      wrong: ["Segi tiga (3 sisi)", "Lingkaran", "Segi empat (4 sisi)", "Segi delapan (8 sisi)"],
      exp: "Jumlah sisi bertambah +1 setiap langkah: 3 → 4 → 5 → 6 sisi (heksagon).",
    },
    {
      q: "Perhatikan pola rotasi arah panah searah jarum jam (90° per langkah). Arah panah berikutnya adalah ...",
      figural: { type: "arrow", seq: [0, 90, 180] },
      ans: "Panah ke kiri (270°)",
      wrong: ["Panah ke atas (0°)", "Panah ke kanan (90°)", "Panah ke bawah (180°)", "Panah serong (45°)"],
      exp: "Panah berputar 90° searah jarum jam: Atas → Kanan → Bawah → Kiri.",
    },
    {
      q: "Perhatikan pola jumlah titik dalam kotak berikut. Kotak ke-4 berisi berapa titik?",
      figural: { type: "dots", seq: [2, 4, 6] },
      ans: "8 titik",
      wrong: ["7 titik", "9 titik", "5 titik", "10 titik"],
      exp: "Jumlah titik bertambah +2 setiap kotak: 2 → 4 → 6 → 8 titik.",
    },
    {
      q: "Perhatikan pola warna kotak yang bergantian. Bentuk selanjutnya adalah ...",
      figural: { type: "color", seq: ["hijau", "biru", "hijau"] },
      ans: "Kotak biru",
      wrong: ["Kotak hijau", "Kotak kuning", "Kotak merah", "Kotak hitam"],
      exp: "Polanya berselang-seling: hijau, biru, hijau, lalu biru.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("fig"),
    topic_id: 1,
    sub_category: "TIU-Figural",
    difficulty,
    question_text: item.q,
    figural: item.figural,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 6. TWK — Tes Wawasan Kebangsaan (5 Pilihan A-E)
export function soalTWK(difficulty = "netral") {
  const bank = [
    {
      q: "Pancasila sebagai dasar negara Indonesia tercantum secara sah dalam Pembukaan UUD 1945 alinea ke-...",
      ans: "Alinea ke-4",
      wrong: ["Alinea ke-1", "Alinea ke-2", "Alinea ke-3", "Batang Tubuh"],
      exp: "Alinea ke-4 Pembukaan UUD 1945 memuat tujuan negara dan rumusan lima sila Pancasila.",
    },
    {
      q: "Semboyan 'Bhinneka Tunggal Ika' diambil dari kitab Sutasoma karya ...",
      ans: "Mpu Tantular",
      wrong: ["Mpu Prapanca", "Mpu Gandring", "Mpu Sedah", "Mpu Panuluh"],
      exp: "Kitab Sutasoma ditulis oleh Mpu Tantular pada masa Kerajaan Majapahit.",
    },
    {
      q: "Perubahan (amandemen) UUD NRI Tahun 1945 dilakukan oleh lembaga ...",
      ans: "MPR",
      wrong: ["DPR", "Mahkamah Agung", "Presiden", "Mahkamah Konstitusi"],
      exp: "Sesuai Pasal 3 dan Pasal 37 UUD 1945, MPR berwenang mengubah dan menetapkan UUD.",
    },
    {
      q: "Sila ke-3 Pancasila ('Persatuan Indonesia') dilambangkan dengan gambar ...",
      ans: "Pohon beringin",
      wrong: ["Bintang", "Rantai emas", "Kepala banteng", "Padi dan kapas"],
      exp: "Pohon beringin melambangkan tempat berteduh yang kokoh bagi seluruh rakyat Indonesia.",
    },
    {
      q: "Pasal dalam UUD 1945 yang mengatur tentang kebebasan memeluk agama adalah ...",
      ans: "Pasal 29 Ayat 2",
      wrong: ["Pasal 27 Ayat 1", "Pasal 31 Ayat 1", "Pasal 33 Ayat 3", "Pasal 34 Ayat 1"],
      exp: "Pasal 29 Ayat 2 UUD 1945 menjamin kemerdekaan tiap-tiap penduduk untuk memeluk agamanya masing-masing.",
    },
    {
      q: "Sikap menolak gratifikasi atau suap saat menjalankan tugas ASN mencerminkan nilai ...",
      ans: "Integritas",
      wrong: ["Hedonisme", "Apatisme", "Oportunisme", "Individualisme"],
      exp: "Integritas adalah keselarasan antara hati, perkataan, dan perbuatan yang jujur.",
    },
    {
      q: "Dalam bahasa Indonesia baku sesuai KBBI, penulisan yang benar adalah ...",
      ans: "Aktivitas & praktik",
      wrong: ["Aktifitas & praktek", "Aktivitas & praktek", "Aktifitas & praktik", "Aktipitas & praktik"],
      exp: "Bentuk baku menurut KBBI adalah 'aktivitas' (pakai v) dan 'praktik' (pakai i).",
    },
    {
      q: "Bentuk negara Indonesia menurut Pasal 1 Ayat 1 UUD 1945 adalah ...",
      ans: "Negara Kesatuan yang berbentuk Republik",
      wrong: [
        "Negara Serikat berbentuk Republik",
        "Negara Federal berbentuk Parlementer",
        "Negara Kesatuan berbentuk Monarki",
        "Negara Konstitusional berbentuk Federasi",
      ],
      exp: "Pasal 1 Ayat 1 UUD 1945 berbunyi: Negara Indonesia ialah Negara Kesatuan, yang berbentuk Republik.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("twk"),
    topic_id: 2,
    sub_category: "TWK",
    difficulty,
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 7. TKP — Tes Karakteristik Pribadi (5 Pilihan A-E, Bobot 1-5 Asli CPNS)
export function soalTKP(difficulty = "netral") {
  const bank = [
    {
      q: "Saat antrean pelayanan sedang panjang, seorang warga datang dengan nada tinggi karena buru-buru. Sikap terbaik Anda adalah ...",
      choices: [
        { text: "Menenangkan warga dengan ramah, mendengarkan keluhannya, lalu tetap melayani sesuai prosedur.", score: 5 },
        { text: "Meminta warga menunggu dengan sabar sampai gilirannya tiba.", score: 4 },
        { text: "Menjelaskan alur antrean secara singkat lalu melanjutkan pekerjaan.", score: 3 },
        { text: "Menyuruh petugas keamanan mengurusnya agar tidak mengganggu.", score: 2 },
        { text: "Menjawab dengan nada tinggi juga karena ia tidak sopan.", score: 1 },
      ],
      exp: "Pelayanan publik mengutamakan empati, komunikasi tenang, dan tetap adil sesuai SOP (skor 5).",
    },
    {
      q: "Instansi Anda mulai menerapkan aplikasi digital baru yang terasa rumit bagi beberapa rekan senior. Apa yang Anda lakukan?",
      choices: [
        { text: "Mempelajari aplikasi dengan cepat lalu menawarkan bantuan/tutorial singkat kepada rekan yang kesulitan.", score: 5 },
        { text: "Membuat panduan singkat bergambar agar mudah dipelajari oleh rekan senior.", score: 4 },
        { text: "Fokus mempelajari aplikasi untuk pekerjaan sendiri dan membantu jika diminta.", score: 3 },
        { text: "Menunggu sampai ada pelatihan resmi dari pusat.", score: 2 },
        { text: "Mengeluh dan tetap memakai cara lama secara diam-diam.", score: 1 },
      ],
      exp: "Nilai TIK & Jejaring Kerja tinggi ditunjukkan dengan adaptif dan mau membantu tim (skor 5).",
    },
    {
      q: "Anda diberi tenggat waktu tugas mendadak yang bertepatan dengan rencana santai akhir pekan. Sikap terbaik Anda adalah ...",
      choices: [
        { text: "Mengatur ulang prioritas dan menyelesaikan tugas tepat waktu dengan kualitas terbaik.", score: 5 },
        { text: "Menanyakan skala prioritas kepada atasan agar tugas selesai tepat waktu.", score: 4 },
        { text: "Mengerjakan sebagian di akhir pekan dan melanjutkannya Senin pagi.", score: 3 },
        { text: "Mengerjakan seadanya agar cepat selesai.", score: 2 },
        { text: "Meminta teman menggantikan seluruh tugas tersebut.", score: 1 },
      ],
      exp: "Profesionalisme ASN menuntut tanggung jawab terhadap target kerja (skor 5).",
    },
    {
      q: "Di grup kerja kantor, muncul pesan berita yang belum jelas kebenarannya tentang kebijakan pemerintah. Langkah Anda ...",
      choices: [
        { text: "Tidak langsung menyebarkan, memeriksa sumber resmi terlebih dahulu, lalu mengingatkan dengan santun.", score: 5 },
        { text: "Melaporkan ke admin grup agar pesan tersebut segera diluruskan.", score: 4 },
        { text: "Mengabaikan pesan tersebut dan tidak ikut berkomentar.", score: 3 },
        { text: "Ikut mengomentari berdasarkan dugaan pribadi.", score: 2 },
        { text: "Langsung meneruskan ke grup keluarga agar cepat tahu.", score: 1 },
      ],
      exp: "Anti-radikalisme dan literasi digital menuntut verifikasi fakta sebelum berbagi (skor 5).",
    },
    {
      q: "Anda ditempatkan di daerah baru dengan bahasa dan adat istiadat yang berbeda. Sikap Anda adalah ...",
      choices: [
        { text: "Berusaha belajar, menghormati adat setempat, dan aktif berbaur dengan masyarakat.", score: 5 },
        { text: "Menghormati adat setempat dan mengikuti kegiatan warga saat diundang.", score: 4 },
        { text: "Tetap sopan namun lebih sering bergaul dengan rekan sedaerah.", score: 3 },
        { text: "Menghindari kegiatan sosial agar tidak salah bicara.", score: 2 },
        { text: "Menganggap kebiasaan daerah asal sendiri paling benar.", score: 1 },
      ],
      exp: "Kompetensi sosial budaya menghargai keberagaman dan adaptif di lingkungan baru (skor 5).",
    },
  ];
  const item = acak(bank);
  const shuffled = acakUrutan(item.choices);
  const options = {};
  const scores = {};
  let correct_option = "A";
  shuffled.forEach((c, idx) => {
    options[HURUF[idx]] = c.text;
    scores[HURUF[idx]] = c.score;
    if (c.score === 5) correct_option = HURUF[idx];
  });
  return {
    id: idUnik("tkp"),
    topic_id: 5,
    sub_category: "TKP",
    difficulty,
    question_text: item.q,
    options,
    scores,
    correct_option,
    explanation: item.exp,
  };
}

// 8. SKB — Seleksi Kompetensi Bidang (Umum: Pemerintahan, ASN & SPBE — 5 Pilihan A-E)
export function soalSKB(difficulty = "netral") {
  const bank = [
    {
      q: "Nilai dasar ASN yang dikenal sebagai 'BerAKHLAK' terdiri dari berapa nilai inti?",
      ans: "7 nilai inti",
      wrong: ["5 nilai inti", "6 nilai inti", "8 nilai inti", "9 nilai inti"],
      exp: "BerAKHLAK: Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif (7 nilai).",
    },
    {
      q: "Program pemerintah untuk menyatukan layanan administrasi berbasis digital disebut ...",
      ans: "SPBE (Sistem Pemerintahan Berbasis Elektronik)",
      wrong: ["UMKM Digital", "BPS Terpadu", "SIUP Online", "OSS Mandiri"],
      exp: "SPBE bertujuan mewujudkan tata kelola pemerintahan yang bersih, efektif, dan transparan secara digital.",
    },
    {
      q: "Prinsip pelayanan publik di mana prosedur, biaya, dan waktu layanan diumumkan secara terbuka disebut ...",
      ans: "Transparansi",
      wrong: ["Sentralisasi", "Birokrasi", "Eksklusivitas", "Privatisasi"],
      exp: "Transparansi memastikan masyarakat mudah mengakses informasi layanan tanpa biaya tersembunyi.",
    },
    {
      q: "Dalam pengelolaan arsip kantor, surat yang masih sering dipakai untuk kegiatan sehari-hari disebut ...",
      ans: "Arsip aktif",
      wrong: ["Arsip inaktif", "Arsip statis", "Arsip musnah", "Arsip vital"],
      exp: "Arsip aktif adalah arsip yang frekuensi penggunaannya masih tinggi dalam pelaksanaan kerja.",
    },
    {
      q: "Undang-Undang yang menjadi payung hukum terbaru tentang Aparatur Sipil Negara (ASN) adalah ...",
      ans: "UU No. 20 Tahun 2023",
      wrong: ["UU No. 5 Tahun 2014", "UU No. 11 Tahun 2008", "UU No. 1 Tahun 1974", "UU No. 40 Tahun 2007"],
      exp: "UU No. 20 Tahun 2023 mengatur manajemen ASN, hak, kewajiban, serta digitalisasi manajemen ASN.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("skb"),
    topic_id: 2,
    sub_category: "SKB",
    difficulty,
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// 9. Sains Dasar — Fisika & Kimia (5 Pilihan A-E)
export function soalFisika(difficulty = "netral") {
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
    difficulty,
    question_text: `Benda bermassa ${m} kg didorong dengan percepatan ${a} m/s². Berapa gaya (F) yang bekerja?`,
    options,
    correct_option,
    explanation: `Hukum II Newton: F = m × a = ${m} × ${a} = ${benar} Newton.`,
  };
}

export function soalKimia(difficulty = "netral") {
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
    "Gas mulia",
  ]);
  return {
    id: idUnik("kim"),
    topic_id: 3,
    sub_category: "SAINS-Kimia",
    difficulty,
    question_text: `Jika ${item.nama} memiliki nilai pH sekitar ${item.ph}, maka sifat larutannya adalah ...`,
    options,
    correct_option,
    explanation: `Skala pH: kurang dari 7 berarti Asam, sama dengan 7 Netral, dan lebih dari 7 Basa.`,
  };
}

// Paket latihan campuran lama (tetap kompatibel dengan App.jsx)
export function buatRondeLokal(jumlah = 15, difficulty = "netral") {
  return buatPaketUjian("campuran", jumlah, difficulty);
}

// Paket lengkap: SKD | SKB | TWK | TIU | TKP | Verbal | Numerik | Figural | Silogisme | Campuran
export function buatPaketUjian(mode = "campuran", jumlah = 15, difficulty = "netral") {
  const daftar = [];

  if (mode === "skd") {
    const porsiTwk = jumlah === 110 ? 30 : Math.max(1, Math.round(jumlah * 0.3));
    const porsiTiu = jumlah === 110 ? 35 : Math.max(1, Math.round(jumlah * 0.35));
    const porsiTkp = Math.max(1, jumlah - porsiTwk - porsiTiu);
    const poolTiu = [soalNumerik, soalDeret, soalVerbal, soalSilogisme, soalFigural];
    for (let i = 0; i < porsiTwk; i++) daftar.push(soalTWK(difficulty));
    for (let i = 0; i < porsiTiu; i++) daftar.push(poolTiu[i % poolTiu.length](difficulty));
    for (let i = 0; i < porsiTkp; i++) daftar.push(soalTKP(difficulty));
    return daftar;
  }

  const mapPool = {
    campuran: [
      soalNumerik,
      soalDeret,
      soalVerbal,
      soalSilogisme,
      soalFigural,
      soalTWK,
      soalTKP,
      soalSKB,
      soalFisika,
      soalKimia,
    ],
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
    daftar.push(gen(difficulty));
  }
  return daftar;
}

// Helper baru untuk ExamDashboard.jsx
export function generateFullSKD(difficulty = "netral") {
  return buatPaketUjian("skd", 110, difficulty);
}

export function generateDailyAI(count = 12, difficulty = "netral") {
  return buatPaketUjian("campuran", count, difficulty);
}
