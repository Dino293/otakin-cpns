// Generator Soal 0-Token OtakinCPNS v3.3 (5 Pilihan A-E + 4 Level Kesulitan + Anti-Duplikat)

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

// Membuat tepat 5 pilihan (A-E) acak tanpa duplikat
function buatOpsiAcak(jawabanBenar, pengecoh, format = (v) => String(v)) {
  const unik = [...new Set([jawabanBenar, ...pengecoh])];
  while (unik.length < 5) {
    if (typeof jawabanBenar === "number") {
      const tambahan = jawabanBenar + randInt(5, 28);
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

// 1. TIU — Numerik (8 pola prosedural dinamis + skala level)
export function soalNumerik(difficulty = "netral") {
  const mult = skalaLevel(difficulty);
  const tipe = randInt(1, 8);

  if (tipe === 1) {
    const a = randInt(11, 26) * mult;
    const b = randInt(3, 9);
    const c = randInt(12, 40) * mult;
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
    const harga = acak([80000, 100000, 120000, 150000, 200000, 250000, 300000]) * (mult > 2 ? 2 : 1);
    const diskon = acak([10, 15, 20, 25, 30]);
    const benar = harga - (harga * diskon) / 100;
    const { options, correct_option } = buatOpsiAcak(
      benar,
      [benar + 10000, benar - 10000, (harga * diskon) / 100, harga - 15000],
      (v) => `Rp${v.toLocaleString("id-ID")}`
    );
    return {
      id: idUnik("num"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      difficulty,
      question_text: `Sebuah buku panduan CAT seharga Rp${harga.toLocaleString("id-ID")} mendapat diskon ${diskon}%. Berapa harga yang harus dibayar?`,
      options,
      correct_option,
      explanation: `Potongan harga = ${diskon}% × Rp${harga.toLocaleString("id-ID")} = Rp${((harga * diskon) / 100).toLocaleString("id-ID")}. Harga bayar = Rp${benar.toLocaleString("id-ID")}.`,
    };
  }

  if (tipe === 3) {
    const kecepatan = acak([40, 50, 60, 70, 80]);
    const jam = acak([2, 3, 4, 5]);
    const benar = kecepatan * jam;
    const { options, correct_option } = buatOpsiAcak(
      benar,
      [benar + 20, benar - 20, kecepatan + jam * 10, benar + 40],
      (v) => `${v} km`
    );
    return {
      id: idUnik("num"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      difficulty,
      question_text: `Sebuah kendaraan dinas melaju dengan kecepatan tetap ${kecepatan} km/jam selama ${jam} jam. Berapa jarak yang ditempuh?`,
      options,
      correct_option,
      explanation: `Jarak = Kecepatan × Waktu = ${kecepatan} × ${jam} = ${benar} km.`,
    };
  }

  if (tipe === 4) {
    const pekerja1 = acak([4, 5, 6, 8]);
    const hari1 = acak([6, 8, 10, 12, 15]);
    const totalKerja = pekerja1 * hari1;
    const faktor = [2, 3, 4, 5, 6, 8, 10, 12, 15].filter(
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
      question_text: `Suatu proyek selesai dikerjakan ${pekerja1} orang dalam ${hari1} hari. Jika dikerjakan oleh ${pekerja2} orang, berapa hari proyek itu selesai?`,
      options,
      correct_option,
      explanation: `Perbandingan berbalik nilai: (${pekerja1} × ${hari1}) ÷ ${pekerja2} = ${totalKerja} ÷ ${pekerja2} = ${benar} hari.`,
    };
  }

  if (tipe === 5) {
    // Rata-rata nilai tambahan
    const n = acak([4, 5, 6]);
    const avgAwal = acak([70, 75, 80, 82]);
    const avgBaru = avgAwal + acak([2, 3, 4]);
    const benar = avgBaru * (n + 1) - avgAwal * n;
    const { options, correct_option } = buatOpsiAcak(benar, [
      benar - 4,
      benar + 4,
      benar - 2,
      avgBaru + n,
    ]);
    return {
      id: idUnik("num"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      difficulty,
      question_text: `Rata-rata nilai ${n} kali tryout seorang peserta adalah ${avgAwal}. Agar rata-ratanya naik menjadi ${avgBaru} pada tryout ke-${n + 1}, berapa nilai yang harus diperoleh?`,
      options,
      correct_option,
      explanation: `Total baru = ${n + 1} × ${avgBaru} = ${avgBaru * (n + 1)}. Total lama = ${n} × ${avgAwal} = ${avgAwal * n}. Nilai dibutuhkan = ${avgBaru * (n + 1)} − ${avgAwal * n} = ${benar}.`,
    };
  }

  if (tipe === 6) {
    // Persentase keuntungan
    const beli = acak([40000, 50000, 80000, 100000, 120000]);
    const persen = acak([10, 15, 20, 25, 30]);
    const benar = beli + (beli * persen) / 100;
    const { options, correct_option } = buatOpsiAcak(
      benar,
      [benar + 5000, benar - 5000, beli - (beli * persen) / 100, benar + 10000],
      (v) => `Rp${v.toLocaleString("id-ID")}`
    );
    return {
      id: idUnik("num"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      difficulty,
      question_text: `Seorang pedagang membeli barang seharga Rp${beli.toLocaleString("id-ID")} dan ingin memperoleh keuntungan ${persen}%. Berapa harga jualnya?`,
      options,
      correct_option,
      explanation: `Untung = ${persen}% × Rp${beli.toLocaleString("id-ID")} = Rp${((beli * persen) / 100).toLocaleString("id-ID")}. Harga jual = Rp${benar.toLocaleString("id-ID")}.`,
    };
  }

  if (tipe === 7) {
    // Perbandingan rasio jumlah
    const r1 = acak([2, 3, 4]);
    const r2 = acak([3, 5, 7].filter((x) => x !== r1));
    const satuan = randInt(4, 9) * (mult > 2 ? 2 : 1);
    const total = (r1 + r2) * satuan;
    const benar = r2 * satuan;
    const { options, correct_option } = buatOpsiAcak(benar, [
      r1 * satuan,
      benar + satuan,
      Math.max(1, benar - satuan),
      benar + 2,
    ]);
    return {
      id: idUnik("num"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      difficulty,
      question_text: `Perbandingan jumlah peserta pria dan wanita dalam ruangan ujian adalah ${r1} : ${r2}. Jika total peserta ada ${total} orang, berapa jumlah peserta wanita?`,
      options,
      correct_option,
      explanation: `Jumlah rasio = ${r1} + ${r2} = ${r1 + r2}. Peserta wanita = (${r2}/${r1 + r2}) × ${total} = ${benar} orang.`,
    };
  }

  // Tipe 8: Jarak berpapasan
  const v1 = acak([40, 50, 60]);
  const v2 = acak([40, 50, 60]);
  const jam = acak([2, 3, 4]);
  const jarak = (v1 + v2) * jam;
  const { options, correct_option } = buatOpsiAcak(
    jam,
    [jam + 1, Math.max(1, jam - 1), jam + 2, jam + 3],
    (v) => `${v} jam`
  );
  return {
    id: idUnik("num"),
    topic_id: 1,
    sub_category: "TIU-Numerik",
    difficulty,
    question_text: `Dua mobil berangkat bersamaan dari dua kota yang berjarak ${jarak} km dan saling mendekat dengan kecepatan ${v1} km/jam dan ${v2} km/jam. Setelah berapa jam keduanya berpapasan?`,
    options,
    correct_option,
    explanation: `Waktu berpapasan = Jarak ÷ (v1 + v2) = ${jarak} ÷ (${v1} + ${v2}) = ${jarak} ÷ ${v1 + v2} = ${jam} jam.`,
  };
}

// 2. TIU — Deret Angka (6 pola dinamis)
export function soalDeret(difficulty = "netral") {
  const maxTipe = difficulty === "mudah" ? 3 : 6;
  const tipe = randInt(1, maxTipe);

  if (tipe === 1) {
    const start = randInt(2, 18);
    const step = randInt(3, 11);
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

  if (tipe === 3) {
    const a = randInt(1, 8);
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

  if (tipe === 4) {
    // Fibonacci variasi
    const a = randInt(1, 5);
    const b = randInt(2, 6);
    const c = a + b;
    const d = b + c;
    const e = c + d;
    const benar = d + e;
    const { options, correct_option } = buatOpsiAcak(benar, [
      benar + 2,
      benar - 2,
      e + c,
      benar + 4,
    ]);
    return {
      id: idUnik("deret"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      difficulty,
      question_text: `Lanjutkan pola deret berikut: ${a}, ${b}, ${c}, ${d}, ${e}, ...`,
      options,
      correct_option,
      explanation: `Pola Fibonacci (jumlah dua angka sebelumnya): ${d} + ${e} = ${benar}.`,
    };
  }

  if (tipe === 5) {
    // 2 larik selang-seling
    const a1 = randInt(4, 12);
    const b1 = randInt(20, 35);
    const stepA = randInt(3, 6);
    const stepB = randInt(2, 5);
    const seq = [a1, b1, a1 + stepA, b1 - stepB, a1 + stepA * 2, b1 - stepB * 2];
    const benar = a1 + stepA * 3;
    const { options, correct_option } = buatOpsiAcak(benar, [
      benar + stepA,
      b1 - stepB * 3,
      benar - 2,
      benar + 3,
    ]);
    return {
      id: idUnik("deret"),
      topic_id: 1,
      sub_category: "TIU-Numerik",
      difficulty,
      question_text: `Tentukan angka berikutnya pada deret dua larik ini: ${seq.join(", ")}, ...`,
      options,
      correct_option,
      explanation: `Larik ganjil (posisi 1, 3, 5, 7) selalu bertambah +${stepA}: ${seq[4]} + ${stepA} = ${benar}.`,
    };
  }

  // Tipe 6: Pola kuadrat + konstanta
  const offset = randInt(1, 5);
  const startN = randInt(2, 4);
  const seq = [0, 1, 2, 3].map((i) => (startN + i) ** 2 + offset);
  const benar = (startN + 4) ** 2 + offset;
  const { options, correct_option } = buatOpsiAcak(benar, [
    benar - 2,
    benar + 2,
    (startN + 4) ** 2,
    benar + 5,
  ]);
  return {
    id: idUnik("deret"),
    topic_id: 1,
    sub_category: "TIU-Numerik",
    difficulty,
    question_text: `Tentukan angka selanjutnya dari deret berikut: ${seq.join(", ")}, ...`,
    options,
    correct_option,
    explanation: `Polanya adalah n² + ${offset} mulai dari n = ${startN}. Maka berikutnya (${startN + 4})² + ${offset} = ${benar}.`,
  };
}

// 3. TIU — Verbal (22 soal: Analogi, Sinonim, Antonim)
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
    {
      q: "NELAYAN : JALA = PENJAHIT : ...",
      ans: "Jarum",
      wrong: ["Baju", "Kain", "Pasar", "Pelanggan"],
      exp: "Hubungannya adalah profesi dan alat kerja utamanya.",
    },
    {
      q: "HAUS : MINUM = LELAH : ...",
      ans: "Istirahat",
      wrong: ["Bekerja", "Lari", "Makan", "Olahraga"],
      exp: "Hubungannya adalah kondisi dan cara mengatasinya.",
    },
    {
      q: "Sinonim kata 'EVOKASI' adalah ...",
      ans: "Penggugah rasa",
      wrong: ["Penilaian", "Pengungsian", "Perubahan", "Penolakan"],
      exp: "Evokasi berarti daya penggugah rasa (berbeda dengan evakuasi yang berarti pengungsian).",
    },
    {
      q: "Antonim kata 'NOMADEN' adalah ...",
      ans: "Menetap",
      wrong: ["Berpindah", "Mengembara", "Bebas", "Terasing"],
      exp: "Nomaden berarti hidup berpindah-pindah, lawannya adalah menetap.",
    },
    {
      q: "Sinonim kata 'KREDIBEL' adalah ...",
      ans: "Dapat dipercaya",
      wrong: ["Berutang", "Berani", "Terkenal", "Cepat tanggap"],
      exp: "Kredibel berarti dapat dipercaya atau andal.",
    },
    {
      q: "Antonim kata 'SKEPTIS' adalah ...",
      ans: "Yakin",
      wrong: ["Ragu-ragu", "Curiga", "Kritis", "Hati-hati"],
      exp: "Skeptis berarti kurang percaya atau ragu-ragu, lawannya adalah yakin.",
    },
    {
      q: "HUJAN : BANJIR = KEMARAU : ...",
      ans: "Kekeringan",
      wrong: ["Panas", "Matahari", "Debu", "Angin"],
      exp: "Hubungannya adalah sebab-akibat kondisi cuaca ekstrem.",
    },
    {
      q: "KERTAS : BUKU = BATU BATA : ...",
      ans: "Dinding",
      wrong: ["Semen", "Tukang", "Pasir", "Tanah liat"],
      exp: "Hubungannya adalah komponen penyusun dan benda yang terbentuk.",
    },
    {
      q: "Sinonim kata 'ANOMALI' adalah ...",
      ans: "Penyimpangan",
      wrong: ["Keteraturan", "Kebiasaan", "Persamaan", "Kelebihan"],
      exp: "Anomali berarti penyimpangan atau kelainan dari keadaan normal.",
    },
    {
      q: "Antonim kata 'ELASTIS' adalah ...",
      ans: "Kaku",
      wrong: ["Lentur", "Fleksibel", "Lunak", "Cair"],
      exp: "Elastis berarti mudah kembali ke bentuk asal/lentur, lawannya adalah kaku.",
    },
    {
      q: "HAKIM : PENGADILAN = NAHKODA : ...",
      ans: "Kapal",
      wrong: ["Pelabuhan", "Laut", "Kompas", "Penumpang"],
      exp: "Hubungannya adalah pemimpin/profesi dan tempat tugas utamanya.",
    },
    {
      q: "Sinonim kata 'PREVENTIF' adalah ...",
      ans: "Bersifat mencegah",
      wrong: ["Bersifat mengobati", "Bersifat memaksa", "Bersifat menunda", "Bersifat menilai"],
      exp: "Preventif berarti tindakan pencegahan sebelum masalah terjadi.",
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

// 4. TIU — Silogisme & Penalaran Analitis (15 soal)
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
    {
      q: "Jika anggaran disetujui, maka gedung baru dibangun. Jika gedung baru dibangun, maka pelayanan lebih cepat. Kesimpulan yang sah adalah ...",
      ans: "Jika anggaran disetujui, maka pelayanan lebih cepat.",
      wrong: [
        "Pelayanan cepat tanpa anggaran.",
        "Gedung baru pasti sudah selesai.",
        "Jika pelayanan cepat, anggaran pasti disetujui.",
        "Anggaran tidak pernah ditolak.",
      ],
      exp: "Silogisme hipotetis: P → Q dan Q → R menghasilkan P → R.",
    },
    {
      q: "Semua arsip penting disimpan di brankas. Sebagian surat dinas adalah arsip penting. Kesimpulannya ...",
      ans: "Sebagian surat dinas disimpan di brankas.",
      wrong: [
        "Semua surat dinas disimpan di brankas.",
        "Tidak ada surat dinas di brankas.",
        "Semua isi brankas adalah surat dinas.",
        "Sebagian brankas tidak berisi arsip.",
      ],
      exp: "Irisan antara surat dinas dan arsip penting pasti disimpan di brankas.",
    },
    {
      q: "Nilai Andi lebih tinggi dari Bima. Nilai Citra lebih rendah dari Bima, tetapi lebih tinggi dari Dodi. Siapa yang nilainya paling tinggi?",
      ans: "Andi",
      wrong: ["Bima", "Citra", "Dodi", "Andi dan Bima sama"],
      exp: "Urutan dari tertinggi ke terendah: Andi > Bima > Citra > Dodi.",
    },
    {
      q: "Lima peserta duduk berjajar: Eka di ujung kiri, Fajar tepat di kanan Eka, dan Gita di antara Fajar dan Hadi. Siapa yang duduk di urutan ke-3 dari kiri?",
      ans: "Gita",
      wrong: ["Eka", "Fajar", "Hadi", "Tidak dapat ditentukan"],
      exp: "Urutan dari kiri: 1. Eka, 2. Fajar, 3. Gita, 4. Hadi.",
    },
    {
      q: "Semua pelamar yang lulus administrasi boleh ikut SKD. Dani tidak boleh ikut SKD. Kesimpulannya ...",
      ans: "Dani tidak lulus administrasi.",
      wrong: [
        "Dani lulus administrasi tetapi terlambat.",
        "Sebagian pelamar tidak ikut SKD.",
        "Dani langsung ikut SKB.",
        "Tidak ada pelamar yang lulus.",
      ],
      exp: "Kontraposisi dari 'lulus administrasi → boleh ikut SKD' adalah 'tidak boleh ikut SKD → tidak lulus administrasi'.",
    },
    {
      q: "Jika sistem server gangguan, maka peserta diberi waktu tambahan. Ternyata peserta tidak diberi waktu tambahan. Kesimpulannya ...",
      ans: "Sistem server tidak mengalami gangguan.",
      wrong: [
        "Sistem server sedang gangguan ringan.",
        "Peserta sudah selesai lebih awal.",
        "Ujian dibatalkan seluruhnya.",
        "Waktu tambahan diberikan besok.",
      ],
      exp: "Modus tollens: akibat tidak terjadi, maka syarat/sebab juga tidak terjadi.",
    },
    {
      q: "Setiap hari Senin pegawai memakai seragam khaki. Hari ini bukan hari Senin. Kesimpulan yang paling tepat adalah ...",
      ans: "Tidak dapat dipastikan seragam apa yang dipakai hari ini.",
      wrong: [
        "Pegawai pasti tidak memakai seragam khaki.",
        "Pegawai pasti memakai batik.",
        "Kantor sedang libur.",
        "Semua pegawai memakai pakaian bebas.",
      ],
      exp: "Menolak anteseden (~P) tidak otomatis menghasilkan ~Q; bisa saja ada hari lain yang juga memakai khaki.",
    },
    {
      q: "Semua burung memiliki sayap. Sebagian hewan berkaki dua adalah burung. Kesimpulannya ...",
      ans: "Sebagian hewan berkaki dua memiliki sayap.",
      wrong: [
        "Semua hewan berkaki dua memiliki sayap.",
        "Semua hewan bersayap berkaki dua.",
        "Tidak ada hewan berkaki dua yang bersayap.",
        "Sebagian burung tidak memiliki sayap.",
      ],
      exp: "Sebagian hewan berkaki dua yang merupakan burung otomatis memiliki sayap.",
    },
    {
      q: "Rapat hanya bisa dimulai jika ketua dan sekretaris hadir. Hari ini sekretaris berhalangan hadir. Kesimpulannya ...",
      ans: "Rapat tidak dapat dimulai.",
      wrong: [
        "Rapat tetap dimulai tanpa sekretaris.",
        "Ketua juga tidak hadir.",
        "Rapat dipindahkan ke ruang lain.",
        "Sekretaris datang terlambat.",
      ],
      exp: "Syarat konjungsi (ketua DAN sekretaris) gagal jika salah satunya tidak hadir.",
    },
    {
      q: "Kota P lebih dekat ke ibu kota dibanding Kota Q. Kota R lebih jauh dari ibu kota dibanding Kota Q. Urutan dari yang paling dekat ke ibu kota adalah ...",
      ans: "P, Q, R",
      wrong: ["R, Q, P", "Q, P, R", "P, R, Q", "Q, R, P"],
      exp: "Jarak ke ibu kota: P < Q < R, sehingga urutan terdekat adalah P, Q, lalu R.",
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

// 5. TIU — Figural (8 variasi kompatibel dengan SVG renderer App.jsx)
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
      q: "Perhatikan pola penurunan jumlah sisi bangun datar berikut. Bangun ke-4 yang tepat adalah ...",
      figural: { type: "sides", seq: [6, 5, 4] },
      ans: "Segi tiga (3 sisi)",
      wrong: ["Segi lima (5 sisi)", "Segi tujuh (7 sisi)", "Segi delapan (8 sisi)", "Segi empat (4 sisi)"],
      exp: "Jumlah sisi berkurang -1 setiap langkah: 6 → 5 → 4 → 3 sisi (segitiga).",
    },
    {
      q: "Perhatikan pola rotasi arah panah searah jarum jam (90° per langkah). Arah panah berikutnya adalah ...",
      figural: { type: "arrow", seq: [0, 90, 180] },
      ans: "Panah ke kiri (270°)",
      wrong: ["Panah ke atas (0°)", "Panah ke kanan (90°)", "Panah ke bawah (180°)", "Panah serong (45°)"],
      exp: "Panah berputar 90° searah jarum jam: Atas → Kanan → Bawah → Kiri.",
    },
    {
      q: "Perhatikan pola rotasi arah panah berlawanan arah jarum jam (90° per langkah). Arah panah berikutnya adalah ...",
      figural: { type: "arrow", seq: [0, 270, 180] },
      ans: "Panah ke kanan (90°)",
      wrong: ["Panah ke atas (0°)", "Panah ke kiri (270°)", "Panah ke bawah (180°)", "Panah serong (135°)"],
      exp: "Panah berputar 90° berlawanan jarum jam: Atas (0°) → Kiri (270°) → Bawah (180°) → Kanan (90°).",
    },
    {
      q: "Perhatikan pola jumlah titik dalam kotak berikut. Kotak ke-4 berisi berapa titik?",
      figural: { type: "dots", seq: [2, 4, 6] },
      ans: "8 titik",
      wrong: ["7 titik", "9 titik", "5 titik", "10 titik"],
      exp: "Jumlah titik bertambah +2 setiap kotak: 2 → 4 → 6 → 8 titik.",
    },
    {
      q: "Perhatikan pola jumlah titik ganjil dalam kotak berikut. Kotak ke-4 berisi berapa titik?",
      figural: { type: "dots", seq: [1, 3, 5] },
      ans: "7 titik",
      wrong: ["6 titik", "8 titik", "9 titik", "4 titik"],
      exp: "Polanya adalah bilangan ganjil berurutan (+2): 1 → 3 → 5 → 7 titik.",
    },
    {
      q: "Perhatikan pola warna kotak yang bergantian. Bentuk selanjutnya adalah ...",
      figural: { type: "color", seq: ["hijau", "biru", "hijau"] },
      ans: "Kotak biru",
      wrong: ["Kotak hijau", "Kotak kuning", "Kotak merah", "Kotak hitam"],
      exp: "Polanya berselang-seling: hijau, biru, hijau, lalu biru.",
    },
    {
      q: "Perhatikan pola warna kotak berikut. Warna kotak pada urutan ke-4 adalah ...",
      figural: { type: "color", seq: ["biru", "hijau", "biru"] },
      ans: "Kotak hijau",
      wrong: ["Kotak biru", "Kotak ungu", "Kotak merah", "Kotak kuning"],
      exp: "Polanya bergantian dua warna: biru, hijau, biru, lalu hijau.",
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

// 6. TWK — Tes Wawasan Kebangsaan (24 soal HOTS & Pilar Negara)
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
    {
      q: "Seorang dokter muda memilih mengabdi di daerah terpencil demi pemerataan layanan kesehatan warga. Tindakan ini paling tepat mencerminkan pengamalan Pancasila sila ke-...",
      ans: "Sila ke-5 (Keadilan Sosial)",
      wrong: ["Sila ke-1", "Sila ke-3", "Sila ke-4", "Sila ke-2 saja tanpa unsur pemerataan"],
      exp: "Pemerataan akses kesejahteraan dan pelayanan bagi seluruh rakyat mencerminkan Sila ke-5.",
    },
    {
      q: "Lembaga negara yang berwenang menguji Undang-Undang terhadap UUD NRI Tahun 1945 adalah ...",
      ans: "Mahkamah Konstitusi (MK)",
      wrong: ["Mahkamah Agung (MA)", "Komisi Yudisial (KY)", "DPR RI", "Badan Pemeriksa Keuangan (BPK)"],
      exp: "Sesuai Pasal 24C UUD 1945, MK berwenang melakukan judicial review UU terhadap UUD 1945.",
    },
    {
      q: "Warga desa bermusyawarah menentukan jadwal ronda malam dan menerima hasil keputusan bersama meski berbeda pendapat awal. Ini wujud pengamalan sila ke-...",
      ans: "Sila ke-4",
      wrong: ["Sila ke-1", "Sila ke-2", "Sila ke-3", "Sila ke-5"],
      exp: "Mengutamakan musyawarah mufakat dan menghormati keputusan bersama adalah inti Sila ke-4.",
    },
    {
      q: "Manakah kalimat berikut yang termasuk kalimat efektif sesuai kaidah bahasa Indonesia?",
      ans: "Para peserta ujian diminta hadir pukul 07.30 WIB.",
      wrong: [
        "Para peserta-peserta ujian diminta hadir pukul 07.30 WIB.",
        "Bagi semua para peserta wajib hadir di ruang ujian.",
        "Peserta ujian daripada instansi pusat agar supaya hadir.",
        "Di dalam ruangan ujian itu sangat ramai sekali suasananya.",
      ],
      exp: "Kalimat efektif bebas dari pleonasme/pengulangan makna (seperti 'para peserta-peserta' atau 'sangat ... sekali').",
    },
    {
      q: "Pasal 33 Ayat 3 UUD 1945 menegaskan bahwa bumi, air, dan kekayaan alam yang terkandung di dalamnya dikuasai oleh negara dan dipergunakan untuk ...",
      ans: "Sebesar-besar kemakmuran rakyat",
      wrong: [
        "Kepentingan ekspor luar negeri",
        "Keuntungan perusahaan swasta semata",
        "Pembangunan ibu kota saja",
        "Cadangan devisa tanpa batas",
      ],
      exp: "Pasal 33 Ayat 3 UUD 1945 menjadi landasan kedaulatan sumber daya alam bagi kemakmuran rakyat.",
    },
    {
      q: "Dalam sistem ketatanegaraan Indonesia, hak DPR untuk melakukan penyelidikan terhadap kebijakan pemerintah yang diduga bertentangan dengan UU disebut hak ...",
      ans: "Hak Angket",
      wrong: ["Hak Interpelasi", "Hak Imunitas", "Hak Inisiatif", "Hak Budget"],
      exp: "Hak Angket adalah hak penyelidikan; Hak Interpelasi adalah hak meminta keterangan.",
    },
    {
      q: "Bentuk bela negara non-militer yang paling relevan bagi seorang ASN di era digital adalah ...",
      ans: "Menjaga keamanan data negara dan melawan disinformasi",
      wrong: [
        "Menolak seluruh teknologi dari luar negeri",
        "Menghindari kerja sama dengan instansi lain",
        "Membatasi layanan publik hanya secara tatap muka",
        "Membagikan dokumen internal ke media sosial",
      ],
      exp: "Bela negara sesuai profesi ASN mencakup integritas layanan, keamanan informasi, dan literasi digital.",
    },
    {
      q: "Sumpah Pemuda tanggal 28 Oktober 1928 menegaskan tiga komitmen utama, yaitu satu tumpah darah, satu bangsa, dan menjunjung bahasa persatuan ...",
      ans: "Bahasa Indonesia",
      wrong: ["Bahasa Melayu Kuno", "Bahasa Nusantara", "Bahasa Daerah", "Bahasa Nasionalis"],
      exp: "Butir ketiga Sumpah Pemuda berbunyi: 'Kami putra dan putri Indonesia menjunjung bahasa persatuan, bahasa Indonesia.'",
    },
    {
      q: "Pasal 27 Ayat 3 UUD 1945 menyatakan bahwa setiap warga negara berhak dan wajib ikut serta dalam upaya ...",
      ans: "Pembelaan negara",
      wrong: ["Pemilihan umum", "Pendidikan dasar", "Usaha koperasi", "Kebebasan berserikat"],
      exp: "Pasal 27 Ayat 3 mengatur hak dan kewajiban warga negara dalam upaya pembelaan negara.",
    },
    {
      q: "Penulisan kata serapan baku yang tepat menurut EYD V / KBBI adalah ...",
      ans: "Sistem, risiko, kualitas",
      wrong: [
        "Sistim, resiko, kwalitas",
        "Sistem, resiko, kualitas",
        "Sistim, risiko, kualitas",
        "Sistem, risiko, kwalitas",
      ],
      exp: "Bentuk baku sesuai KBBI adalah 'sistem', 'risiko', dan 'kualitas'.",
    },
    {
      q: "Badan Pemeriksa Keuangan (BPK) bersifat bebas dan mandiri. Hasil pemeriksaan keuangan negara oleh BPK diserahkan kepada ...",
      ans: "DPR, DPD, dan DPRD sesuai kewenangannya",
      wrong: [
        "Presiden dan Menteri Keuangan saja",
        "Mahkamah Agung dan Kejaksaan",
        "Bank Indonesia dan OJK",
        "KPK dan Kepolisian saja",
      ],
      exp: "Pasal 23E Ayat 2 UUD 1945 menetapkan hasil pemeriksaan BPK diserahkan kepada DPR, DPD, dan DPRD.",
    },
    {
      q: "Sikap mencintai produk dalam negeri untuk memperkuat ekonomi nasional termasuk perwujudan nilai ...",
      ans: "Nasionalisme",
      wrong: ["Chauvinisme", "Primordialisme", "Etnosentrisme", "Sekularisme"],
      exp: "Nasionalisme adalah cinta tanah air yang positif, berbeda dengan chauvinisme yang merendahkan bangsa lain.",
    },
    {
      q: "Otonomi daerah di Indonesia bertujuan utama untuk ...",
      ans: "Meningkatkan efisiensi pelayanan publik dan pemerataan pembangunan daerah",
      wrong: [
        "Memisahkan daerah dari pemerintahan pusat",
        "Menghapus kewenangan pemerintah pusat sepenuhnya",
        "Menyeragamkan seluruh adat istiadat daerah",
        "Membatasi mobilitas penduduk antarprovinsi",
      ],
      exp: "Desentralisasi/otonomi daerah mendekatkan layanan publik kepada masyarakat lokal dalam bingkai NKRI.",
    },
    {
      q: "Penggunaan tanda baca koma yang benar pada kalimat berikut adalah ...",
      ans: "Oleh karena itu, kita harus menjaga netralitas ASN.",
      wrong: [
        "Oleh karena itu kita harus, menjaga netralitas ASN.",
        "Oleh, karena itu kita harus menjaga netralitas ASN.",
        "Kita harus menjaga, netralitas ASN oleh karena itu.",
        "Oleh karena itu kita harus menjaga netralitas, ASN.",
      ],
      exp: "Konjungsi antarkalimat di awal kalimat ('Oleh karena itu,') wajib diikuti tanda koma.",
    },
    {
      q: "Yang TIDAK termasuk dalam 4 Pilar Kebangsaan Indonesia adalah ...",
      ans: "Demokrasi Liberal",
      wrong: ["Pancasila", "UUD NRI Tahun 1945", "NKRI", "Bhinneka Tunggal Ika"],
      exp: "Empat Pilar Kebangsaan terdiri dari Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika.",
    },
    {
      q: "Batas wilayah laut Indonesia sejauh 200 mil laut dari garis pangkal yang memberi hak berdaulat atas sumber daya alam disebut ...",
      ans: "Zona Ekonomi Eksklusif (ZEE)",
      wrong: ["Laut Teritorial", "Landas Kontinen", "Zona Tambahan", "Perairan Pedalaman"],
      exp: "ZEE membentang hingga 200 mil laut sesuai UNCLOS 1982.",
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

// 7. TKP — Tes Karakteristik Pribadi (18 skenario ASN nyata, Bobot 1-5)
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
        { text: "Mempelajari aplikasi dengan cepat lalu menawarkan bantuan atau tutorial singkat kepada rekan yang kesulitan.", score: 5 },
        { text: "Membuat panduan singkat bergambar agar mudah dipelajari oleh rekan senior.", score: 4 },
        { text: "Fokus mempelajari aplikasi untuk pekerjaan sendiri dan membantu jika diminta.", score: 3 },
        { text: "Menunggu sampai ada pelatihan resmi dari pusat.", score: 2 },
        { text: "Mengeluh dan tetap memakai cara lama secara diam-diam.", score: 1 },
      ],
      exp: "Nilai TIK dan Jejaring Kerja tinggi ditunjukkan dengan adaptif dan mau membantu tim (skor 5).",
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
    {
      q: "Kerabat dekat Anda meminta bantuan agar berkas perizinannya didahulukan tanpa mengantre. Sikap Anda adalah ...",
      choices: [
        { text: "Menolak secara halus, menjelaskan aturan layanan yang adil bagi semua, lalu membantunya memahami syarat berkas.", score: 5 },
        { text: "Menolak permintaan tersebut karena bertentangan dengan SOP kantor.", score: 4 },
        { text: "Memintanya datang lagi besok pagi agar mendapat nomor antrean awal.", score: 3 },
        { text: "Mengalihkan berkasnya ke rekan lain agar Anda tidak enak hati.", score: 2 },
        { text: "Mendahulukannya diam-diam demi menjaga hubungan keluarga.", score: 1 },
      ],
      exp: "Integritas pelayanan publik menuntut perlakuan adil tanpa nepotisme sambil tetap santun (skor 5).",
    },
    {
      q: "Saat rapat tim, ide yang Anda usulkan ditolak karena dinilai kurang efisien dibanding ide rekan lain. Respons Anda ...",
      choices: [
        { text: "Menerima keputusan dengan lapang dada dan mendukung penuh pelaksanaan ide terbaik demi target tim.", score: 5 },
        { text: "Meminta masukan agar usulan saya ke depan lebih matang.", score: 4 },
        { text: "Diam saja dan mengikuti arahan ketua tim.", score: 3 },
        { text: "Tetap mempertahankan ide sendiri meski mayoritas tidak setuju.", score: 2 },
        { text: "Enggan berkontribusi aktif lagi pada proyek tersebut.", score: 1 },
      ],
      exp: "Jejaring kerja dan kolaborasi mengutamakan keberhasilan tim di atas ego pribadi (skor 5).",
    },
    {
      q: "Anda menemukan kesalahan input data pada laporan yang sudah telanjur dikirim ke atasan satu jam lalu. Tindakan Anda ...",
      choices: [
        { text: "Segera melapor ke atasan dengan jujur sambil membawa versi revisi yang sudah benar.", score: 5 },
        { text: "Memperbaiki data tersebut lalu mengirim ulang dengan catatan perbaikan.", score: 4 },
        { text: "Menunggu apakah atasan menyadari kesalahan itu dulu.", score: 3 },
        { text: "Menyalahkan sistem aplikasi yang sempat lambat saat input.", score: 2 },
        { text: "Membiarkannya karena selisih datanya dianggap kecil.", score: 1 },
      ],
      exp: "Profesionalisme dan akuntabilitas diukur dari keberanian bertanggung jawab plus solusi cepat (skor 5).",
    },
    {
      q: "Seorang warga lansia tampak kebingungan mengisi formulir layanan online di loket digital. Apa yang Anda lakukan?",
      choices: [
        { text: "Menghampiri dengan ramah dan memandu pengisian langkah demi langkah hingga selesai.", score: 5 },
        { text: "Menjelaskan cara pengisian secara perlahan dari meja petugas.", score: 4 },
        { text: "Menyarankan warga tersebut meminta bantuan keluarganya yang lebih muda.", score: 3 },
        { text: "Memberikan brosur petunjuk agar dibaca sendiri.", score: 2 },
        { text: "Membiarkannya karena bukan tugas khusus saya.", score: 1 },
      ],
      exp: "Pelayanan publik inklusif memastikan kelompok rentan/lansia tetap terlayani optimal (skor 5).",
    },
    {
      q: "Rekan satu ruangan Anda sering melontarkan ujaran yang merendahkan suku lain saat jam istirahat. Sikap Anda ...",
      choices: [
        { text: "Mengingatkan secara pribadi dengan santun bahwa keberagaman harus dihormati di lingkungan kerja.", score: 5 },
        { text: "Mengalihkan pembicaraan ke topik kerja agar suasana tetap harmonis.", score: 4 },
        { text: "Tidak ikut menanggapi dan memilih menjauh saat ia mulai berbicara.", score: 3 },
        { text: "Menegurnya dengan keras di depan banyak orang agar jera.", score: 2 },
        { text: "Ikut tertawa agar tidak merusak pertemanan.", score: 1 },
      ],
      exp: "Anti-radikalisme dan sosial budaya menuntut sikap tegas terhadap intoleransi dengan cara elegan (skor 5).",
    },
    {
      q: "Anda menerima email mencurigakan yang mengatasnamakan pimpinan dan meminta password akun portal kantor. Langkah Anda ...",
      choices: [
        { text: "Tidak membalas atau mengklik tautan, memverifikasi langsung ke pimpinan, dan melaporkannya ke tim TI.", score: 5 },
        { text: "Langsung menghapus email tersebut dan memperingatkan rekan seruangan.", score: 4 },
        { text: "Mengabaikannya karena merasa itu bukan tugas saya.", score: 3 },
        { text: "Membalas email tersebut untuk menanyakan kebenarannya.", score: 2 },
        { text: "Mengirimkan password agar tidak dianggap membangkang.", score: 1 },
      ],
      exp: "Keamanan siber (TIK) menuntut kehati-hatian terhadap phishing dan pelaporan resmi (skor 5).",
    },
    {
      q: "Pekerjaan rutin Anda selesai lebih cepat 2 jam sebelum jam pulang, sementara rekan satu tim masih kewalahan mengejar tenggat. Sikap Anda ...",
      choices: [
        { text: "Menawarkan bantuan sesuai kemampuan agar target tim selesai tepat waktu.", score: 5 },
        { text: "Menanyakan apakah ada berkas ringan yang bisa saya bantu periksa.", score: 4 },
        { text: "Memanfaatkan waktu untuk merapikan arsip pribadi saya sendiri.", score: 3 },
        { text: "Bersantai memainkan ponsel karena tugas saya sudah beres.", score: 2 },
        { text: "Pulang lebih awal tanpa memberi tahu siapa pun.", score: 1 },
      ],
      exp: "Jejaring kerja aktif ditunjukkan dengan kepedulian terhadap beban kerja tim (skor 5).",
    },
    {
      q: "Warga mengeluhkan proses penerbitan surat terlalu lama karena harus berpindah 3 loket manual. Sebagai staf pelayanan, gagasan Anda ...",
      choices: [
        { text: "Menyusun usulan penyederhanaan alur atau loket terpadu berbasis data keluhan untuk diajukan ke pimpinan.", score: 5 },
        { text: "Memasang papan informasi alur yang jelas agar warga tidak bingung.", score: 4 },
        { text: "Menjelaskan kepada warga bahwa memang seperti itu aturan lamanya.", score: 3 },
        { text: "Ikut mengeluh bersama warga tentang lambatnya sistem.", score: 2 },
        { text: "Mengabaikan keluhan karena bukan kewenangan saya mengubah sistem.", score: 1 },
      ],
      exp: "Inovasi dan orientasi pelayanan mendorong perbaikan sistem berkelanjutan (skor 5).",
    },
    {
      q: "Saat menjelang Pemilu, seorang kenalan mengajak Anda berfoto memakai atribut kampanye partai tertentu di ruang publik. Sikap Anda sebagai ASN ...",
      choices: [
        { text: "Menolak dengan sopan dan menjelaskan bahwa ASN wajib menjaga netralitas sesuai peraturan.", score: 5 },
        { text: "Menolak ajakan foto tersebut tanpa banyak penjelasan.", score: 4 },
        { text: "Ikut berfoto tetapi meminta agar tidak diunggah ke media sosial.", score: 3 },
        { text: "Berfoto tanpa memegang atribut namun tetap di samping spanduk kampanye.", score: 2 },
        { text: "Ikut saja karena di luar jam kerja kantor.", score: 1 },
      ],
      exp: "Netralitas ASN berlaku di dalam maupun di luar jam kerja (skor 5).",
    },
    {
      q: "Tiba-tiba koneksi internet kantor terputus saat jadwal input laporan harian. Tindakan Anda ...",
      choices: [
        { text: "Melapor ke tim TI sambil menyiapkan data secara luring agar langsung siap unggah begitu jaringan pulih.", score: 5 },
        { text: "Mencoba menghubungi tim TI dan menunggu instruksi lanjutan.", score: 4 },
        { text: "Mengerjakan tugas administrasi lain yang tidak butuh internet.", score: 3 },
        { text: "Menunda semua pekerjaan sampai besok pagi.", score: 2 },
        { text: "Mengeluh di grup kantor karena fasilitas tidak memadai.", score: 1 },
      ],
      exp: "Adaptabilitas TIK dan profesionalisme tetap menjaga produktivitas saat kendala teknis (skor 5).",
    },
    {
      q: "Anda ditunjuk menjadi ketua panitia kegiatan lintas bidang yang anggotanya berasal dari latar belakang berbeda. Langkah awal terbaik adalah ...",
      choices: [
        { text: "Mengadakan rapat koordinasi terbuka untuk menyamakan visi, membagi tugas adil, dan membuka ruang masukan.", score: 5 },
        { text: "Membagi tugas berdasarkan pengalaman kerja masing-masing anggota.", score: 4 },
        { text: "Menyusun jadwal sendiri lalu membagikannya lewat grup pesan.", score: 3 },
        { text: "Hanya melibatkan rekan yang sudah akrab agar komunikasi lebih cepat.", score: 2 },
        { text: "Meminta orang lain menggantikan posisi ketua karena repot.", score: 1 },
      ],
      exp: "Kepemimpinan kolaboratif membangun keselarasan visi dan pembagian peran yang adil (skor 5).",
    },
    {
      q: "Setelah menyelesaikan pelayanan, seorang pemohon menyisipkan amplop berisi uang sebagai ucapan terima kasih. Sikap Anda ...",
      choices: [
        { text: "Menolak dengan ramah dan tegas, serta menjelaskan bahwa layanan diberikan gratis sesuai tugas ASN.", score: 5 },
        { text: "Mengembalikan amplop tersebut tanpa banyak bicara.", score: 4 },
        { text: "Menerimanya dulu agar tidak menyinggung lalu menyumbangkannya ke kotak amal.", score: 3 },
        { text: "Menyerahkannya ke rekan loket sebelah.", score: 2 },
        { text: "Menerimanya karena pemohon memberi dengan ikhlas.", score: 1 },
      ],
      exp: "Menolak segala bentuk gratifikasi adalah wujud integritas tertinggi ASN (skor 5).",
    },
    {
      q: "Atasan memberikan kritik cukup tajam terhadap hasil presentasi Anda di depan tim. Respons terbaik Anda adalah ...",
      choices: [
        { text: "Mencatat poin perbaikan dengan tenang, mengucapkan terima kasih, dan segera menyempurnakan materi.", score: 5 },
        { text: "Mendengarkan kritik tersebut dan memperbaikinya di lain waktu.", score: 4 },
        { text: "Menjelaskan alasan mengapa materi dibuat demikian agar tidak disalahkan.", score: 3 },
        { text: "Merasa tersinggung dan memilih diam sepanjang rapat.", score: 2 },
        { text: "Membantah kritik atasan dengan nada tinggi di depan forum.", score: 1 },
      ],
      exp: "Kedewasaan emosi dan orientasi belajar menerima umpan balik secara konstruktif (skor 5).",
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

// 8. SKB — Seleksi Kompetensi Bidang Umum (14 soal)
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
    {
      q: "Standar Pelayanan Publik yang wajib disusun oleh setiap penyelenggara layanan diatur dalam ...",
      ans: "UU No. 25 Tahun 2009 tentang Pelayanan Publik",
      wrong: ["UU No. 14 Tahun 2008", "UU No. 28 Tahun 1999", "UU No. 17 Tahun 2003", "UU No. 30 Tahun 2014"],
      exp: "UU No. 25 Tahun 2009 menjadi dasar hukum penyelenggaraan pelayanan publik di Indonesia.",
    },
    {
      q: "Sistem pengelolaan karier ASN yang didasarkan pada kualifikasi, kompetensi, dan kinerja secara adil disebut ...",
      ans: "Sistem Merit",
      wrong: ["Sistem Senioritas", "Sistem Spoils", "Sistem Kuota", "Sistem Patronase"],
      exp: "Sistem Merit memastikan pengangkatan dan promosi ASN berbasis kompetensi dan kinerja, bukan kedekatan.",
    },
    {
      q: "Dalam siklus APBN, rancangan anggaran belanja negara setiap tahun disusun oleh pemerintah dan dibahas bersama ...",
      ans: "DPR RI",
      wrong: ["MA RI", "BPK RI", "KPK RI", "Bank Indonesia"],
      exp: "RAPBN diajukan Presiden dan dibahas bersama DPR untuk mendapatkan persetujuan menjadi APBN.",
    },
    {
      q: "Arsip yang keberadaannya merupakan persyaratan dasar kelangsungan operasional instansi dan tidak dapat digantikan jika hilang disebut ...",
      ans: "Arsip vital",
      wrong: ["Arsip aktif", "Arsip dinamis biasa", "Arsip sementara", "Arsip rujukan"],
      exp: "Arsip vital (misal sertifikat aset, perjanjian penting) wajib dilindungi khusus karena tak tergantikan.",
    },
    {
      q: "Lembaga pengawas independen yang bertugas mengawasi penyelenggaraan pelayanan publik agar bebas maladministrasi adalah ...",
      ans: "Ombudsman Republik Indonesia",
      wrong: ["Komisi Pemilihan Umum", "Mahkamah Konstitusi", "Dewan Pers", "Otoritas Jasa Keuangan"],
      exp: "Ombudsman RI berwenang menerima laporan masyarakat terkait dugaan maladministrasi pelayanan publik.",
    },
    {
      q: "Kebijakan pemerintah untuk menyatukan standar data lintas kementerian dan daerah agar akurat dan dapat dibagi pakai disebut ...",
      ans: "Satu Data Indonesia (SDI)",
      wrong: ["Data Terpadu Mandiri", "Portal Publik Bebas", "Arsip Nasional Digital", "Sistem Sensus Tunggal"],
      exp: "Satu Data Indonesia (Perpres 39/2019) mengatur interoperabilitas dan standar data pemerintah.",
    },
    {
      q: "Dalam prinsip tata kelola pemerintahan yang baik (Good Governance), kewajiban mempertanggungjawabkan kinerja dan anggaran disebut ...",
      ans: "Akuntabilitas",
      wrong: ["Partisipasi", "Efektivitas", "Konsensus", "Responsivitas"],
      exp: "Akuntabilitas menuntut setiap kebijakan dan penggunaan anggaran dapat dipertanggungjawabkan secara jelas.",
    },
    {
      q: "Salah satu komponen wajib dalam Barang Milik Negara (BMN) untuk memudahkan pelacakan aset fisik secara cepat adalah ...",
      ans: "Kodefikasi dan pelabelan inventaris (termasuk QR/Barcode)",
      wrong: ["Penyimpanan tanpa catatan mutasi", "Penghapusan data barang lama", "Penggabungan aset pribadi dan dinas", "Penjualan langsung tanpa penilaian"],
      exp: "Kodefikasi dan pelabelan BMN memastikan tertib administrasi, tertib fisik, dan tertib hukum aset negara.",
    },
    {
      q: "Undang-Undang yang menjamin hak masyarakat memperoleh informasi dari badan publik adalah ...",
      ans: "UU No. 14 Tahun 2008 tentang Keterbukaan Informasi Publik",
      wrong: ["UU No. 11 Tahun 2008", "UU No. 25 Tahun 2009", "UU No. 20 Tahun 2023", "UU No. 43 Tahun 2009"],
      exp: "UU KIP (No. 14 Tahun 2008) mengatur klasifikasi informasi publik yang wajib disediakan badan publik.",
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

// 9. Sains Dasar — Fisika (4 rumus prosedural) & Kimia (10 variasi)
export function soalFisika(difficulty = "netral") {
  const tipe = randInt(1, 4);

  if (tipe === 1) {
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

  if (tipe === 2) {
    const f = acak([10, 15, 20, 25, 30, 40]);
    const s = randInt(2, 8);
    const benar = f * s;
    const { options, correct_option } = buatOpsiAcak(
      benar,
      [benar + f, Math.max(1, benar - f), f + s, benar + 10],
      (v) => `${v} Joule`
    );
    return {
      id: idUnik("fis"),
      topic_id: 3,
      sub_category: "SAINS-Fisika",
      difficulty,
      question_text: `Sebuah peti didorong dengan gaya tetap ${f} N sehingga berpindah sejauh ${s} meter searah gaya. Berapa usaha (W) yang dilakukan?`,
      options,
      correct_option,
      explanation: `Usaha: W = F × s = ${f} × ${s} = ${benar} Joule.`,
    };
  }

  if (tipe === 3) {
    const m = acak([2, 4, 6, 8]);
    const v = acak([3, 4, 5, 6]);
    const benar = 0.5 * m * v * v;
    const { options, correct_option } = buatOpsiAcak(
      benar,
      [m * v * v, m * v, benar + 10, Math.max(1, benar - 6)],
      (val) => `${val} Joule`
    );
    return {
      id: idUnik("fis"),
      topic_id: 3,
      sub_category: "SAINS-Fisika",
      difficulty,
      question_text: `Benda bermassa ${m} kg bergerak dengan kecepatan ${v} m/s. Berapa energi kinetik benda tersebut?`,
      options,
      correct_option,
      explanation: `Energi kinetik: Ek = ½ × m × v² = ½ × ${m} × ${v}² = ${benar} Joule.`,
    };
  }

  const i = randInt(2, 8);
  const r = acak([3, 4, 5, 6, 10]);
  const benar = i * r;
  const { options, correct_option } = buatOpsiAcak(
    benar,
    [benar + r, Math.max(1, benar - i), i + r, benar + 5],
    (v) => `${v} Volt`
  );
  return {
    id: idUnik("fis"),
    topic_id: 3,
    sub_category: "SAINS-Fisika",
    difficulty,
    question_text: `Arus listrik sebesar ${i} Ampere mengalir melalui hambatan ${r} Ohm. Berapa tegangan listrik (V) pada rangkaian tersebut?`,
    options,
    correct_option,
    explanation: `Hukum Ohm: V = I × R = ${i} × ${r} = ${benar} Volt.`,
  };
}

export function soalKimia(difficulty = "netral") {
  const bank = [
    {
      q: "Jika air jeruk nipis memiliki nilai pH sekitar 2, maka sifat larutannya adalah ...",
      ans: "Asam",
      wrong: ["Netral", "Basa", "Garam kuat", "Gas mulia"],
      exp: "Skala pH < 7 bersifat Asam, pH = 7 Netral, dan pH > 7 Basa.",
    },
    {
      q: "Air sabun umumnya memiliki nilai pH sekitar 9. Sifat larutan air sabun adalah ...",
      ans: "Basa",
      wrong: ["Asam", "Netral", "Asam kuat", "Pelarut organik"],
      exp: "Larutan dengan pH di atas 7 bersifat Basa (alkalis).",
    },
    {
      q: "Air murni pada suhu ruang memiliki nilai pH 7, yang artinya bersifat ...",
      ans: "Netral",
      wrong: ["Asam lemah", "Basa lemah", "Asam kuat", "Korosif"],
      exp: "pH 7 adalah titik netral antara asam dan basa.",
    },
    {
      q: "Rumus kimia dari gas karbon dioksida yang dihasilkan saat bernapas adalah ...",
      ans: "CO₂",
      wrong: ["CO", "O₂", "H₂O", "CH₄"],
      exp: "Karbon dioksida tersusun dari 1 atom karbon (C) dan 2 atom oksigen (O₂).",
    },
    {
      q: "Garam dapur yang biasa digunakan sehari-hari memiliki rumus kimia ...",
      ans: "NaCl",
      wrong: ["HCl", "NaOH", "KCl", "CaCO₃"],
      exp: "Garam dapur adalah Natrium Klorida (NaCl).",
    },
    {
      q: "Perubahan es batu yang mencair menjadi air termasuk contoh perubahan ...",
      ans: "Perubahan fisika",
      wrong: ["Perubahan kimia", "Reaksi pembakaran", "Fermentasi", "Oksidasi"],
      exp: "Mencair hanya mengubah wujud zat tanpa membentuk zat baru (perubahan fisika).",
    },
    {
      q: "Proses berkaratnya besi saat terkena air dan oksigen dalam waktu lama termasuk ...",
      ans: "Perubahan kimia (korosi)",
      wrong: ["Perubahan fisika", "Kondensasi", "Sublimasi", "Penguapan"],
      exp: "Berkarat menghasilkan zat baru (oksida besi), sehingga termasuk perubahan kimia.",
    },
    {
      q: "Gas terbanyak yang menyusun atmosfer bumi (sekitar 78%) adalah ...",
      ans: "Nitrogen (N₂)",
      wrong: ["Oksigen (O₂)", "Karbon dioksida (CO₂)", "Hidrogen (H₂)", "Argon (Ar)"],
      exp: "Udara atmosfer bumi didominasi Nitrogen (~78%) dan Oksigen (~21%).",
    },
    {
      q: "Lambang unsur kimia untuk Emas dalam tabel periodik adalah ...",
      ans: "Au",
      wrong: ["Ag", "Fe", "Cu", "Em"],
      exp: "Emas berasal dari bahasa Latin 'Aurum' sehingga dilambangkan Au (Ag adalah Perak).",
    },
    {
      q: "Perubahan wujud benda padat langsung menjadi gas (seperti kapur barus mengecil) disebut ...",
      ans: "Menyublim",
      wrong: ["Mencair", "Mengembun", "Membeku", "Menguap"],
      exp: "Menyublim adalah perubahan wujud dari padat langsung ke gas.",
    },
  ];
  const item = acak(bank);
  const { options, correct_option } = buatOpsiAcak(item.ans, item.wrong);
  return {
    id: idUnik("kim"),
    topic_id: 3,
    sub_category: "SAINS-Kimia",
    difficulty,
    question_text: item.q,
    options,
    correct_option,
    explanation: item.exp,
  };
}

// Helper anti-duplikat dalam 1 sesi paket ujian
function ambilUnik(genFn, difficulty, seenTexts) {
  let kandidat = genFn(difficulty);
  for (let coba = 0; coba < 12; coba++) {
    if (!seenTexts.has(kandidat.question_text)) {
      seenTexts.add(kandidat.question_text);
      return kandidat;
    }
    kandidat = genFn(difficulty);
  }
  return kandidat;
}

// Paket latihan campuran lama (tetap kompatibel dengan App.jsx)
export function buatRondeLokal(jumlah = 15, difficulty = "netral") {
  return buatPaketUjian("campuran", jumlah, difficulty);
}

// Paket lengkap: SKD | SKB | TWK | TIU | TKP | Verbal | Numerik | Figural | Silogisme | Campuran
export function buatPaketUjian(mode = "campuran", jumlah = 15, difficulty = "netral") {
  const daftar = [];
  const seenTexts = new Set();

  if (mode === "skd") {
    const porsiTwk = jumlah === 110 ? 30 : Math.max(1, Math.round(jumlah * 0.3));
    const porsiTiu = jumlah === 110 ? 35 : Math.max(1, Math.round(jumlah * 0.35));
    const porsiTkp = Math.max(1, jumlah - porsiTwk - porsiTiu);
    const poolTiu = [soalNumerik, soalDeret, soalVerbal, soalSilogisme, soalFigural];
    for (let i = 0; i < porsiTwk; i++) daftar.push(ambilUnik(soalTWK, difficulty, seenTexts));
    for (let i = 0; i < porsiTiu; i++) daftar.push(ambilUnik(poolTiu[i % poolTiu.length], difficulty, seenTexts));
    for (let i = 0; i < porsiTkp; i++) daftar.push(ambilUnik(soalTKP, difficulty, seenTexts));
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
    daftar.push(ambilUnik(gen, difficulty, seenTexts));
  }
  return daftar;
}

// Helper untuk ExamDashboard.jsx
export function generateFullSKD(difficulty = "netral") {
  return buatPaketUjian("skd", 110, difficulty);
}

export function generateDailyAI(count = 12, difficulty = "netral") {
  return buatPaketUjian("campuran", count, difficulty);
}
