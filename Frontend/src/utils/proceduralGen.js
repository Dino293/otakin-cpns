// Helper: ambil angka acak antara min dan max
function acak(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Helper: acak urutan pilihan A, B, C, D biar kunci nggak selalu di A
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

// 1. Soal TIU — Persentase / Diskon
export function soalNumerik() {
  const harga = acak(2, 20) * 10000;
  const diskon = acak(1, 5) * 10;
  const benar = harga - (harga * diskon) / 100;
  const { options, correct_option } = buatOpsi(benar, "");

  // Format angka rupiah biar enak dibaca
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

// 2. Soal TIU — Deret Angka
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

// 3. Soal SAINS — Fisika (Gaya F = m × a)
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

// Bikin 1 ronde berisi 5 soal campur (selalu baru tiap dipanggil!)
export function buatRondeLokal(jumlah = 5) {
  const pembuat = [soalNumerik, soalDeret, soalFisika];
  const hasil = [];
  for (let i = 0; i < jumlah; i++) {
    const fn = pembuat[i % pembuat.length];
    hasil.push(fn());
  }
  return hasil;
}
