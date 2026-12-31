import { useEffect, useState } from "react";
import { buatPaketUjian } from "./utils/proceduralGen";
import AdminPanel from "./components/AdminPanel";

const API_BASE =
  window.location.hostname === "localhost"
    ? "http://localhost:8000/backend/api"
    : "/backend/api";

// Efek suara ringan (0 file MP3)
function mainkanSuara(jenis) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (jenis === "benar") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (jenis === "salah") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(160, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
      osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc.start();
      osc.stop(ctx.currentTime + 0.55);
    }
  } catch {
    // Abaikan jika browser memblokir audio otomatis
  }
}

function getLevelInfo(xp = 0) {
  if (xp >= 500) return { nama: "Legend ASN", emoji: "👑", target: 1000 };
  if (xp >= 250) return { nama: "Siap NIP", emoji: "🚀", target: 500 };
  if (xp >= 100) return { nama: "Pejuang CPNS", emoji: "🔥", target: 250 };
  return { nama: "Pemula", emoji: "🌱", target: 100 };
}

function formatWaktu(detik) {
  const m = String(Math.floor(detik / 60)).padStart(2, "0");
  const s = String(detik % 60).padStart(2, "0");
  return `${m}:${s}`;
}

// Render visual SVG untuk soal TIU Figural
function FiguralView({ figural }) {
  if (!figural) return null;

  const polygonPoints = (sides) => {
    const cx = 32;
    const cy = 32;
    const r = 20;
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const angle = (Math.PI * 2 * i) / sides - Math.PI / 2;
      pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  return (
    <div className="my-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-indigo-200 bg-indigo-50 p-3">
      {figural.seq.map((val, idx) => (
        <div
          key={idx}
          className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-indigo-300 bg-white shadow-sm"
        >
          {figural.type === "sides" && (
            <svg viewBox="0 0 64 64" className="h-12 w-12">
              <polygon points={polygonPoints(val)} fill="#58CC02" stroke="#3b8f00" strokeWidth="3" />
            </svg>
          )}
          {figural.type === "arrow" && (
            <svg
              viewBox="0 0 64 64"
              className="h-12 w-12"
              style={{ transform: `rotate(${val}deg)` }}
            >
              <path d="M32 10 L48 30 H38 V52 H26 V30 H16 Z" fill="#1CB0F6" />
            </svg>
          )}
          {figural.type === "dots" && (
            <div className="grid grid-cols-3 gap-1 p-1">
              {Array.from({ length: val }).map((_, d) => (
                <span key={d} className="h-2.5 w-2.5 rounded-full bg-purple-600" />
              ))}
            </div>
          )}
          {figural.type === "color" && (
            <div
              className={`h-10 w-10 rounded-lg border-2 ${
                val === "hijau"
                  ? "bg-[#58CC02] border-green-700"
                  : "bg-[#1CB0F6] border-sky-700"
              }`}
            />
          )}
        </div>
      ))}
      <div className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-dashed border-indigo-400 bg-white text-2xl font-extrabold text-indigo-500">
        ?
      </div>
    </div>
  );
}

// Ringkasan kategori untuk Laporan Cetak Skor
function hitungRekapSkor(questions, answersMap) {
  const rekap = {
    TWK: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    TIU: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    TKP: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    SKB: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    SAINS: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
  };
  let totalBenar = 0;
  let totalSkor = 0;
  let totalMaks = 0;

  questions.forEach((q, idx) => {
    const sub =
      q.sub_category ||
      (q.topic_id === 2 ? "TWK" : q.topic_id === 3 ? "SAINS" : q.topic_id === 5 ? "TKP" : "TIU");
    let group = "TIU";
    if (sub.startsWith("TWK")) group = "TWK";
    else if (sub.startsWith("TKP")) group = "TKP";
    else if (sub.startsWith("SKB")) group = "SKB";
    else if (sub.startsWith("SAINS")) group = "SAINS";

    const picked = answersMap[idx];
    const isCorrect = picked === q.correct_option;
    const poin = q.scores
      ? (picked ? q.scores[picked] || 0 : 0)
      : isCorrect
      ? 5
      : 0;

    rekap[group].jumlah += 1;
    rekap[group].maks += 5;
    rekap[group].skor += poin;
    if (isCorrect) {
      rekap[group].benar += 1;
      totalBenar += 1;
    }
    totalSkor += poin;
    totalMaks += 5;
  });

  return { rekap, totalBenar, totalSkor, totalMaks };
}

export default function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("otakin_user") || "null")
  );
  const [page, setPage] = useState(() =>
    window.location.hash === "#admin" ? "admin" : "map"
  );
  const [menuOpen, setMenuOpen] = useState(false);

  // Preferensi & aksesibilitas
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [catMode, setCatMode] = useState(false);
  const [jumlahSoal, setJumlahSoal] = useState(5);
  const [installPrompt, setInstallPrompt] = useState(null);

  // Form login
  const [email, setEmail] = useState("admin.kamu@gmail.com");
  const [fullName, setFullName] = useState("Indra");
  const [inviteCode, setInviteCode] = useState("OTAKIN-2026");
  const [simNik, setSimNik] = useState("");
  const [loginError, setLoginError] = useState("");

  // Kuis, jawaban map (untuk navigasi CAT & cetak skor), ranking
  const [questions, setQuestions] = useState([]);
  const [answersMap, setAnswersMap] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(null);
  const [roundXp, setRoundXp] = useState(0);
  const [syncMsg, setSyncMsg] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const [topics, setTopics] = useState([]);
  const [activeTopicTitle, setActiveTopicTitle] = useState("Campuran Acak");
  const [lastMode, setLastMode] = useState("campuran");

  function bacaTeks(teks) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = "id-ID";
    window.speechSynthesis.speak(u);
  }

  async function pasangPwa() {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    setMenuOpen(false);
  }

  async function kirimAutoSync(itemJawaban) {
    const queue = JSON.parse(localStorage.getItem("otakin_queue") || "[]");
    queue.push(itemJawaban);
    localStorage.setItem("otakin_queue", JSON.stringify(queue));

    if (!navigator.onLine || !user) {
      setSyncMsg("Tersimpan lokal (menunggu sinyal untuk sinkronisasi otomatis).");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/sync.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id, attempts: queue }),
      });
      const json = await res.json();
      if (json.success) {
        localStorage.removeItem("otakin_queue");
        if (json.data?.user) {
          const updated = { ...user, ...json.data.user };
          setUser(updated);
          localStorage.setItem("otakin_user", JSON.stringify(updated));
        }
        setSyncMsg(`Auto-sync sukses (+${json.data.earned_xp} XP).`);
      }
    } catch {
      setSyncMsg("Disimpan lokal dulu, akan dikirim otomatis nanti.");
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch(`${API_BASE}/auth.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          full_name: fullName,
          invite_code: inviteCode,
          simulasi_nik: simNik,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setLoginError(json.message);
        return;
      }
      setUser(json.data);
      localStorage.setItem("otakin_user", JSON.stringify(json.data));
      setPage(window.location.hash === "#admin" ? "admin" : "map");
    } catch {
      setLoginError(
        "Tidak bisa terhubung ke server PHP. Pastikan localhost:8000 masih jalan."
      );
    }
  }

  function resetStateRonde(jml) {
    setQIndex(0);
    setAnswersMap({});
    setRoundXp(0);
    setStartTime(Date.now());
    const detikPerJumlah = jml === 30 ? 1200 : jml === 15 ? 600 : 180;
    setTimeLeft(catMode ? detikPerJumlah : null);
    setSyncMsg("");
  }

  function mulaiPaket(mode, label, jml = jumlahSoal) {
    setLastMode(mode);
    setActiveTopicTitle(label);
    const list = buatPaketUjian(mode, jml);
    setQuestions(list);
    resetStateRonde(list.length);
    setPage("quiz");
  }

  async function mulaiTopik(topic) {
    setLastMode("campuran");
    setActiveTopicTitle(`${topic.category} — ${topic.title}`);
    try {
      const res = await fetch(`${API_BASE}/questions.php?topic_id=${topic.id}`);
      const json = await res.json();
      if (json.success && json.data.length > 0) {
        setQuestions(json.data);
        resetStateRonde(json.data.length);
      } else {
        const list = buatPaketUjian("campuran", jumlahSoal);
        setQuestions(list);
        resetStateRonde(list.length);
      }
    } catch {
      const list = buatPaketUjian("campuran", jumlahSoal);
      setQuestions(list);
      resetStateRonde(list.length);
    }
    setPage("quiz");
  }

  function pilihJawaban(huruf) {
    if (answersMap[qIndex]) return;
    const soal = questions[qIndex];
    const isCorrect = huruf === soal.correct_option;
    const durasi = Math.round((Date.now() - startTime) / 1000);

    setAnswersMap((prev) => ({ ...prev, [qIndex]: huruf }));
    if (soundOn) mainkanSuara(isCorrect ? "benar" : "salah");
    if (isCorrect) setRoundXp((xp) => xp + (durasi >= 2 ? 10 : 2));

    kirimAutoSync({
      client_event_id: `${user.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      question_id: soal.id,
      topic_id: soal.topic_id,
      selected_option: huruf,
      is_correct: isCorrect,
      duration_seconds: durasi,
    });
  }

  function selesaiRonde() {
    if (soundOn) mainkanSuara("selesai");
    setTimeLeft(null);
    setPage("result");
  }

  async function bukaRanking() {
    setMenuOpen(false);
    setPage("leaderboard");
    try {
      const res = await fetch(`${API_BASE}/sync.php?action=leaderboard`);
      const json = await res.json();
      if (json.success) setLeaderboard(json.data || []);
    } catch {
      setLeaderboard([]);
    }
  }

  function logout() {
    localStorage.removeItem("otakin_user");
    setUser(null);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  useEffect(() => {
    const onHash = () => {
      setPage(window.location.hash === "#admin" ? "admin" : "map");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (page !== "quiz") return;
    const onKey = (e) => {
      const map = { 1: "A", 2: "B", 3: "C", 4: "D" };
      if (map[e.key]) pilihJawaban(map[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (page !== "quiz" || !catMode || timeLeft === null) return;
    if (timeLeft <= 0) {
      selesaiRonde();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [page, catMode, timeLeft]);

  useEffect(() => {
    if (!user) return;
    fetch(`${API_BASE}/questions.php?action=topics`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setTopics(json.data || []);
      })
      .catch(() => setTopics([]));
  }, [user]);

  const bgPage = highContrast
    ? "bg-black text-white"
    : "bg-gradient-to-br from-emerald-50 via-slate-50 to-sky-50 text-slate-800";
  const cardCls = highContrast
    ? "bg-zinc-900 border-2 border-yellow-400 text-white rounded-2xl p-5 shadow"
    : "bg-white/95 border-2 border-slate-200 rounded-2xl p-5 shadow-sm";
  const inputCls = highContrast
    ? "w-full rounded-xl border-2 border-yellow-400 bg-zinc-800 px-3 py-2.5 mt-1 mb-3 text-white outline-none"
    : "w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2.5 mt-1 mb-3 outline-none focus:border-lime-500";
  const mutedCls = highContrast ? "text-yellow-200 text-sm" : "text-slate-500 text-sm";
  const btnGray = highContrast
    ? "w-full mt-2 rounded-xl border border-yellow-400 bg-zinc-800 px-4 py-2.5 font-bold text-white cursor-pointer hover:bg-zinc-700"
    : "w-full mt-2 rounded-xl bg-slate-100 px-4 py-2.5 font-bold text-slate-700 cursor-pointer hover:bg-slate-200";
  const textSize = largeText ? "text-lg" : "text-base";

  // Halaman Login Privat
  if (!user) {
    return (
      <div className={`min-h-screen ${bgPage} ${textSize} p-4 flex items-center justify-center`}>
        <div className="w-full max-w-md">
          <div className={cardCls}>
            <div className="text-center mb-5">
              <span className="inline-block rounded-full bg-lime-100 px-3 py-1 text-xs font-extrabold text-lime-700 mb-2">
                {window.location.hash === "#admin" ? "LOGIN PORTAL ADMIN" : "SKD · SKB · CAT SIMULATOR"}
              </span>
              <h1 className="text-3xl font-extrabold text-[#58CC02]">OtakinCPNS</h1>
              <p className={`${mutedCls} mt-1`}>
                Belajar CPNS anti-brainrot — mode simulasi pribadi.
              </p>
            </div>
            {loginError && (
              <div className="mb-3 rounded-xl bg-red-100 px-3 py-2 text-sm text-red-700">
                {loginError}
              </div>
            )}
            <form onSubmit={handleLogin}>
              <label className="font-semibold text-sm">Email Undangan</label>
              <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

              <label className="font-semibold text-sm">Nama Tampilan</label>
              <input className={inputCls} type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required />

              <label className="font-semibold text-sm">Kode Undangan</label>
              <input className={inputCls} type="text" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} required />

              <label className="font-semibold text-sm">Simulasi NIK (Opsional — dummy 16 angka)</label>
              <input
                className={inputCls}
                type="text"
                maxLength={16}
                placeholder="Contoh: 1234567890123456"
                value={simNik}
                onChange={(e) => setSimNik(e.target.value)}
              />

              <button
                type="submit"
                className="w-full mt-2 rounded-2xl bg-[#58CC02] py-3 font-extrabold text-white shadow-[0_4px_0_#46A302] active:translate-y-0.5 cursor-pointer"
              >
                Masuk & Mulai Belajar
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const soalAktif = questions[qIndex];
  const picked = answersMap[qIndex] || null;
  const jumlahDijawab = Object.keys(answersMap).length;
  const levelInfo = getLevelInfo(user.total_xp);
  const { rekap, totalBenar, totalSkor, totalMaks } = hitungRekapSkor(questions, answersMap);
  const akurasi = questions.length > 0 ? Math.round((totalBenar / questions.length) * 100) : 0;
  const lulusSimulasi = totalMaks > 0 && totalSkor / totalMaks >= 0.65;

  const chipKategori = [
    { mode: "twk", label: "🇮🇩 TWK", warna: "bg-red-50 border-red-200 text-red-700 hover:bg-red-100" },
    { mode: "tkp", label: "🤝 TKP (1-5)", warna: "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100" },
    { mode: "numerik", label: "🔢 TIU Numerik", warna: "bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100" },
    { mode: "verbal", label: "📚 TIU Verbal", warna: "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100" },
    { mode: "silogisme", label: "🧠 Silogisme", warna: "bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100" },
    { mode: "figural", label: "🔷 Figural", warna: "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100" },
    { mode: "skb", label: "🏛️ SKB Umum", warna: "bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100" },
    { mode: "sains", label: "⚗️ Sains Dasar", warna: "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200" },
  ];

  return (
    <div className={`min-h-screen ${bgPage} ${textSize} p-4 print:bg-white print:p-0`}>
      <div className="max-w-3xl mx-auto">
        {/* Bar Atas + Hamburger */}
        <div className="flex items-center justify-between gap-2 mb-4 print:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Buka menu"
              className="rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 text-lg font-bold text-slate-800 cursor-pointer shadow-sm"
            >
              ☰
            </button>
            <button
              onClick={() => {
                window.location.hash = "";
                setPage("map");
              }}
              className="font-extrabold text-lg text-[#58CC02] cursor-pointer"
            >
              OtakinCPNS
            </button>
          </div>
          <div className="flex gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold">
            <span className="rounded-full border-2 border-slate-200 bg-white px-2.5 py-1 text-slate-800">
              ⚡ {user.total_xp} XP
            </span>
            <span className="rounded-full border-2 border-slate-200 bg-white px-2.5 py-1 text-slate-800">
              🔥 {user.streak_days}
            </span>
            <span className="rounded-full border-2 border-slate-200 bg-white px-2.5 py-1 text-slate-800">
              ❤️ {user.hearts}
            </span>
          </div>
        </div>

        {/* Hamburger Drawer (khusus Peserta — tanpa menu Admin) */}
        {menuOpen && (
          <div className={`${cardCls} mb-4 print:hidden`}>
            <p className="font-bold">
              Halo, {user.full_name}{" "}
              <span className={mutedCls}>
                ({levelInfo.emoji} {levelInfo.nama})
              </span>
            </p>
            <button
              className={btnGray}
              onClick={() => {
                window.location.hash = "";
                setPage("map");
                setMenuOpen(false);
              }}
            >
              🏠 Peta Belajar & Paket Ujian
            </button>
            <button className={btnGray} onClick={bukaRanking}>
              🏆 Ranking Mingguan
            </button>
            <button className={btnGray} onClick={() => { setPage("rules"); setMenuOpen(false); }}>
              📜 Peraturan & Mode Simulasi
            </button>
            {installPrompt && (
              <button
                className="w-full mt-2 rounded-xl bg-[#58CC02] px-4 py-2.5 font-extrabold text-white cursor-pointer"
                onClick={pasangPwa}
              >
                📲 Pasang Aplikasi di HP
              </button>
            )}
            <button className={btnGray} onClick={() => setSoundOn(!soundOn)}>
              🔊 Efek Suara: {soundOn ? "Aktif" : "Mati"}
            </button>
            <button className={btnGray} onClick={() => setLargeText(!largeText)}>
              🔠 Ukuran Teks: {largeText ? "Besar" : "Normal"}
            </button>
            <button className={btnGray} onClick={() => setHighContrast(!highContrast)}>
              🌓 Kontras Tinggi: {highContrast ? "Aktif" : "Mati"}
            </button>
            <button className={btnGray} onClick={logout}>
              🚪 Keluar Akun
            </button>
          </div>
        )}

        {/* Portal Khusus Admin (#admin) */}
        {page === "admin" && (
          user.role === "admin" ? (
            <AdminPanel
              onBack={() => {
                window.location.hash = "";
                setPage("map");
              }}
              cardCls={cardCls}
              inputCls={inputCls}
              mutedCls={mutedCls}
              btnGray={btnGray}
            />
          ) : (
            <div className={`${cardCls} text-center`}>
              <h2 className="text-xl font-extrabold text-red-600">🔒 Akses Ditolak</h2>
              <p className={`${mutedCls} mt-2`}>
                Halaman ini khusus untuk akun Admin.
              </p>
              <button
                className={btnGray}
                onClick={() => {
                  window.location.hash = "";
                  setPage("map");
                }}
              >
                Kembali ke Peta Belajar
              </button>
            </div>
          )
        )}

        {/* Peta Belajar & Pilih Paket SKD / SKB / CAT */}
        {page === "map" && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-r from-[#58CC02] to-[#1CB0F6] p-5 text-white shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider opacity-90">
                    {levelInfo.emoji} {levelInfo.nama}
                  </p>
                  <h2 className="text-2xl font-extrabold mt-0.5">
                    Siap taklukkan SKD & SKB, {user.full_name}?
                  </h2>
                  <p className="text-sm opacity-95 mt-1">
                    Pilih mode latihan santai atau simulasi CAT dengan timer & cetak skor.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setCatMode(!catMode)}
                    className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer shadow-sm ${
                      catMode ? "bg-red-500 text-white" : "bg-white text-slate-800"
                    }`}
                  >
                    {catMode ? "⏱️ Mode CAT: Aktif" : "😌 Mode Santai"}
                  </button>
                  <div className="flex gap-1 bg-white/20 rounded-xl p-1">
                    {[5, 15, 30].map((jml) => (
                      <button
                        key={jml}
                        type="button"
                        onClick={() => setJumlahSoal(jml)}
                        className={`flex-1 rounded-lg px-2 py-1 text-xs font-extrabold cursor-pointer ${
                          jumlahSoal === jml ? "bg-white text-slate-800" : "text-white"
                        }`}
                      >
                        {jml} soal
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => mulaiPaket("skd", `Simulasi SKD Lengkap (${jumlahSoal} soal)`)}
                className="text-left rounded-2xl border-2 border-sky-300 bg-white p-4 shadow-sm hover:-translate-y-0.5 transition cursor-pointer"
              >
                <span className="text-2xl">📝</span>
                <p className="font-extrabold mt-1 text-slate-800">Simulasi SKD</p>
                <p className="text-xs text-slate-500 mt-0.5">TWK + TIU + TKP (bobot 1–5)</p>
              </button>
              <button
                onClick={() => mulaiPaket("skb", `Simulasi SKB Umum (${jumlahSoal} soal)`)}
                className="text-left rounded-2xl border-2 border-teal-300 bg-white p-4 shadow-sm hover:-translate-y-0.5 transition cursor-pointer"
              >
                <span className="text-2xl">🏛️</span>
                <p className="font-extrabold mt-1 text-slate-800">Simulasi SKB</p>
                <p className="text-xs text-slate-500 mt-0.5">BerAKHLAK, SPBE, UU ASN</p>
              </button>
              <button
                onClick={() => mulaiPaket("campuran", `Campuran Acak (${jumlahSoal} soal)`)}
                className="text-left rounded-2xl border-2 border-lime-300 bg-lime-50 p-4 shadow-sm hover:-translate-y-0.5 transition cursor-pointer"
              >
                <span className="text-2xl">⚡</span>
                <p className="font-extrabold mt-1 text-slate-800">Campuran Acak</p>
                <p className="text-xs text-slate-600 mt-0.5">Semua tipe 0 token gratis</p>
              </button>
            </div>

            <div className={cardCls}>
              <h3 className="font-extrabold mb-3">Latihan Fokus per Sub-Materi (0 Token)</h3>
              <div className="flex flex-wrap gap-2">
                {chipKategori.map((c) => (
                  <button
                    key={c.mode}
                    onClick={() => mulaiPaket(c.mode, `${c.label} (${jumlahSoal} soal)`)}
                    className={`rounded-xl border-2 px-3 py-2 text-xs sm:text-sm font-bold cursor-pointer transition ${c.warna}`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {topics.length > 0 && (
              <div className={cardCls}>
                <h3 className="font-extrabold mb-3">Bank Soal Database (MySQL / AI)</h3>
                <div className="space-y-2.5">
                  {topics.map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border-2 border-slate-200 p-3.5"
                    >
                      <div>
                        <p className="font-bold">
                          {t.category} — {t.title}
                        </p>
                        <p className={mutedCls}>{t.description}</p>
                      </div>
                      <button
                        onClick={() => mulaiTopik(t)}
                        className="rounded-xl bg-[#1CB0F6] px-5 py-2 font-extrabold text-white shadow-[0_3px_0_#1899D6] cursor-pointer"
                      >
                        Main
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Halaman Kuis + Panel Nomor Ala CAT */}
        {page === "quiz" && soalAktif && (
          <div className="space-y-3">
            <div className={`${cardCls} p-3 print:hidden`}>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-extrabold text-slate-500">
                  Progress: {jumlahDijawab}/{questions.length} dijawab
                </span>
                {catMode && timeLeft !== null && (
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
                      timeLeft <= 30 ? "bg-red-100 text-red-700" : "bg-sky-100 text-sky-800"
                    }`}
                  >
                    ⏱️ {formatWaktu(timeLeft)}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {questions.map((_, idx) => {
                  const sudah = Boolean(answersMap[idx]);
                  const aktif = idx === qIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setQIndex(idx);
                        setStartTime(Date.now());
                      }}
                      className={`h-8 w-8 rounded-lg text-xs font-extrabold cursor-pointer border-2 ${
                        aktif
                          ? "border-[#1CB0F6] bg-[#1CB0F6] text-white"
                          : sudah
                          ? "border-[#58CC02] bg-green-100 text-green-800"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={cardCls}>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-[#58CC02] transition-all duration-300"
                  style={{ width: `${(jumlahDijawab / questions.length) * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700 mb-1">
                    {soalAktif.sub_category || activeTopicTitle}
                  </span>
                  <p className="font-extrabold">
                    Soal {qIndex + 1} / {questions.length}
                  </p>
                </div>
                <button
                  onClick={() => bacaTeks(soalAktif.question_text)}
                  aria-label="Bacakan soal"
                  className="rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-800 cursor-pointer"
                >
                  🔊 Bacakan
                </button>
              </div>

              <p className="mb-3 leading-relaxed font-medium">{soalAktif.question_text}</p>
              <FiguralView figural={soalAktif.figural} />

              <div className="space-y-2 mt-3">
                {Object.entries(soalAktif.options).map(([huruf, teks]) => {
                  let warna = "bg-white border-slate-300 text-slate-800 hover:bg-slate-50";
                  if (picked) {
                    if (huruf === soalAktif.correct_option)
                      warna = "bg-green-100 border-green-500 text-green-900";
                    else if (huruf === picked)
                      warna = "bg-red-100 border-red-500 text-red-900";
                  }
                  const tkpSkor = soalAktif.scores ? soalAktif.scores[huruf] : null;
                  return (
                    <button
                      key={huruf}
                      onClick={() => pilihJawaban(huruf)}
                      className={`w-full rounded-xl border-2 px-4 py-3 text-left font-medium cursor-pointer transition flex items-start justify-between gap-2 ${warna}`}
                    >
                      <span>
                        <strong>{huruf}.</strong> {teks}
                      </span>
                      {picked && tkpSkor !== null && (
                        <span className="shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-xs font-extrabold text-slate-700">
                          Skor {tkpSkor}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="mt-4 rounded-2xl bg-green-50 border-2 border-green-200 p-4 text-green-900">
                  <p className="font-extrabold">
                    {soalAktif.scores
                      ? `Pilihanmu mendapat Skor ${soalAktif.scores[picked]} dari 5`
                      : picked === soalAktif.correct_option
                      ? "Benar! (+5 Poin)"
                      : `Belum tepat (Kunci: ${soalAktif.correct_option})`}
                  </p>
                  <p className="mt-1 text-sm">{soalAktif.explanation}</p>
                  {syncMsg && <p className="mt-2 text-xs text-green-700">{syncMsg}</p>}
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => {
                        if (qIndex + 1 < questions.length) {
                          setQIndex(qIndex + 1);
                          setStartTime(Date.now());
                        } else {
                          selesaiRonde();
                        }
                      }}
                      className="flex-1 rounded-xl bg-[#1CB0F6] py-2.5 font-extrabold text-white shadow-[0_4px_0_#1899D6] cursor-pointer"
                    >
                      {qIndex + 1 < questions.length
                        ? "Soal Berikutnya →"
                        : "Lihat Laporan Skor 🎉"}
                    </button>
                    {jumlahDijawab === questions.length && qIndex + 1 < questions.length && (
                      <button
                        onClick={selesaiRonde}
                        className="rounded-xl bg-[#58CC02] px-4 py-2.5 font-extrabold text-white cursor-pointer"
                      >
                        Selesai
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Laporan Hasil Akhir & Cetak Skor */}
        {page === "result" && (
          <div className={`${cardCls} print:border-0 print:shadow-none`}>
            <div className="text-center border-b-2 border-slate-200 pb-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Laporan Hasil Simulasi — OtakinCPNS
              </p>
              <h2 className="text-2xl font-extrabold mt-1">
                {lulusSimulasi ? "🎉 Lulus Simulasi!" : "💪 Tetap Semangat Latihan!"}
              </h2>
              <p className={`${mutedCls} mt-1`}>
                Peserta: <strong>{user.full_name}</strong> · Paket: <strong>{activeTopicTitle}</strong>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {new Date().toLocaleString("id-ID")}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 my-4 text-center">
              <div className="rounded-xl border-2 border-slate-200 p-3">
                <p className="text-xs text-slate-500 font-bold">Total Skor</p>
                <p className="text-2xl font-extrabold text-[#58CC02]">
                  {totalSkor}/{totalMaks}
                </p>
              </div>
              <div className="rounded-xl border-2 border-slate-200 p-3">
                <p className="text-xs text-slate-500 font-bold">Benar / Akurasi</p>
                <p className="text-2xl font-extrabold text-[#1CB0F6]">
                  {totalBenar}/{questions.length} ({akurasi}%)
                </p>
              </div>
              <div className="rounded-xl border-2 border-slate-200 p-3">
                <p className="text-xs text-slate-500 font-bold">Est. XP</p>
                <p className="text-2xl font-extrabold text-amber-500">+{roundXp}</p>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="font-extrabold text-sm mb-2">Rincian Nilai per Kategori</h3>
              <div className="space-y-1.5 text-sm">
                {Object.entries(rekap)
                  .filter(([, v]) => v.jumlah > 0)
                  .map(([nama, v]) => (
                    <div
                      key={nama}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2"
                    >
                      <span className="font-bold">
                        {nama} <span className={mutedCls}>({v.jumlah} soal)</span>
                      </span>
                      <span className="font-extrabold">
                        Skor {v.skor} / {v.maks}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="space-y-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="w-full rounded-2xl bg-indigo-600 py-3 font-extrabold text-white shadow-[0_4px_0_#4338ca] cursor-pointer"
              >
                🖨️ Cetak / Simpan PDF Laporan Skor
              </button>
              <button
                onClick={() => mulaiPaket(lastMode, activeTopicTitle, jumlahSoal)}
                className="w-full rounded-2xl bg-[#58CC02] py-3 font-extrabold text-white shadow-[0_4px_0_#46A302] cursor-pointer"
              >
                🔄 Ulangi Paket Ini
              </button>
              <button className={btnGray} onClick={() => setPage("map")}>
                🏠 Kembali ke Peta Belajar
              </button>
            </div>
          </div>
        )}

        {/* Ranking */}
        {page === "leaderboard" && (
          <div className={cardCls}>
            <h2 className="text-xl font-extrabold mb-3">🏆 Ranking Mingguan</h2>
            {leaderboard.length === 0 ? (
              <p className={mutedCls}>Belum ada skor minggu ini. Yuk mulai ronde pertama!</p>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((row, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border-2 border-slate-200 p-3"
                  >
                    <strong>
                      #{idx + 1} {row.full_name}
                    </strong>
                    <span className="font-bold">
                      ⚡ {row.weekly_xp} XP · 🔥 {row.streak_days}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <button className={btnGray} onClick={() => setPage("map")}>
              Kembali
            </button>
          </div>
        )}

        {/* Peraturan */}
        {page === "rules" && (
          <div className={cardCls}>
            <h2 className="text-xl font-extrabold">Peraturan & Mode Simulasi</h2>
            <p className="mt-3 leading-relaxed">
              Aplikasi ini adalah mode simulasi belajar pribadi (tidak terhubung dengan
              SSCASN asli). Jangan masukkan NIK asli. Soal TKP menggunakan sistem bobot
              1–5, sedangkan TWK, TIU, SKB, dan Sains bernilai 5 poin untuk setiap jawaban
              benar. Gunakan tombol <strong>Cetak / Simpan PDF</strong> setelah ronde
              selesai untuk menyimpan laporan skormu.
            </p>
            <button className={btnGray} onClick={() => setPage("map")}>
              Kembali
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
