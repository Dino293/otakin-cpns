import { useEffect, useState } from "react";
import {
  buatPaketUjian,
  generateFullSKD,
  generateDailyAI,
} from "./utils/proceduralGen";
import { t } from "./utils/i18n";
import AdminPanel from "./components/AdminPanel";
import AuthScreen from "./components/AuthScreen";
import NavbarDrawer from "./components/NavbarDrawer";
import SettingsModal from "./components/SettingsModal";
import ProfileModal from "./components/ProfileModal";
import ExamDashboard from "./components/ExamDashboard";
import HelpChatbotModal from "./components/HelpChatbotModal";
import useAntiCheat from "./hooks/useAntiCheat";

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
  if (xp >= 500) return { nama: "Legend ASN", target: 1000 };
  if (xp >= 250) return { nama: "Siap NIP", target: 500 };
  if (xp >= 100) return { nama: "Pejuang CPNS", target: 250 };
  return { nama: "Pemula", target: 100 };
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
      pts.push(
        `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`
      );
    }
    return pts.join(" ");
  };

  return (
    <div className="my-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 p-3">
      {figural.seq.map((val, idx) => (
        <div
          key={idx}
          className="flex h-16 w-16 items-center justify-center rounded-xl border border-indigo-300 bg-white shadow-sm"
        >
          {figural.type === "sides" && (
            <svg viewBox="0 0 64 64" className="h-12 w-12">
              <polygon
                points={polygonPoints(val)}
                fill="#10b981"
                stroke="#047857"
                strokeWidth="3"
              />
            </svg>
          )}
          {figural.type === "arrow" && (
            <svg
              viewBox="0 0 64 64"
              className="h-12 w-12"
              style={{ transform: `rotate(${val}deg)` }}
            >
              <path d="M32 10 L48 30 H38 V52 H26 V30 H16 Z" fill="#0ea5e9" />
            </svg>
          )}
          {figural.type === "dots" && (
            <div className="grid grid-cols-3 gap-1 p-1">
              {Array.from({ length: val }).map((_, d) => (
                <span key={d} className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
              ))}
            </div>
          )}
          {figural.type === "color" && (
            <div
              className={`h-10 w-10 rounded-lg border-2 ${
                val === "hijau"
                  ? "bg-emerald-500 border-emerald-700"
                  : "bg-sky-500 border-sky-700"
              }`}
            />
          )}
        </div>
      ))}
      <div className="flex h-16 w-16 items-center justify-center rounded-xl border-2 border-dashed border-indigo-400 bg-white text-2xl font-bold text-indigo-500">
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
      (q.topic_id === 2
        ? "TWK"
        : q.topic_id === 3
        ? "SAINS"
        : q.topic_id === 5
        ? "TKP"
        : "TIU");
    let group = "TIU";
    if (sub.startsWith("TWK")) group = "TWK";
    else if (sub.startsWith("TKP")) group = "TKP";
    else if (sub.startsWith("SKB")) group = "SKB";
    else if (sub.startsWith("SAINS")) group = "SAINS";

    const picked = answersMap[idx];
    const isCorrect = picked === q.correct_option;
    const poin = q.scores
      ? picked
        ? q.scores[picked] || 0
        : 0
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

  // Modal Pengaturan, Profil, Chatbot, dan Loading AI
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  // Pengaturan terpusat (Tema, Suara, Teks Besar, Multi-Bahasa)
  const [prefs, setPrefs] = useState(() => {
    const saved = localStorage.getItem("otakin_prefs");
    return saved
      ? JSON.parse(saved)
      : {
          theme: "light",
          sound: true,
          largeText: false,
          lang: "id",
        };
  });

  const updatePrefs = (baru) => {
    setPrefs((prev) => {
      const next = { ...prev, ...baru };
      localStorage.setItem("otakin_prefs", JSON.stringify(next));
      return next;
    });
  };

  // Progres Misi Harian
  const [dailyStats, setDailyStats] = useState(() => {
    const today = new Date().toISOString().slice(0, 10);
    const saved = JSON.parse(localStorage.getItem("otakin_daily") || "null");
    if (saved && saved.date === today) return saved;
    return { date: today, answeredToday: 0, dailyQuizDone: false, skdDone: false };
  });

  const updateDailyStats = (updater) => {
    setDailyStats((prev) => {
      const next = typeof updater === "function" ? updater(prev) : { ...prev, ...updater };
      localStorage.setItem("otakin_daily", JSON.stringify(next));
      return next;
    });
  };

  // State Kuis, Timer CAT, Ranking, Topik MySQL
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
  const [activeRunMeta, setActiveRunMeta] = useState({
    mode: "campuran",
    count: 15,
    difficulty: "netral",
  });

  // Terapkan Tema Terang/Gelap & Arah Bahasa (Arab = RTL)
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", prefs.theme === "dark");
    root.dir = prefs.lang === "ar" ? "rtl" : "ltr";
  }, [prefs.theme, prefs.lang]);

  // Pelindung Anti-Curang + Alarm Bahaya + Kunci Back/Backspace (Aktif saat ujian)
  const { warningMsg, clearWarning } = useAntiCheat({
    isActive: page === "quiz",
    soundEnabled: prefs.sound,
    maxViolations: 3,
    onMaxViolations: () => {
      alert("Batas pelanggaran (3x) tercapai. Ujian otomatis diselesaikan.");
      selesaiRonde();
    },
  });

  function bacaTeks(teks) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(teks);
    u.lang = prefs.lang === "en" ? "en-US" : "id-ID";
    window.speechSynthesis.speak(u);
  }

  async function pasangPwa() {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  async function kirimAutoSync(itemJawaban) {
    const queue = JSON.parse(localStorage.getItem("otakin_queue") || "[]");
    queue.push(itemJawaban);
    localStorage.setItem("otakin_queue", JSON.stringify(queue));

    if (!navigator.onLine || !user) {
      setSyncMsg("Tersimpan lokal (menunggu sinyal untuk sinkronisasi).");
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
        setSyncMsg(`Auto-sync berhasil (+${json.data.earned_xp} XP).`);
      }
    } catch {
      setSyncMsg("Disimpan lokal, akan dikirim otomatis nanti.");
    }
  }

  function mulaiSesiUjian(listSoal, title, meta = {}, timerMinutes = null) {
    setQuestions(listSoal);
    setActiveTopicTitle(title);
    setActiveRunMeta(meta);
    setQIndex(0);
    setAnswersMap({});
    setRoundXp(0);
    setStartTime(Date.now());
    setTimeLeft(timerMinutes ? timerMinutes * 60 : null);
    setSyncMsg("");
    setPage("quiz");
  }

  // Ambil Soal Harian AI dari Gemini API (dengan cache MySQL & fallback lokal)
  async function mulaiSoalHarianAI({ count = 10, difficulty = "netral" }) {
    setLoadingAI(true);
    try {
      const res = await fetch(`${API_BASE}/ai_generate.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "daily",
          count,
          difficulty,
          topic_id: 2,
          topic_title: "Campuran SKD CPNS (TWK, TIU, TKP)",
        }),
      });
      const json = await res.json();
      if (json.success && json.data?.questions?.length > 0) {
        mulaiSesiUjian(
          json.data.questions,
          `${t(prefs.lang || "id", "dailyQuiz")} (${json.data.questions.length} Soal)`,
          { mode: "daily", count: json.data.questions.length, difficulty },
          null
        );
        return;
      }
    } catch {
      // Fallback ke generator lokal jika offline atau API gagal
    } finally {
      setLoadingAI(false);
    }

    const fallbackList = generateDailyAI(count, difficulty);
    mulaiSesiUjian(
      fallbackList,
      `${t(prefs.lang || "id", "dailyQuiz")} (${count} Soal - Mode Offline)`,
      { mode: "daily", count, difficulty },
      null
    );
  }

  async function mulaiTopik(topic) {
    const title = `${topic.category} — ${topic.title}`;
    try {
      const res = await fetch(`${API_BASE}/questions.php?topic_id=${topic.id}`);
      const json = await res.json();
      if (json.success && json.data.length > 0) {
        const normalized = json.data.map((q) => ({
          ...q,
          options:
            q.options ||
            (typeof q.options_json === "string"
              ? JSON.parse(q.options_json)
              : q.options_json || {}),
        }));
        mulaiSesiUjian(normalized, title, { mode: "topic", topic });
        return;
      }
    } catch {
      // Fallback ke generator lokal
    }
    const list = buatPaketUjian(topic.category.toLowerCase(), 15, "netral");
    mulaiSesiUjian(list, title, {
      mode: topic.category.toLowerCase(),
      count: 15,
      difficulty: "netral",
    });
  }

  function pilihJawaban(huruf) {
    if (answersMap[qIndex]) return;
    const soal = questions[qIndex];
    const opts = soal.options || soal.options_json || {};
    if (!opts[huruf]) return;

    const isCorrect = huruf === soal.correct_option;
    const durasi = Math.round((Date.now() - startTime) / 1000);

    setAnswersMap((prev) => ({ ...prev, [qIndex]: huruf }));
    if (prefs.sound) mainkanSuara(isCorrect ? "benar" : "salah");
    if (isCorrect) setRoundXp((xp) => xp + (durasi >= 2 ? 10 : 2));

    // Update misi harian (jumlah soal dijawab hari ini)
    updateDailyStats((prev) => ({
      ...prev,
      answeredToday: (prev.answeredToday || 0) + 1,
    }));

    kirimAutoSync({
      client_event_id: `${user.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      question_id: soal.id,
      topic_id: soal.topic_id || 1,
      selected_option: huruf,
      is_correct: isCorrect,
      duration_seconds: durasi,
    });
  }

  function selesaiRonde() {
    if (prefs.sound) mainkanSuara("selesai");
    setTimeLeft(null);
    if (activeRunMeta.mode === "daily") {
      updateDailyStats({ dailyQuizDone: true });
    } else if (activeRunMeta.mode === "skd_110") {
      updateDailyStats({ skdDone: true });
    }
    setPage("result");
  }

  async function bukaRanking() {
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

  // Shortcut keyboard 1–5 untuk pilihan A–E
  useEffect(() => {
    if (page !== "quiz") return;
    const onKey = (e) => {
      const map = { 1: "A", 2: "B", 3: "C", 4: "D", 5: "E" };
      if (map[e.key]) pilihJawaban(map[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Timer mundur CAT
  useEffect(() => {
    if (page !== "quiz" || timeLeft === null) return;
    if (timeLeft <= 0) {
      selesaiRonde();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [page, timeLeft]);

  // Ambil daftar topik dari MySQL (urutkan berdasarkan map_order: TKP tepat di bawah TWK)
  useEffect(() => {
    if (!user) return;
    fetch(`${API_BASE}/questions.php?action=topics`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          const sorted = [...(json.data || [])].sort(
            (a, b) => (a.map_order || 99) - (b.map_order || 99)
          );
          setTopics(sorted);
        }
      })
      .catch(() => setTopics([]));
  }, [user]);

  // Jika belum login -> tampilkan halaman Login & Register baru
  if (!user) {
    return (
      <AuthScreen
        apiBase={API_BASE}
        onLoginSuccess={(userData) => {
          setUser(userData);
          localStorage.setItem("otakin_user", JSON.stringify(userData));
          setPage(window.location.hash === "#admin" ? "admin" : "map");
        }}
      />
    );
  }

  const lang = prefs.lang || "id";
  const soalAktif = questions[qIndex];
  const opsiAktif = soalAktif?.options || soalAktif?.options_json || {};
  const picked = answersMap[qIndex] || null;
  const jumlahDijawab = Object.keys(answersMap).length;
  const levelInfo = getLevelInfo(user.total_xp);
  const { rekap, totalBenar, totalSkor, totalMaks } = hitungRekapSkor(
    questions,
    answersMap
  );
  const akurasi =
    questions.length > 0 ? Math.round((totalBenar / questions.length) * 100) : 0;
  const lulusSimulasi = totalMaks > 0 && totalSkor / totalMaks >= 0.65;

  const cardCls =
    "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm";
  const inputCls =
    "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 mt-1 mb-3 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500";
  const mutedCls = "text-slate-500 dark:text-slate-400 text-sm";
  const btnGray =
    "w-full mt-2 rounded-xl bg-slate-100 dark:bg-slate-800 px-4 py-2.5 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition";

  const chipKategori = [
    { mode: "twk", label: "TWK" },
    { mode: "tkp", label: "TKP (1–5)" },
    { mode: "numerik", label: "TIU Numerik" },
    { mode: "verbal", label: "TIU Verbal" },
    { mode: "silogisme", label: "Silogisme" },
    { mode: "figural", label: "Figural" },
    { mode: "skb", label: "SKB Umum" },
    { mode: "sains", label: "Sains Dasar" },
  ];

  return (
    <div
      className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 print:bg-white ${
        prefs.largeText ? "text-lg" : "text-base"
      }`}
    >
      {/* Header & Hamburger Menu Adaptif (1 kolom Portrait / 2 kolom Landscape) */}
      <div className="print:hidden">
        <NavbarDrawer
          user={user}
          lang={lang}
          onGoHome={() => {
            window.location.hash = "";
            setPage("map");
          }}
          onOpenProfile={() => setShowProfile(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenHelp={() => setShowHelp(true)}
          onLogout={logout}
        />
      </div>

      {/* Overlay Loading saat Gemini AI menyiapkan Soal Harian */}
      {loadingAI && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xl text-center max-w-sm w-full border border-slate-200 dark:border-slate-700">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="font-bold text-slate-900 dark:text-white">
              Menyiapkan Soal Harian AI...
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Menghubungkan ke server & database soal
            </p>
          </div>
        </div>
      )}

      {/* Popup Peringatan Bahaya (Danger) Anti-Curang */}
      {warningMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-red-600 text-white p-6 shadow-2xl border-2 border-red-300 text-center">
            <h3 className="text-xl font-extrabold uppercase tracking-wide">
              Peringatan Bahaya!
            </h3>
            <p className="mt-2 text-sm font-medium text-red-50">{warningMsg}</p>
            <button
              onClick={clearWarning}
              className="mt-5 w-full py-2.5 rounded-xl bg-white text-red-700 font-bold text-sm hover:bg-red-50 cursor-pointer"
            >
              Saya Mengerti, Lanjut Ujian
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto p-4 sm:p-6 pb-24 print:p-0">
        {/* Status Ringkas Peserta + Tombol Ranking & Install PWA */}
        {page === "map" && (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5 print:hidden">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                {levelInfo.nama}
              </p>
              <h1 className="text-xl font-bold">Halo, {user.full_name}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                XP: {user.total_xp || 0}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                Streak: {user.streak_days || 0} hari
              </span>
              <button
                onClick={bukaRanking}
                className="px-3 py-1.5 rounded-full bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 cursor-pointer"
              >
                Ranking
              </button>
              {installPrompt && (
                <button
                  onClick={pasangPwa}
                  className="px-3 py-1.5 rounded-full bg-emerald-600 text-white font-bold hover:bg-emerald-700 cursor-pointer"
                >
                  Install App
                </button>
              )}
            </div>
          </div>
        )}

        {/* Portal Khusus Admin (#admin) */}
        {page === "admin" &&
          (user.role === "admin" ? (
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
              <h2 className="text-xl font-bold text-red-600">Akses Ditolak</h2>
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
                Kembali ke Beranda
              </button>
            </div>
          ))}

        {/* Halaman Beranda (Dashboard Lebar + Sub-Materi + Bank Soal MySQL) */}
        {page === "map" && (
          <div className="space-y-6">
            <ExamDashboard
              lang={lang}
              dailyStats={dailyStats}
              onStartDailyAI={mulaiSoalHarianAI}
              onStartFullSKD={({ durationMinutes }) => {
                const list = generateFullSKD("netral");
                mulaiSesiUjian(
                  list,
                  "Simulasi SKD 110 Soal (CAT BKN)",
                  { mode: "skd_110", count: 110, difficulty: "netral" },
                  durationMinutes
                );
              }}
              onStartCustomExam={({ count, difficulty }) => {
                const list = buatPaketUjian("campuran", count, difficulty);
                mulaiSesiUjian(
                  list,
                  `Latihan Campuran (${count} Soal)`,
                  { mode: "campuran", count, difficulty },
                  null
                );
              }}
            />

            {/* Latihan Fokus Sub-Materi */}
            <div className={cardCls}>
              <h3 className="text-base font-bold mb-3">Latihan Fokus Sub-Materi</h3>
              <div className="flex flex-wrap gap-2">
                {chipKategori.map((c) => (
                  <button
                    key={c.mode}
                    onClick={() => {
                      const list = buatPaketUjian(c.mode, 15, "netral");
                      mulaiSesiUjian(list, `${c.label} (15 Soal)`, {
                        mode: c.mode,
                        count: 15,
                        difficulty: "netral",
                      });
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500 text-sm font-semibold transition cursor-pointer"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bank Soal Database MySQL (Urutan TKP tepat di bawah TWK) */}
            {topics.length > 0 && (
              <div className={cardCls}>
                <h3 className="text-base font-bold mb-3">Bank Soal Database</h3>
                <div className="space-y-2.5">
                  {topics.map((tp) => (
                    <div
                      key={tp.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 p-3.5"
                    >
                      <div>
                        <p className="font-semibold">
                          {tp.category} — {tp.title}
                        </p>
                        <p className={mutedCls}>{tp.description}</p>
                      </div>
                      <button
                        onClick={() => mulaiTopik(tp)}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition cursor-pointer"
                      >
                        Mulai
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Halaman Ujian / Kuis */}
        {page === "quiz" && soalAktif && (
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Panel Navigasi Nomor Soal Ala CAT */}
            <div className={`${cardCls} p-3.5 print:hidden`}>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Terjawab: {jumlahDijawab} / {questions.length}
                </span>
                <div className="flex items-center gap-2">
                  {timeLeft !== null && (
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        timeLeft <= 60
                          ? "bg-red-100 text-red-700"
                          : "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300"
                      }`}
                    >
                      Sisa Waktu: {formatWaktu(timeLeft)}
                    </span>
                  )}
                  <button
                    onClick={selesaiRonde}
                    className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Selesai
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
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
                      className={`h-8 w-8 rounded-lg text-xs font-bold cursor-pointer border ${
                        aktif
                          ? "border-sky-500 bg-sky-500 text-white"
                          : sudah
                          ? "border-emerald-500 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kartu Soal */}
            <div className={cardCls}>
              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${(jumlahDijawab / questions.length) * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <span className="inline-block rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                    {soalAktif.sub_category || activeTopicTitle}
                  </span>
                  <p className="font-bold">
                    Soal {qIndex + 1} dari {questions.length}
                  </p>
                </div>
                <button
                  onClick={() => bacaTeks(soalAktif.question_text)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Bacakan Soal
                </button>
              </div>

              <p className="mb-3 leading-relaxed font-medium">
                {soalAktif.question_text}
              </p>
              <FiguralView figural={soalAktif.figural} />

              {/* 5 Pilihan Jawaban (A–E) */}
              <div className="space-y-2 mt-4">
                {Object.entries(opsiAktif).map(([huruf, teks]) => {
                  let warna =
                    "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-500";
                  if (picked) {
                    if (huruf === soalAktif.correct_option)
                      warna =
                        "bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-900 dark:text-emerald-200";
                    else if (huruf === picked)
                      warna =
                        "bg-red-50 dark:bg-red-900/30 border-red-500 text-red-900 dark:text-red-200";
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
                        <span className="shrink-0 rounded-full bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-xs font-bold">
                          Skor {tkpSkor}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="mt-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4">
                  <p className="font-bold text-emerald-900 dark:text-emerald-200">
                    {soalAktif.scores
                      ? `Pilihan kamu mendapat Skor ${soalAktif.scores[picked]} dari 5`
                      : picked === soalAktif.correct_option
                      ? "Jawaban Benar (+5 Poin)"
                      : `Belum tepat (Kunci: ${soalAktif.correct_option})`}
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {soalAktif.explanation}
                  </p>
                  {syncMsg && (
                    <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                      {syncMsg}
                    </p>
                  )}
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
                      className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 font-semibold text-white text-sm transition cursor-pointer"
                    >
                      {qIndex + 1 < questions.length
                        ? "Soal Berikutnya"
                        : "Lihat Laporan Skor"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Laporan Hasil Akhir & Cetak PDF */}
        {page === "result" && (
          <div className={`max-w-3xl mx-auto ${cardCls} print:border-0 print:shadow-none`}>
            <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Laporan Hasil Simulasi — OtakinCPNS
              </p>
              <h2 className="text-2xl font-bold mt-1">
                {lulusSimulasi ? "Lulus Simulasi" : "Tetap Semangat Latihan"}
              </h2>
              <p className={`${mutedCls} mt-1`}>
                Peserta: <strong>{user.full_name}</strong> · Paket:{" "}
                <strong>{activeTopicTitle}</strong>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {new Date().toLocaleString("id-ID")}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 my-4 text-center">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xs text-slate-500 font-semibold">Total Skor</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {totalSkor}/{totalMaks}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xs text-slate-500 font-semibold">Akurasi</p>
                <p className="text-2xl font-bold text-sky-600">{akurasi}%</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xs text-slate-500 font-semibold">Bonus XP</p>
                <p className="text-2xl font-bold text-amber-500">+{roundXp}</p>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="font-bold text-sm mb-2">Rincian Nilai per Kategori</h3>
              <div className="space-y-1.5 text-sm">
                {Object.entries(rekap)
                  .filter(([, v]) => v.jumlah > 0)
                  .map(([nama, v]) => (
                    <div
                      key={nama}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2"
                    >
                      <span className="font-semibold">
                        {nama}{" "}
                        <span className={mutedCls}>({v.jumlah} soal)</span>
                      </span>
                      <span className="font-bold">
                        Skor {v.skor} / {v.maks}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="space-y-2 print:hidden">
              <button
                onClick={() => window.print()}
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 py-3 font-semibold text-white text-sm cursor-pointer"
              >
                Cetak / Simpan PDF Laporan Skor
              </button>
              <button className={btnGray} onClick={() => setPage("map")}>
                Kembali ke Beranda
              </button>
            </div>
          </div>
        )}

        {/* Ranking Mingguan */}
        {page === "leaderboard" && (
          <div className={`max-w-3xl mx-auto ${cardCls}`}>
            <h2 className="text-xl font-bold mb-3">Ranking Mingguan</h2>
            {leaderboard.length === 0 ? (
              <p className={mutedCls}>Belum ada skor minggu ini.</p>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((row, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3"
                  >
                    <strong>
                      #{idx + 1} {row.full_name}
                    </strong>
                    <span className="text-sm font-semibold">
                      {row.weekly_xp} XP · {row.streak_days} hari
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
      </main>

      {/* Tombol Chatbot Melayang di Sudut Kanan Bawah */}
      {page !== "quiz" && (
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          aria-label="Buka Chatbot Bantuan"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 shadow-lg hover:shadow-xl transition active:scale-95 cursor-pointer print:hidden"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span className="text-sm font-semibold hidden sm:inline">Bantuan</span>
        </button>
      )}

      {/* 3 Modal: Pengaturan, Profil, dan Chatbot Bantuan */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        prefs={prefs}
        onUpdatePrefs={updatePrefs}
      />
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        user={user}
        apiBase={API_BASE}
        lang={lang}
        onProfileUpdated={(updated) => {
          setUser(updated);
          localStorage.setItem("otakin_user", JSON.stringify(updated));
        }}
      />
      <HelpChatbotModal
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
      />
    </div>
  );
}
