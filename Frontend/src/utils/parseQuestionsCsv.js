// Parser CSV ringan (support tanda kutip & koma di dalam teks soal) + Generator Template CSV
export function downloadQuestionsTemplateCsv() {
  const headers = [
    "topic_id",
    "question_text",
    "opt_a",
    "opt_b",
    "opt_c",
    "opt_d",
    "opt_e",
    "correct_option",
    "explanation",
    "difficulty",
  ];
  const sampleRows = [
    [
      "2",
      "Lambang sila ke-3 Pancasila (Persatuan Indonesia) adalah...",
      "Bintang",
      "Rantai",
      "Pohon Beringin",
      "Kepala Banteng",
      "Padi dan Kapas",
      "C",
      "Sila ke-3 Persatuan Indonesia dilambangkan oleh Pohon Beringin.",
      "mudah",
    ],
    [
      "1",
      "Jika 3x + 7 = 22, maka nilai x adalah...",
      "3",
      "4",
      "5",
      "6",
      "7",
      "C",
      "3x = 22 - 7 = 15, sehingga x = 15 / 3 = 5.",
      "netral",
    ],
  ];

  const escapeCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [
    headers.join(","),
    ...sampleRows.map((row) => row.map(escapeCell).join(",")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "template_soal_otakincpns.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function parseCsvMatrix(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  const clean = String(text || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === "," || ch === ";") {
        row.push(cell.trim());
        cell = "";
      } else if (ch === "\r" && next === "\n") {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c !== ""));
}

export function parseQuestionsCsv(csvText, defaultTopicId = 1) {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) return [];

  const header = matrix[0].map((h) => h.toLowerCase().trim());
  const idxOf = (names) => {
    for (const n of names) {
      const i = header.indexOf(n);
      if (i !== -1) return i;
    }
    return -1;
  };

  const iTopic = idxOf(["topic_id", "topik_id", "topik"]);
  const iQ = idxOf(["question_text", "soal", "pertanyaan"]);
  const iA = idxOf(["opt_a", "a", "opsi_a"]);
  const iB = idxOf(["opt_b", "b", "opsi_b"]);
  const iC = idxOf(["opt_c", "c", "opsi_c"]);
  const iD = idxOf(["opt_d", "d", "opsi_d"]);
  const iE = idxOf(["opt_e", "e", "opsi_e"]);
  const iKey = idxOf(["correct_option", "kunci", "jawaban"]);
  const iExp = idxOf(["explanation", "pembahasan"]);
  const iDiff = idxOf(["difficulty", "level"]);

  const parsed = [];
  for (let r = 1; r < matrix.length; r++) {
    const cols = matrix[r];
    const get = (idx) => (idx >= 0 && idx < cols.length ? cols[idx].trim() : "");

    const qText = get(iQ);
    if (!qText) continue;

    const options = {};
    if (get(iA)) options.A = get(iA);
    if (get(iB)) options.B = get(iB);
    if (get(iC)) options.C = get(iC);
    if (get(iD)) options.D = get(iD);
    if (get(iE)) options.E = get(iE);

    const rawTopic = Number(get(iTopic));
    const topicId = Number.isFinite(rawTopic) && rawTopic > 0 ? rawTopic : Number(defaultTopicId) || 1;
    const correct = (get(iKey) || "A").toUpperCase().slice(0, 1);
    const diff = (get(iDiff) || "netral").toLowerCase();

    parsed.push({
      topic_id: topicId,
      question_text: qText,
      options,
      correct_option: correct,
      explanation: get(iExp),
      difficulty: diff,
    });
  }
  return parsed;
}
