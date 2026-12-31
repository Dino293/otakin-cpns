// Helper: ambil angka acak antara min dan max
function acak(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper: acak urutan pilihan A, B, C, D untuk angka
function buatOpsi(jawabanBenar, satuan = "") {
  const set = new Set([jawabanBenar]);
  while (set.size < 4) {
    const selisih = acak(-10, 10);
    const salah = jawabanBenar + (selisih === 0 ? 5 : selisih);
    if (salah >= 0) set.add(salah);
  }
  const acakArr = Array.from(set).sort(() => Math.random() - 0.5);
  const huruf = ["A", "B", "C", "D"];
  const options = {};
  let correct_option = "A";

  acakArr.forEach((nilai, i) => {
    options[huruf[i]] = `${nilai}${satuan ? " " + satuan : ""}`;
    if (nilai === jawabanBenar) correct_option = huruf[i];
  });

  return { options, correct_option };
}

// Helper: acak urutan pilihan A, B, C, D untuk teks
function buatOpsiTeks(benar, pengecoh) {
  const semua = [benar, ...pengecoh].sort(() => Math.random() - 0.5);
  const huruf = ["A", "B", "C", "D"];
  const options = {};
  let correct_option = "A";

  semua.forEach((teks, i) => {
    options[huruf[i]] = teks;
    if (teks === benar) correct_option = huruf[i];
  });

  return { options, correct_option };
}

// 1. TIU — Persentase / Diskon
export function soalNumerik() {
  const harga = acak(2, 20) * 10000;
  const diskon = acak(1, 5) * 10;
  const benar = harga - (harga * diskon) / 100;
  const { options, correct_option } = buatOpsi(benar, "");

  Object.keys(options).forEach((k) => {
    options[k] = "Rp" + Number(options[k]).toLocaleString("id-ID");
  });

  return {
    id: null,
    topic_id: 1,
    difficulty: 1,
    source: "template",
    question_text: `Sebuah buku berharga Rp${harga.toLocaleString("id-ID")} mendapat diskon ${diskon}%. Berapa harga yang harus dibayar?`,
    options,
    correct_option,
    explanation: `Diskon = ${diskon}% × Rp${harga.toLocaleString("id-ID")} = Rp${((harga * diskon) / 100).toLocaleString("id-ID")}. Harga bayar = Rp${benar.toLocaleString("id-ID")}.`,
  };
}

// 2. TIU — Deret Angka
export function soalDeret() {
  const awal = acak(2, 15);
  const beda = acak(2, 9);
  const n1 = awal;
  const n2 = awal + beda;
  const n3 = awal + beda * 2;
  const n4 = awal + beda * 3;
  const benar = awal + beda * 4;
  const { options, correct_option } = buatOpsi(benar);

  return {
    id: null,
    topic_id: 1,
    difficulty: 1,
    source: "template",
    question_text: `Lanjutkan deret angka berikut: ${n1}, ${n2}, ${n3}, ${n4}, ...`,
    options,
    correct_option,
    explanation: `Pola selalu bertambah +${beda}. Jadi angka berikutnya adalah ${n4} + ${beda} = ${benar}.`,
  };
}

// 3. SAINS — Fisika (Gaya F = m × a)
export function soalFisika() {
  const m = acak(2, 15);
  const a = acak(2, 10);
  const benar = m * a;
  const { options, correct_option } = buatOpsi(benar, "N");

  return {
    id: null,
    topic_id: 3,
    difficulty: 1,
    source: "template",
    question_text: `Sebuah benda bermassa ${m} kg didorong dengan percepatan ${a} m/s². Berapa besar gayanya?`,
    options,
    correct_option,
    explanation: `Gunakan rumus F = m × a = ${m} × ${a} = ${benar} N.`,
  };
}

// 4. SAINS — Kimia Dasar (pH Asam / Netral / Basa & Konsentrasi)
export function soalKimia() {
  const ph = acak(1, 14);
  let benar = "Netral";
  let penjelasan = `Nilai pH = 7 bersifat netral (contoh: air murni).`;
  if (ph < 7) {
    benar = "Asam";
    penjelasan = `Nilai pH ${ph} lebih kecil dari 7, sehingga larutan bersifat asam.`;
  } else if (ph > 7) {
    benar = "Basa";
    penjelasan = `Nilai pH ${ph} lebih besar dari 7, sehingga larutan bersifat basa.`;
  }

  const semuaLabel = ["Asam", "Netral", "Basa", "Radioaktif"];
  const pengecoh = semuaLabel.filter((x) => x !== benar);
  const { options, correct_option } = buatOpsiTeks(benar, pengecoh);

  return {
    id: null,
    topic_id: 3,
    difficulty: 1,
    source: "template",
    question_text: `Sebuah larutan hasil pengujian kertas lakmus menunjukkan pH = ${ph}. Sifat larutan tersebut adalah...`,
    options,
    correct_option,
    explanation: penjelasan,
  };
}

// 5. PSIKOLOGI — Logika Silogisme
export function soalLogika() {
  const bank = [
    {
      premis: "Semua ASN wajib menjaga integritas. Budi adalah seorang ASN.",
      benar: "Budi wajib menjaga integritas.",
      salah: [
        "Sebagian ASN tidak menjaga integritas.",
        "Budi tidak perlu menjaga integritas.",
        "Semua orang yang berintegritas adalah Budi.",
      ],
      exp: "Karena semua ASN wajib menjaga integritas dan Budi adalah ASN, maka kesimpulan pastinya Budi wajib menjaga integritas.",
    },
    {
      premis: "Jika hujan turun deras, jalanan menjadi licin. Hari ini hujan turun deras.",
      benar: "Jalanan menjadi licin.",
      salah: [
        "Jalanan tetap kering.",
        "Tidak ada hujan hari ini.",
        "Semua jalan licin pasti karena hujan.",
      ],
      exp: "Pola 'Jika P maka Q; P terjadi' selalu menghasilkan kesimpulan 'Q terjadi' (Modus Ponens).",
    },
    {
      premis: "Semua peserta yang lulus SKD mengikuti SKB. Dina tidak mengikuti SKB.",
      benar: "Dina tidak lulus SKD.",
      salah: [
        "Dina lulus SKD dengan nilai tinggi.",
        "Dina pasti mengikuti tes ulang.",
        "Semua peserta lulus SKB.",
      ],
      exp: "Karena syarat ikut SKB adalah lulus SKD dan Dina tidak ikut SKB, maka Dina tidak lulus SKD (Modus Tollens).",
    },
  ];

  const pilih = bank[acak(0, bank.length - 1)];
  const { options, correct_option } = buatOpsiTeks(pilih.benar, pilih.salah);

  return {
    id: null,
    topic_id: 4,
    difficulty: 1,
    source: "template",
    question_text: `${pilih.premis} Kesimpulan yang tepat adalah...`,
    options,
    correct_option,
    explanation: pilih.exp,
  };
}

// Bikin 1 ronde berisi 5 soal campur (TIU, Deret, Fisika, Kimia, Logika)
export function buatRondeLokal(jumlah = 5) {
  const pembuat = [soalNumerik, soalDeret, soalFisika, soalKimia, soalLogika];
  const hasil = [];
  for (let i = 0; i < jumlah; i++) {
    const fn = pembuat[i % pembuat.length];
    hasil.push(fn());
  }
  return hasil.sort(() => Math.random() - 0.5);
}
