import { useEffect, useState } from "react";

const API_BASE =
  window.location.hostname === "localhost"
    ? "http://localhost:8000/backend/api"
    : "/backend/api";

export default function AdminPanel({ onBack, cardCls, inputCls, mutedCls, btnGray }) {
  const [token, setToken] = useState(() => sessionStorage.getItem("otakin_admin_token") || "");
  const [tab, setTab] = useState("questions"); // questions | topics | allowlist | users
  const [summary, setSummary] = useState({
    total_users: 0,
    total_questions: 0,
    total_topics: 0,
    allowed_emails: [],
  });
  const [questionsList, setQuestionsList] = useState([]);
  const [topicsList, setTopicsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [msg, setMsg] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  // Form undang tamu
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("peserta");
  const [inviteCode, setInviteCode] = useState("OTAKIN-2026");

  // Form topik / dunia belajar
  const [editingTopicId, setEditingTopicId] = useState(null);
  const [tCategory, setTCategory] = useState("TIU");
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tOrder, setTOrder] = useState(1);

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

  async function loadAll(activeToken = token) {
    if (!activeToken.trim()) return;
    try {
      const headers = { Authorization: `Bearer ${activeToken.trim()}` };
      const [resSum, resQ, resT, resU] = await Promise.all([
        fetch(`${API_BASE}/admin.php?action=summary`, { headers }),
        fetch(`${API_BASE}/admin.php?action=questions`, { headers }),
        fetch(`${API_BASE}/admin.php?action=topics`, { headers }),
        fetch(`${API_BASE}/admin.php?action=users`, { headers }),
      ]);
      const [jsonSum, jsonQ, jsonT, jsonU] = await Promise.all([
        resSum.json(),
        resQ.json(),
        resT.json(),
        resU.json(),
      ]);

      if (jsonSum.success) {
        setSummary(jsonSum.data);
        sessionStorage.setItem("otakin_admin_token", activeToken.trim());
      } else {
        setMsg(jsonSum.message);
        return;
      }

      if (jsonQ.success) setQuestionsList(jsonQ.data || []);
      if (jsonT.success) setTopicsList(jsonT.data || []);
      if (jsonU.success) setUsersList(jsonU.data || []);
    } catch {
      setMsg("Gagal mengambil data admin. Pastikan server PHP menyala.");
    }
  }

  useEffect(() => {
    if (token) loadAll(token);
  }, []);

  // ===== BANK SOAL =====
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

  function mulaiEditSoal(q) {
    let opts = q.options || {};
    if (typeof opts === "string") {
      try { opts = JSON.parse(opts); } catch { opts = {}; }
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

  async function simpanSoal(e) {
    e.preventDefault();
    const isEdit = editingId !== null;
    const url = isEdit
      ? `${API_BASE}/admin.php?action=update_question`
      : `${API_BASE}/admin.php?action=add_question`;

    const res = await fetch(url, {
      method: isEdit ? "PUT" : "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        ...(isEdit ? { id: editingId } : { source: "manual" }),
        topic_id: Number(topicId),
        difficulty: 1,
        question_text: qText,
        options: { A: optA, B: optB, C: optC, D: optD },
        correct_option: correct,
        explanation,
      }),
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
    const topikObj = topicsList.find((t) => Number(t.id) === Number(topicId));
    const labelTopik = topikObj
      ? `${topikObj.category} - ${topikObj.title}`
      : "TWK - Pilar Negara & PKN";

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

  // ===== TOPIK / DUNIA =====
  function resetFormTopik() {
    setEditingTopicId(null);
    setTCategory("TIU");
    setTTitle("");
    setTDesc("");
    setTOrder(topicsList.length + 1);
  }

  function mulaiEditTopik(t) {
    setEditingTopicId(t.id);
    setTCategory(t.category);
    setTTitle(t.title);
    setTDesc(t.description || "");
    setTOrder(Number(t.map_order || 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function simpanTopik(e) {
    e.preventDefault();
    const isEdit = editingTopicId !== null;
    const url = isEdit
      ? `${API_BASE}/admin.php?action=update_topic`
      : `${API_BASE}/admin.php?action=add_topic`;

    const res = await fetch(url, {
      method: isEdit ? "PUT" : "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        ...(isEdit ? { id: editingTopicId } : {}),
        category: tCategory,
        title: tTitle,
        description: tDesc,
        map_order: Number(tOrder),
        is_active: 1,
      }),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) {
      resetFormTopik();
      loadAll();
    }
  }

  async function hapusTopik(id) {
    if (!window.confirm("Hapus topik ini? Semua soal di dalam topik ini ikut terhapus.")) return;
    const res = await fetch(`${API_BASE}/admin.php?action=delete_topic&id=${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) loadAll();
  }

  // ===== TAMU UNDANGAN (ALLOWLIST) =====
  async function tambahEmail(e) {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/admin.php?action=add_email`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ email: newEmail, role: newRole, invite_code: inviteCode }),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) {
      setNewEmail("");
      loadAll();
    }
  }

  async function toggleEmail(a) {
    const res = await fetch(`${API_BASE}/admin.php?action=toggle_email`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id: a.id, is_active: Number(a.is_active) === 1 ? 0 : 1 }),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) loadAll();
  }

  async function hapusEmail(id) {
    const res = await fetch(`${API_BASE}/admin.php?action=delete_email&id=${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) loadAll();
  }

  // ===== PESERTA (USERS) =====
  async function resetXpPeserta(id) {
    if (!window.confirm("Reset XP & Streak peserta ini ke 0?")) return;
    const res = await fetch(`${API_BASE}/admin.php?action=reset_user_xp`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id }),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) loadAll();
  }

  async function hapusPeserta(id) {
    if (!window.confirm("Hapus akun peserta ini dari database?")) return;
    const res = await fetch(`${API_BASE}/admin.php?action=delete_user&id=${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) loadAll();
  }

  const tabBtn = (id, label) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-extrabold cursor-pointer transition ${
        tab === id
          ? "bg-[#1CB0F6] text-white shadow-sm"
          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
      }`}
    >
      {label}
    </button>
  );

  const linkPeserta = window.location.origin;

  return (
    <div className="space-y-4">
      {/* Header Dashboard Admin */}
      <div className={cardCls}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-extrabold text-purple-700 mb-1">
              PORTAL KHUSUS ADMIN
            </span>
            <h2 className="text-2xl font-extrabold">🛠️ Dashboard OtakinCPNS</h2>
          </div>
          <a
            href={linkPeserta}
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-200"
          >
            ↗ Buka Tampilan Peserta
          </a>
        </div>

        {/* Kartu Ringkasan */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-3 text-center">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <p className="text-xs text-slate-500 font-bold">Peserta</p>
            <p className="text-xl font-extrabold text-sky-600">{summary.total_users}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <p className="text-xs text-slate-500 font-bold">Bank Soal</p>
            <p className="text-xl font-extrabold text-lime-600">{summary.total_questions}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <p className="text-xs text-slate-500 font-bold">Topik</p>
            <p className="text-xl font-extrabold text-purple-600">{summary.total_topics || topicsList.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
            <p className="text-xs text-slate-500 font-bold">Tamu</p>
            <p className="text-xl font-extrabold text-amber-600">{summary.allowed_emails.length}</p>
          </div>
        </div>

        {/* Input Token Admin */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            className="flex-1 rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-slate-800 outline-none focus:border-lime-500"
            type="password"
            placeholder="Masukkan Token Admin..."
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

        {/* Navigasi Tab */}
        <div className="flex flex-wrap gap-2 mt-4">
          {tabBtn("questions", "📝 Bank Soal")}
          {tabBtn("topics", "🗺️ Topik / Dunia")}
          {tabBtn("allowlist", "🎟️ Tamu Undangan")}
          {tabBtn("users", "👥 Peserta")}
        </div>
      </div>

      {/* TAB 1: BANK SOAL */}
      {tab === "questions" && (
        <div className="space-y-4">
          <div className={cardCls}>
            <h3 className="font-extrabold mb-2">
              {editingId ? `Edit Soal #${editingId}` : "Tambah Soal Baru"}
            </h3>
            <form onSubmit={simpanSoal}>
              <select className={inputCls} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                {topicsList.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.category} - {t.title}
                  </option>
                ))}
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
                      <button type="button" onClick={() => mulaiEditSoal(q)} className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 cursor-pointer">Edit</button>
                      <button type="button" onClick={() => hapusSoal(q.id)} className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700 cursor-pointer">Hapus</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: TOPIK / DUNIA BELAJAR */}
      {tab === "topics" && (
        <div className="space-y-4">
          <div className={cardCls}>
            <h3 className="font-extrabold mb-2">
              {editingTopicId ? `Edit Topik #${editingTopicId}` : "Tambah Topik Baru"}
            </h3>
            <form onSubmit={simpanTopik}>
              <select className={inputCls} value={tCategory} onChange={(e) => setTCategory(e.target.value)}>
                <option value="TIU">TIU</option>
                <option value="TWK">TWK</option>
                <option value="TKP">TKP</option>
                <option value="SAINS">SAINS</option>
                <option value="PSIKOLOGI">PSIKOLOGI</option>
              </select>
              <input className={inputCls} placeholder="Judul topik (misal: Figural & Deret)" value={tTitle} onChange={(e) => setTTitle(e.target.value)} required />
              <input className={inputCls} placeholder="Deskripsi singkat" value={tDesc} onChange={(e) => setTDesc(e.target.value)} />
              <input className={inputCls} type="number" placeholder="Urutan tampil" value={tOrder} onChange={(e) => setTOrder(e.target.value)} />
              <button type="submit" className="w-full rounded-xl bg-[#1CB0F6] py-2.5 font-extrabold text-white cursor-pointer">
                {editingTopicId ? "💾 Simpan Perubahan Topik" : "+ Tambah Topik"}
              </button>
              {editingTopicId && (
                <button type="button" onClick={resetFormTopik} className={btnGray}>Batal Edit</button>
              )}
            </form>
          </div>

          <div className={cardCls}>
            <h3 className="font-extrabold mb-2">Daftar Topik ({topicsList.length})</h3>
            <div className="space-y-2 text-sm">
              {topicsList.map((t) => (
                <div key={t.id} className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2">
                  <div>
                    <p className="font-semibold">
                      #{t.map_order} {t.category} — {t.title}
                    </p>
                    <p className={mutedCls}>{t.description}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button type="button" onClick={() => mulaiEditTopik(t)} className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 cursor-pointer">Edit</button>
                    <button type="button" onClick={() => hapusTopik(t.id)} className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700 cursor-pointer">Hapus</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TAMU UNDANGAN */}
      {tab === "allowlist" && (
        <div className={cardCls}>
          <h3 className="font-extrabold mb-2">Kelola Tamu Undangan (Allowlist)</h3>
          <form onSubmit={tambahEmail}>
            <input className={inputCls} type="email" placeholder="email.teman@gmail.com" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
            <select className={inputCls} value={newRole} onChange={(e) => setNewRole(e.target.value)}>
              <option value="peserta">Role: Peserta</option>
              <option value="admin">Role: Admin</option>
            </select>
            <input className={inputCls} type="text" placeholder="Kode undangan" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} required />
            <button type="submit" className="w-full rounded-xl bg-[#58CC02] py-2.5 font-extrabold text-white cursor-pointer">
              + Tambah ke Daftar Tamu
            </button>
          </form>
          <div className="mt-4 space-y-2 text-sm">
            {summary.allowed_emails.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <div>
                  <p className="font-semibold">{a.email}</p>
                  <p className={mutedCls}>
                    {a.role} · {a.invite_code} ·{" "}
                    <span className={Number(a.is_active) === 1 ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
                      {Number(a.is_active) === 1 ? "Aktif" : "Nonaktif"}
                    </span>
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => toggleEmail(a)} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 cursor-pointer">
                    {Number(a.is_active) === 1 ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                  <button type="button" onClick={() => hapusEmail(a.id)} className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700 cursor-pointer">
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PESERTA */}
      {tab === "users" && (
        <div className={cardCls}>
          <h3 className="font-extrabold mb-2">Daftar Peserta ({usersList.length})</h3>
          {usersList.length === 0 ? (
            <p className={mutedCls}>Belum ada peserta terdaftar.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {usersList.map((u) => (
                <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <div>
                    <p className="font-semibold">{u.full_name} <span className={mutedCls}>({u.email})</span></p>
                    <p className={mutedCls}>⚡ {u.total_xp} XP · 🔥 {u.streak_days} hari · {u.role}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => resetXpPeserta(u.id)} className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 cursor-pointer">
                      Reset XP
                    </button>
                    <button type="button" onClick={() => hapusPeserta(u.id)} className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700 cursor-pointer">
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
