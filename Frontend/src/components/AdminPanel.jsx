import { useEffect, useState } from "react";
import { exportToCsv } from "../utils/exportCsv";
import BulkImportQuestionsCard from "./BulkImportQuestionsCard";

const API_BASE =
  window.location.hostname === "localhost"
    ? "http://localhost:8000/backend/api"
    : "/backend/api";

export default function AdminPanel({ onBack, cardCls, inputCls, mutedCls, btnGray }) {
  const [token, setToken] = useState(() => sessionStorage.getItem("otakin_admin_token") || "");
  const [tab, setTab] = useState("questions"); // questions | topics | allowlist | users | sessions | settings
  const [summary, setSummary] = useState({
    total_users: 0,
    total_questions: 0,
    total_topics: 0,
    total_sessions: 0,
    allowed_emails: [],
  });
  const [questionsList, setQuestionsList] = useState([]);
  const [topicsList, setTopicsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [sessionsList, setSessionsList] = useState([]);
  const [settingsList, setSettingsList] = useState([]);
  const [userSearch, setUserSearch] = useState("");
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

  // Form soal baru / edit soal (mendukung 5 pilihan A–E)
  const [editingId, setEditingId] = useState(null);
  const [topicId, setTopicId] = useState(2);
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [optE, setOptE] = useState("");
  const [correct, setCorrect] = useState("A");
  const [explanation, setExplanation] = useState("");

  // Form pengaturan sistem (app_settings)
  const [settingKey, setSettingKey] = useState("");
  const [settingVal, setSettingVal] = useState("");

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
      const [resSum, resQ, resT, resU, resS, resSet] = await Promise.all([
        fetch(`${API_BASE}/admin.php?action=summary`, { headers }),
        fetch(`${API_BASE}/admin.php?action=questions`, { headers }),
        fetch(`${API_BASE}/admin.php?action=topics`, { headers }),
        fetch(`${API_BASE}/admin.php?action=users`, { headers }),
        fetch(`${API_BASE}/admin.php?action=exam_sessions`, { headers }),
        fetch(`${API_BASE}/admin.php?action=settings`, { headers }),
      ]);
      const [jsonSum, jsonQ, jsonT, jsonU, jsonS, jsonSet] = await Promise.all([
        resSum.json(),
        resQ.json(),
        resT.json(),
        resU.json(),
        resS.json().catch(() => ({ success: false, data: [] })),
        resSet.json().catch(() => ({ success: false, data: [] })),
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
      if (jsonS.success) setSessionsList(jsonS.data || []);
      if (jsonSet.success) setSettingsList(jsonSet.data || []);
    } catch {
      setMsg("Gagal mengambil data admin. Pastikan server PHP menyala.");
    }
  }

  useEffect(() => {
    if (token) loadAll(token);
  }, []);

  // ===== EXPORT CSV =====
  function handleExportUsersCsv() {
    if (filteredUsers.length === 0) return;
    const headers = ["ID", "Nama Lengkap", "NIK", "Email", "Role", "Status", "Total XP", "Streak (Hari)", "Terakhir Belajar"];
    const rows = filteredUsers.map((u) => [
      u.id,
      u.full_name || "",
      u.nik || "",
      u.email || "",
      u.role || "peserta",
      Number(u.is_active ?? 1) === 1 ? "Aktif" : "Nonaktif",
      u.total_xp || 0,
      u.streak_days || 0,
      u.last_study_date || "",
    ]);
    exportToCsv(`otakincpns-peserta-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  }

  function handleExportSessionsCsv() {
    if (sessionsList.length === 0) return;
    const headers = ["ID Sesi", "Nama Peserta", "Paket", "Kategori", "Level", "Skor", "Maks", "Akurasi (%)", "Status", "Waktu"];
    const rows = sessionsList.map((s) => [
      s.id,
      s.full_name || `User #${s.user_id}`,
      s.paket || "",
      s.category || "",
      s.level || "netral",
      s.score || 0,
      s.max_score || 0,
      s.accuracy || 0,
      Number(s.is_passed) === 1 ? "Lulus" : "Belum",
      s.created_at || "",
    ]);
    exportToCsv(`otakincpns-sesi-ujian-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  }

  // ===== BANK SOAL =====
  function resetFormSoal() {
    setEditingId(null);
    setQText("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setOptE("");
    setCorrect("A");
    setExplanation("");
  }

  function mulaiEditSoal(q) {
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
    setOptE(opts.E || "");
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

    const optionsPayload = { A: optA, B: optB, C: optC, D: optD };
    if (optE.trim() !== "") optionsPayload.E = optE.trim();

    const res = await fetch(url, {
      method: isEdit ? "PUT" : "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        ...(isEdit ? { id: editingId } : { source: "manual" }),
        topic_id: Number(topicId),
        difficulty: 1,
        question_text: qText,
        options: optionsPayload,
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

  // ===== PESERTA (USERS) + AKTIF/NONAKTIF =====
  async function toggleAktifPeserta(u) {
    const nextStatus = Number(u.is_active ?? 1) === 1 ? 0 : 1;
    const res = await fetch(`${API_BASE}/admin.php?action=toggle_user_active`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id: u.id, is_active: nextStatus }),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) loadAll();
  }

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

  // ===== PENGATURAN SISTEM (APP_SETTINGS) =====
  async function simpanSetting(e, keyOverride, valOverride) {
    if (e) e.preventDefault();
    const k = (keyOverride ?? settingKey).trim();
    const v = String(valOverride ?? settingVal).trim();
    if (!k) return;

    const res = await fetch(`${API_BASE}/admin.php?action=update_setting`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ setting_key: k, setting_value: v }),
    });
    const json = await res.json();
    setMsg(json.message);
    if (json.success) {
      if (!keyOverride) {
        setSettingKey("");
        setSettingVal("");
      }
      loadAll();
    }
  }

  const filteredUsers = usersList.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      String(u.full_name || "").toLowerCase().includes(q) ||
      String(u.email || "").toLowerCase().includes(q) ||
      String(u.nik || "").toLowerCase().includes(q)
    );
  });

  const tabBtn = (id, label) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-extrabold cursor-pointer transition ${
        tab === id
          ? "bg-[#1CB0F6] text-white shadow-sm"
          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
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
            <span className="inline-block rounded-full bg-purple-100 dark:bg-purple-950/60 px-2.5 py-0.5 text-xs font-extrabold text-purple-700 dark:text-purple-300 mb-1">
              PORTAL SUPER ADMIN
            </span>
            <h2 className="text-2xl font-extrabold">🛠️ Dashboard OtakinCPNS</h2>
          </div>
          <a
            href={linkPeserta}
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            ↗ Buka Tampilan Peserta
          </a>
        </div>

        {/* Kartu Ringkasan Global */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 my-3 text-center">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Peserta</p>
            <p className="text-xl font-extrabold text-sky-600">{summary.total_users}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Bank Soal</p>
            <p className="text-xl font-extrabold text-lime-600">{summary.total_questions}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Topik</p>
            <p className="text-xl font-extrabold text-purple-600">{summary.total_topics || topicsList.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Sesi Ujian</p>
            <p className="text-xl font-extrabold text-emerald-600">{summary.total_sessions ?? sessionsList.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-2.5 col-span-2 sm:col-span-1">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Tamu</p>
            <p className="text-xl font-extrabold text-amber-600">{summary.allowed_emails?.length || 0}</p>
          </div>
        </div>

        {/* Input Token Admin */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            className="flex-1 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-800 dark:text-white outline-none focus:border-lime-500"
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

        {msg && (
          <div className="mt-3 rounded-xl bg-green-100 dark:bg-green-950/60 p-2.5 text-sm text-green-800 dark:text-green-300">
            {msg}
          </div>
        )}

        {/* Navigasi Tab Super Admin */}
        <div className="flex flex-wrap gap-2 mt-4">
          {tabBtn("questions", "📝 Bank Soal")}
          {tabBtn("topics", "🗺️ Topik / Dunia")}
          {tabBtn("users", "👥 Peserta")}
          {tabBtn("sessions", "📊 Riwayat Ujian")}
          {tabBtn("settings", "⚙️ Aturan Sistem")}
          {tabBtn("allowlist", "🎟️ Tamu Undangan")}
        </div>
      </div>

      {/* TAB 1: BANK SOAL */}
      {tab === "questions" && (
        <div className="space-y-4">
          <BulkImportQuestionsCard
            apiBase={API_BASE}
            token={token}
            topicsList={topicsList}
            onImported={() => loadAll(token)}
          />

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
              <input className={inputCls} placeholder="Pilihan E (opsional, standar CAT 5 opsi)" value={optE} onChange={(e) => setOptE(e.target.value)} />
              <select className={inputCls} value={correct} onChange={(e) => setCorrect(e.target.value)}>
                <option value="A">Kunci: A</option>
                <option value="B">Kunci: B</option>
                <option value="C">Kunci: C</option>
                <option value="D">Kunci: D</option>
                <option value="E">Kunci: E</option>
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
                  <div key={q.id} className="flex items-start justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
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
                <div key={t.id} className="flex items-start justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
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

      {/* TAB 3: PESERTA + EXPORT CSV */}
      {tab === "users" && (
        <div className={cardCls}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <h3 className="font-extrabold">Daftar Peserta ({filteredUsers.length})</h3>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="Cari nama, NIK, atau email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="sm:w-56 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                disabled={filteredUsers.length === 0}
                onClick={handleExportUsersCsv}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                📥 Export CSV
              </button>
            </div>
          </div>
          {filteredUsers.length === 0 ? (
            <p className={mutedCls}>Belum ada peserta terdaftar.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {filteredUsers.map((u) => {
                const aktif = Number(u.is_active ?? 1) === 1;
                return (
                  <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">
                          {u.full_name}{" "}
                          <span className={mutedCls}>({u.nik || u.email || "-"})</span>
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            aktif
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                          }`}
                        >
                          {aktif ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>
                      <p className={mutedCls}>
                        ⚡ {u.total_xp} XP · 🔥 {u.streak_days} hari · {u.role}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleAktifPeserta(u)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          aktif
                            ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {aktif ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      <button type="button" onClick={() => resetXpPeserta(u.id)} className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 cursor-pointer">
                        Reset XP
                      </button>
                      <button type="button" onClick={() => hapusPeserta(u.id)} className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700 cursor-pointer">
                        Hapus
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: RIWAYAT SESI UJIAN PESERTA + EXPORT CSV */}
      {tab === "sessions" && (
        <div className={cardCls}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-extrabold">Monitor Sesi Ujian Peserta ({sessionsList.length})</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={sessionsList.length === 0}
                onClick={handleExportSessionsCsv}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                📥 Export CSV
              </button>
              <button
                type="button"
                onClick={() => loadAll()}
                className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                ↻ Refresh
              </button>
            </div>
          </div>
          {sessionsList.length === 0 ? (
            <p className={mutedCls}>Belum ada sesi ujian yang tercatat di server.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {sessionsList.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3"
                >
                  <div>
                    <p className="font-bold">
                      {s.full_name || `User #${s.user_id}`}{" "}
                      <span className={mutedCls}>· {s.paket}</span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {s.category} · Level {s.level || "netral"} · {s.created_at}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-extrabold">
                      {s.score}/{s.max_score} ({s.accuracy}%)
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        Number(s.is_passed) === 1
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      }`}
                    >
                      {Number(s.is_passed) === 1 ? "Lulus" : "Belum"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PENGATURAN ATURAN SISTEM (APP_SETTINGS) */}
      {tab === "settings" && (
        <div className="space-y-4">
          <div className={cardCls}>
            <h3 className="font-extrabold mb-2">Tambah / Ubah Aturan Sistem</h3>
            <form onSubmit={simpanSetting}>
              <input
                className={inputCls}
                placeholder="Nama kunci (contoh: passing_grade_twk / banner_info)"
                value={settingKey}
                onChange={(e) => setSettingKey(e.target.value)}
                required
              />
              <input
                className={inputCls}
                placeholder="Nilai pengaturan (contoh: 65)"
                value={settingVal}
                onChange={(e) => setSettingVal(e.target.value)}
                required
              />
              <button type="submit" className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 font-extrabold text-white cursor-pointer">
                💾 Simpan Pengaturan
              </button>
            </form>
          </div>

          <div className={cardCls}>
            <h3 className="font-extrabold mb-2">Daftar Pengaturan Aktif ({settingsList.length})</h3>
            {settingsList.length === 0 ? (
              <p className={mutedCls}>Belum ada data di tabel app_settings.</p>
            ) : (
              <div className="space-y-2 text-sm">
                {settingsList.map((st) => (
                  <div
                    key={st.setting_key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3"
                  >
                    <div>
                      <p className="font-bold">{st.setting_key}</p>
                      <p className={mutedCls}>Nilai: {st.setting_value}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSettingKey(st.setting_key);
                        setSettingVal(st.setting_value || "");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="rounded-lg bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: TAMU UNDANGAN */}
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
            {(summary.allowed_emails || []).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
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
                  <button type="button" onClick={() => toggleEmail(a)} className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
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
    </div>
  );
}
