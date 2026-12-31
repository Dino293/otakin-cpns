import { useEffect, useState } from "react";

const API_BASE =
  window.location.hostname === "localhost"
    ? "http://localhost:8000/backend/api"
    : "/backend/api";

export default function AdminPanel({ onBack, cardCls, inputCls, mutedCls, btnGray }) {
  const [token, setToken] = useState(() => sessionStorage.getItem("otakin_admin_token") || "");
  const [summary, setSummary] = useState({ total_users: 0, total_questions: 0, allowed_emails: [] });
  const [questionsList, setQuestionsList] = useState([]);
  const [msg, setMsg] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  // Form undang teman
  const [newEmail, setNewEmail] = useState("");
  const [inviteCode, setInviteCode] = useState("OTAKIN-2026");

  // Form soal baru / edit soal
  const [editingId, setEditingId] = useState(null);
  const [topicId, setTopicId] = useState(2);
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correct, setCorrect] = useState("A");
  const [explanation, setExplanation] = useState("");

  function authHeaders(extra = {}) {
    return {
      Authorization: `Bearer ${token.trim()}`,
      ...extra,
    };
  }

  function resetFormSoal() {
    setEditingId(null);
    setQText("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setCorrect("A");
    setExplanation("");
  }

  function mulaiEdit(q) {
    let opts = q.options || {};
    if (typeof opts === "string") {
      try {
        opts = JSON.parse(opts);
      } catch {
        opts = {};
      }
    }
    setEditingId(q.id);
    setTopicId(Number(q.topic_id || 2));
    setQText(q.question_text || "");
    setOptA(opts.A || "");
    setOptB(opts.B || "");
    setOptC(opts.C || "");
    setOptD(opts.D || "");
    setCorrect(q.correct_option || "A");
    setExplanation(q.explanation || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function loadAll(activeToken = token) {
    if (!activeToken.trim()) return;
    try {
      const headers = { Authorization: `Bearer ${activeToken.trim()}` };
      const [resSum, resQ] = await Promise.all([
        fetch(`${API_BASE}/admin.php?action=summary`, { headers }),
        fetch(`${API_BASE}/admin.php?action=questions`, { headers }),
      ]);
      const jsonSum = await resSum.json();
      const jsonQ = await resQ.json();

      if (jsonSum.success) {
        setSummary(jsonSum.data);
        sessionStorage.setItem("otakin_admin_token", activeToken.trim());
      } else {
        setMsg(jsonSum.message);
      }

      if (jsonQ.success) setQuestionsList(jsonQ.data || []);
    } catch {
      setMsg("Gagal mengambil data admin. Pastikan server PHP menyala.");
    }
  }

  useEffect(() => {
    if (token) loadAll(token);
  }, []);

  async function tambahEmail(e) {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin.php?action=add_email`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ email: newEmail, role: "peserta", invite_code: inviteCode }),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) {
      setNewEmail("");
      loadAll();
    }
  }

  async function simpanSoal(e) {
    e.preventDefault();
    const isEdit = editingId !== null;
    const url = isEdit
      ? `${API_BASE}/admin.php?action=update_question`
      : `${API_BASE}/admin.php?action=add_question`;

    const payload = {
      ...(isEdit ? { id: editingId } : { source: "manual" }),
      topic_id: Number(topicId),
      difficulty: 1,
      question_text: qText,
      options: { A: optA, B: optB, C: optC, D: optD },
      correct_option: correct,
      explanation,
    };

    const res = await fetch(url, {
      method: isEdit ? "PUT" : "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) {
      resetFormSoal();
      loadAll();
    }
  }

  async function hapusSoal(id) {
    const res = await fetch(`${API_BASE}/admin.php?action=delete_question&id=${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) {
      if (editingId === id) resetFormSoal();
      loadAll();
    }
  }

  async function generateSoalAI() {
    const labelTopik = {
      1: "TIU - Numerik Dasar",
      2: "TWK - Pilar Negara & PKN",
      3: "SAINS - Fisika & Kimia Dasar",
      4: "PSIKOLOGI - Logika & Analogi",
      5: "TKP - Tes Karakteristik Pribadi",
    }[Number(topicId)] || "TWK - Pilar Negara & PKN";

    setLoadingAi(true);
    setMsg("Sedang meminta 3 soal baru dari AI Gemini...");
    try {
      const res = await fetch(`${API_BASE}/ai_generate.php`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ topic_id: Number(topicId), topic_title: labelTopik }),
      });
      const json = await res.json();
      setMsg(json.message);
      if (json.success) loadAll();
    } catch {
      setMsg("Gagal terhubung ke ai_generate.php.");
    } finally {
      setLoadingAi(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className={cardCls}>
        <h2 className="text-xl font-extrabold">🛠️ Ruang Admin</h2>
        <p className={mutedCls}>
          Total Peserta: <strong>{summary.total_users}</strong> · Total Bank Soal:{" "}
          <strong>{summary.total_questions}</strong>
        </p>

        {/* Input Token Admin */}
        <div className="mt-3 flex flex-col sm:flex-row gap-2">
          <input
            className="flex-1 rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-slate-800 outline-none focus:border-lime-500"
            type="password"
            placeholder="Masukkan Token Admin (contoh: otakin-rahasia-2026)"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <button
            type="button"
            onClick={() => loadAll(token)}
            className="rounded-xl bg-[#58CC02] px-4 py-2 font-extrabold text-white cursor-pointer"
          >
            Buka Akses
          </button>
        </div>

        {msg && <div className="mt-3 rounded-xl bg-green-100 p-2.5 text-sm text-green-800">{msg}</div>}
      </div>

      {/* Undang Email Baru */}
      <div className={cardCls}>
        <h3 className="font-extrabold mb-2">Undang Email Baru (Allowlist)</h3>
        <form onSubmit={tambahEmail}>
          <input className={inputCls} type="email" placeholder="email.teman@gmail.com" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
          <input className={inputCls} type="text" placeholder="Kode undangan" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} required />
          <button type="submit" className="w-full rounded-xl bg-[#58CC02] py-2.5 font-extrabold text-white cursor-pointer">
            + Tambah ke Daftar Tamu
          </button>
        </form>
        <div className="mt-3 space-y-1 text-sm">
          {summary.allowed_emails.map((a) => (
            <div key={a.id} className="flex justify-between border-b border-slate-200 py-1">
              <span>{a.email}</span>
              <span className={mutedCls}>{a.role} · {a.invite_code}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tambah / Edit Soal */}
      <div className={cardCls}>
        <h3 className="font-extrabold mb-2">
          {editingId ? `Edit Soal #${editingId}` : "Tambah Soal Baru"}
        </h3>
        <form onSubmit={simpanSoal}>
          <select className={inputCls} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
            <option value={1}>TIU - Numerik Dasar</option>
            <option value={2}>TWK - Pilar Negara & PKN</option>
            <option value={3}>SAINS - Fisika & Kimia Dasar</option>
            <option value={4}>PSIKOLOGI - Logika & Analogi</option>
            <option value={5}>TKP - Tes Karakteristik Pribadi</option>
          </select>
          {!editingId && (
            <button
              type="button"
              disabled={loadingAi}
              onClick={generateSoalAI}
              className="w-full mb-3 rounded-xl bg-purple-600 py-2.5 font-extrabold text-white cursor-pointer disabled:opacity-60"
            >
              {loadingAi ? "⏳ Sedang membuat soal..." : "✨ Buat 3 Soal Otomatis (AI Gemini)"}
            </button>
          )}
          <input className={inputCls} placeholder="Tulis pertanyaan..." value={qText} onChange={(e) => setQText(e.target.value)} required />
          <input className={inputCls} placeholder="Pilihan A" value={optA} onChange={(e) => setOptA(e.target.value)} required />
          <input className={inputCls} placeholder="Pilihan B" value={optB} onChange={(e) => setOptB(e.target.value)} required />
          <input className={inputCls} placeholder="Pilihan C" value={optC} onChange={(e) => setOptC(e.target.value)} required />
          <input className={inputCls} placeholder="Pilihan D" value={optD} onChange={(e) => setOptD(e.target.value)} required />
          <select className={inputCls} value={correct} onChange={(e) => setCorrect(e.target.value)}>
            <option value="A">Kunci: A</option>
            <option value="B">Kunci: B</option>
            <option value="C">Kunci: C</option>
            <option value="D">Kunci: D</option>
          </select>
          <input className={inputCls} placeholder="Pembahasan singkat & gampang" value={explanation} onChange={(e) => setExplanation(e.target.value)} required />
          <button type="submit" className="w-full rounded-xl bg-[#1CB0F6] py-2.5 font-extrabold text-white cursor-pointer">
            {editingId ? "💾 Simpan Perubahan Soal" : "+ Simpan Soal"}
          </button>
          {editingId && (
            <button type="button" onClick={resetFormSoal} className={btnGray}>
              Batal Edit
            </button>
          )}
        </form>
      </div>

      {/* Daftar Bank Soal, Edit & Hapus */}
      <div className={cardCls}>
        <h3 className="font-extrabold mb-2">Daftar Bank Soal ({questionsList.length})</h3>
        {questionsList.length === 0 ? (
          <p className={mutedCls}>Masukkan Token Admin lalu klik "Buka Akses" untuk melihat soal.</p>
        ) : (
          <div className="space-y-2 text-sm">
            {questionsList.map((q) => (
              <div key={q.id} className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2">
                <div>
                  <p className="font-semibold">#{q.id} {q.question_text}</p>
                  <p className={mutedCls}>Kunci: {q.correct_option} · Sumber: {q.source}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => mulaiEdit(q)}
                    className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => hapusSoal(q.id)}
                    className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700 cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <button className={btnGray} onClick={onBack}>Kembali ke Peta</button>
      </div>
    </div>
  );
}
