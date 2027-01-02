import { useEffect, useState } from "react";
import {
  buatPaketUjian,
  generateFullSKD,
  generateDailyAI,
} from "./utils/proceduralGen";
import { t } from "./utils/i18n";
import { downloadScoreCardPNG } from "./utils/scoreCardCanvas";
import { buildDuelShareLink, decodeDuelCode } from "./utils/duelCode";
import { startLofi, stopLofi, setLofiVolume } from "./utils/lofiAudio";
import AdminPanel from "./components/AdminPanel";
import AuthScreen from "./components/AuthScreen";
import NavbarDrawer from "./components/NavbarDrawer";
import SettingsModal from "./components/SettingsModal";
import ProfileModal from "./components/ProfileModal";
import PotentialRadarModal from "./components/PotentialRadarModal";
import WeaknessTrackerCard from "./components/WeaknessTrackerCard";
import AchievementModal from "./components/AchievementModal";
import StatsAnalyticsPage from "./components/StatsAnalyticsPage";
import Fase3HubCards from "./components/Fase3HubCards";
import ExamDashboard from "./components/ExamDashboard";
import HelpChatbotModal from "./components/HelpChatbotModal";
import LeaderboardModal from "./components/LeaderboardModal";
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

// Ringkasan kategori untuk Laporan Cetak Skor + Radar Segi-6
function hitungRekapSkor(questions, answersMap) {
  const rekap = {
    TWK: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    TIU: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    TKP: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    SKB: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    SAINS: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
    PSIKOLOGI: { jumlah: 0, benar: 0, skor: 0, maks: 0 },
  };
  const radarBuckets = {
    TWK: { skor: 0, maks: 0 },
    TIU_NUMERIK: { skor: 0, maks: 0 },
    TIU_VERBAL: { skor: 0, maks: 0 },
    TKP: { skor: 0, maks: 0 },
    SAINS: { skor: 0, maks: 0 },
    PSIKOLOGI: { skor: 0, maks: 0 },
  };

  let totalBenar = 0;
  let totalSkor = 0;
  let totalMaks = 0;

  questions.forEach((q, idx) => {
    const sub = String(
      q.sub_category ||
        (q.topic_id === 2
          ? "TWK"
          : q.topic_id === 3
          ? "SAINS"
          : q.topic_id === 4
          ? "PSIKOLOGI"
          : q.topic_id === 5
          ? "TKP"
          : "TIU")
    ).toUpperCase();

    let group = "TIU";
    if (sub.startsWith("TWK")) group = "TWK";
    else if (sub.startsWith("TKP")) group = "TKP";
    else if (sub.startsWith("SKB")) group = "SKB";
    else if (sub.startsWith("SAINS")) group = "SAINS";
    else if (sub.startsWith("PSIKOLOGI")) group = "PSIKOLOGI";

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

    if (group === "TWK") {
      radarBuckets.TWK.skor += poin;
      radarBuckets.TWK.maks += 5;
    } else if (group === "TKP") {
      radarBuckets.TKP.skor += poin;
      radarBuckets.TKP.maks += 5;
    } else if (group === "SAINS") {
      radarBuckets.SAINS.skor += poin;
      radarBuckets.SAINS.maks += 5;
    } else if (group === "PSIKOLOGI") {
      radarBuckets.PSIKOLOGI.skor += poin;
      radarBuckets.PSIKOLOGI.maks += 5;
    } else if (group === "TIU") {
      if (sub.includes("VERBAL") || sub.includes("SILOGISME") || sub.includes("ANALOGI")) {
        radarBuckets.TIU_VERBAL.skor += poin;
        radarBuckets.TIU_VERBAL.maks += 5;
      } else {
        radarBuckets.TIU_NUMERIK.skor += poin;
        radarBuckets.TIU_NUMERIK.maks += 5;
      }
    }
  });

  const breakdown = {};
  Object.entries(radarBuckets).forEach(([k, v]) => {
    if (v.maks > 0) {
      breakdown[k] = Math.round((v.skor / v.maks) * 100);
    }
  });

  return { rekap, breakdown, totalBenar, totalSkor, totalMaks };
}

export default function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("otakin_user") || "null")
  );
  const [page, setPage] = useState(() =>
    window.location.hash === "#admin" ? "admin" : "map"
  );

  // Modal Pengaturan, Profil, Radar Potensi, Achievement, Chatbot, Leaderboard, Loading AI, & Review
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showRadar, setShowRadar] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  // Filter Level Bank Soal Database
  const [dbDifficulty, setDbDifficulty] = useState("semua");

  // Riwayat Nilai Tryout
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("otakin_history") || "[]");
    } catch {
      return [];
    }
  });

  // Auto-Save Sesi Ujian (otakin_active_exam) agar aman saat halaman ter-refresh
  const [savedExam, setSavedExam] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("otakin_active_exam") || "null");
      if (raw && Array.isArray(raw.questions) && raw.questions.length > 0) {
        return raw;
      }
      return null;
    } catch {
      return null;
    }
  });

  // Fase 3: Bank Soal Salahku (Mistake Vault) & Rekor Speedrun 5 Menit
  const [mistakes, setMistakes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("otakin_mistakes") || "[]");
    } catch {
      return [];
    }
  });
  const [speedrunBest, setSpeedrunBest] = useState(() => {
    const val = Number(localStorage.getItem("otakin_speedrun_best") || 0);
    return Number.isFinite(val) ? val : 0;
  });
  const [flaggedMap, setFlaggedMap] = useState({});
  const [crossedMap, setCrossedMap] = useState({});
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [speedrunScore, setSpeedrunScore] = useState(0);
  const [incomingDuel, setIncomingDuel] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("duel");
      return raw ? decodeDuelCode(raw) : null;
    } catch {
      return null;
    }
  });
  const [duelShareNotice, setDuelShareNotice] = useState("");

  // Fase 4: Cache "Trik Cepat 10 Detik" dari AI Gemini
  const [aiTricks, setAiTricks] = useState({});
  const [loadingTrickIdx, setLoadingTrickIdx] = useState(null);

  // Pengaturan terpusat (Tema, Suara, Lo-Fi, 3 Ukuran Teks, Multi-Bahasa)
  const [prefs, setPrefs] = useState(() => {
    const saved = localStorage.getItem("otakin_prefs");
    return saved
      ? JSON.parse(saved)
      : {
          theme: "dark",
          sound: true,
          lofi: false,
          lofiVolume: 0.65,
          textSize: "md",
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

  // State Kuis, Timer CAT, & Topik MySQL
  const [questions, setQuestions] = useState([]);
  const [answersMap, setAnswersMap] = useState({});
  const [qIndex, setQIndex] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(null);
  const [roundXp, setRoundXp] = useState(0);
  const [syncMsg, setSyncMsg] = useState("");
  const [topics, setTopics] = useState([]);
  const [activeTopicTitle, setActiveTopicTitle] = useState("Campuran Acak");
  const [activeRunMeta, setActiveRunMeta] = useState({
    mode: "campuran",
    count: 15,
    difficulty: "netral",
  });

  // Terapkan Tema Terang/Gelap, Bahasa, & Ukuran Font Global (rem) pada root <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", prefs.theme === "dark");
    root.dir = prefs.lang === "ar" ? "rtl" : "ltr";
    root.lang = prefs.lang || "id";

    const sizeKey = String(prefs.textSize || (prefs.largeText ? "lg" : "md")).toLowerCase();
    const sizeMap = {
      sm: "14px",
      small: "14px",
      kecil: "14px",
      md: "16px",
      normal: "16px",
      sedang: "16px",
      lg: "18px",
      large: "18px",
      besar: "18px",
      xl: "20px",
    };
    root.style.fontSize = sizeMap[sizeKey] || "16px";
  }, [prefs.theme, prefs.lang, prefs.textSize, prefs.largeText]);

  // Fase 4: Kontrol Musik Fokus Lo-Fi (Web Audio API)
  useEffect(() => {
    if (prefs.lofi) {
      startLofi(prefs.lofiVolume ?? 0.65);
    } else {
      stopLofi();
    }
    return () => stopLofi();
  }, [prefs.lofi]);

  useEffect(() => {
    if (prefs.lofi) {
      setLofiVolume(prefs.lofiVolume ?? 0.65);
    }
  }, [prefs.lofiVolume, prefs.lofi]);

  // v3.1: Auto-Save progres ujian berjalan ke localStorage (termasuk timer & ragu-ragu)
  useEffect(() => {
    if (page !== "quiz" || questions.length === 0) return;
    const snapshot = {
      savedAt: Date.now(),
      questions,
      answersMap,
      flaggedMap,
      crossedMap,
      qIndex,
      timeLeft,
      activeTopicTitle,
      activeRunMeta,
      combo,
      maxCombo,
      speedrunScore,
      roundXp,
    };
    try {
      localStorage.setItem("otakin_active_exam", JSON.stringify(snapshot));
      setSavedExam(snapshot);
    } catch {
      // Abaikan jika penyimpanan lokal penuh
    }
  }, [
    page,
    questions,
    answersMap,
    flaggedMap,
    crossedMap,
    qIndex,
    timeLeft,
    activeTopicTitle,
    activeRunMeta,
    combo,
    maxCombo,
    speedrunScore,
    roundXp,
  ]);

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

  // Fase 4: Tanya AI "Trik Cepat 10 Detik" untuk soal yang salah
  async function mintaTrikCepatAI(idx, soal) {
    if (!soal || aiTricks[idx] || loadingTrickIdx === idx) return;
    setLoadingTrickIdx(idx);
    const opts = soal.options || soal.options_json || {};
    const correctText = opts[soal.correct_option] || "";

    try {
      const res = await fetch(`${API_BASE}/ai_trick.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: soal.question_text,
          question_text: soal.question_text,
          correct_option: soal.correct_option,
          correct_answer: `${soal.correct_option}. ${correctText}`,
          correct_text: correctText,
          explanation: soal.explanation || "",
          category: soal.sub_category || activeTopicTitle,
        }),
      });
      const json = await res.json();
      const trick =
        json.data?.trick ||
        `Fokus ke kata kunci soal, eliminasi opsi ekstrem, lalu pilih ${soal.correct_option} (${correctText}).`;
      setAiTricks((prev) => ({ ...prev, [idx]: trick }));
    } catch {
      setAiTricks((prev) => ({
        ...prev,
        [idx]: `Mode offline: Baca pertanyaan terakhir dulu, coret 2 opsi yang paling jauh, kunci utamanya adalah ${soal.correct_option} (${correctText}).`,
      }));
    } finally {
      setLoadingTrickIdx(null);
    }
  }

  function mulaiSesiUjian(listSoal, title, meta = {}, timerMinutes = null) {
    setQuestions(listSoal);
    setActiveTopicTitle(title);
    setActiveRunMeta(meta);
    setQIndex(0);
    setAnswersMap({});
    setFlaggedMap({});
    setCrossedMap({});
    setAiTricks({});
    setLoadingTrickIdx(null);
    setCombo(0);
    setMaxCombo(0);
    setSpeedrunScore(0);
    setDuelShareNotice("");
    setRoundXp(0);
    setShowReview(false);
    setStartTime(Date.now());
    setTimeLeft(timerMinutes ? timerMinutes * 60 : null);
    setSyncMsg("");
    setPage("quiz");
  }

  // v3.1: Lanjutkan atau hapus sesi ujian yang tersimpan otomatis
  function lanjutkanUjianTersimpan() {
    if (!savedExam) return;
    setQuestions(savedExam.questions || []);
    setAnswersMap(savedExam.answersMap || {});
    setFlaggedMap(savedExam.flaggedMap || {});
    setCrossedMap(savedExam.crossedMap || {});
    setQIndex(savedExam.qIndex || 0);
    setTimeLeft(savedExam.timeLeft ?? null);
    setActiveTopicTitle(savedExam.activeTopicTitle || "Ujian Tersimpan");
    setActiveRunMeta(savedExam.activeRunMeta || { mode: "campuran", count: 15, difficulty: "netral" });
    setCombo(savedExam.combo || 0);
    setMaxCombo(savedExam.maxCombo || 0);
    setSpeedrunScore(savedExam.speedrunScore || 0);
    setRoundXp(savedExam.roundXp || 0);
    setAiTricks({});
    setShowReview(false);
    setStartTime(Date.now());
    setPage("quiz");
  }

  function hapusUjianTersimpan() {
    localStorage.removeItem("otakin_active_exam");
    setSavedExam(null);
  }

  // Mulai Latihan Khusus dari Radar Potensi / Weakness Tracker
  function mulaiLatihanKelemahan(modeKey, labelText) {
    const list = buatPaketUjian(modeKey || "numerik", 15, "netral");
    mulaiSesiUjian(list, `Latihan Perbaikan: ${labelText || modeKey.toUpperCase()} (15 Soal)`, {
      mode: modeKey || "numerik",
      count: 15,
      difficulty: "netral",
    });
  }

  // Fase 3: Mulai Latihan Ulang "Soal Salahku" (Spaced Repetition)
  function mulaiSoalSalahku() {
    if (mistakes.length === 0) return;
    mulaiSesiUjian(
      [...mistakes],
      `Ulang Soal Salah (${mistakes.length} Soal)`,
      { mode: "mistakes", count: mistakes.length, difficulty: "campuran" },
      null
    );
  }

  // Fase 3: Mulai Mode "Mode Kilat 5 Menit" + Combo Scoring
  function mulaiSpeedrun5Menit() {
    const list = buatPaketUjian("campuran", 30, "netral");
    mulaiSesiUjian(
      list,
      "Mode Kilat 5 Menit (30 Soal)",
      { mode: "speedrun", count: 30, difficulty: "netral" },
      5
    );
  }

  // Fase 3: Terima Tantangan Duel Teman
  function terimaDuel(duelObj) {
    if (!duelObj) return;
    const validModes = ["twk", "tkp", "numerik", "verbal", "silogisme", "figural", "skb", "sains", "campuran"];
    const safeMode = validModes.includes(duelObj.mode) ? duelObj.mode : "campuran";
    const list = buatPaketUjian(safeMode, duelObj.count || 15, duelObj.difficulty || "netral");
    setIncomingDuel(null);
    if (window.location.search.includes("duel=")) {
      window.history.replaceState({}, "", window.location.pathname + window.location.hash);
    }
    mulaiSesiUjian(
      list,
      `Duel vs ${duelObj.challengerName} (${duelObj.count || 15} Soal)`,
      {
        mode: safeMode,
        count: duelObj.count || 15,
        difficulty: duelObj.difficulty || "netral",
        duel: duelObj,
      },
      null
    );
  }

  // Fase 3: Toggle Ragu-Ragu & Coret Opsi CAT
  function toggleRagu(idx) {
    setFlaggedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  function toggleCoretOpsi(idx, huruf) {
    setCrossedMap((prev) => ({
      ...prev,
      [idx]: {
        ...(prev[idx] || {}),
        [huruf]: !prev[idx]?.[huruf],
      },
    }));
  }

  // Ambil Soal Harian AI dari Gemini API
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
          `${t(prefs.lang || "id", "dailyTitle")} (${json.data.questions.length} Soal)`,
          { mode: "daily", count: json.data.questions.length, difficulty },
          null
        );
        return;
      }
    } catch {
      // Fallback ke generator lokal
    } finally {
      setLoadingAI(false);
    }

    const fallbackList = generateDailyAI(count, difficulty);
    mulaiSesiUjian(
      fallbackList,
      `${t(prefs.lang || "id", "dailyTitle")} (${count} Soal - Mode Offline)`,
      { mode: "daily", count, difficulty },
      null
    );
  }

  // Mulai Bank Soal Database dengan Filter Level
  async function mulaiTopik(topic) {
    const labelLevel =
      dbDifficulty === "semua"
        ? "Semua Level"
        : dbDifficulty === "netral"
        ? "Biasa"
        : dbDifficulty.replace("_", " ");
    const title = `${topic.category} — ${topic.title} (${labelLevel})`;

    try {
      const url =
        dbDifficulty === "semua"
          ? `${API_BASE}/questions.php?topic_id=${topic.id}`
          : `${API_BASE}/questions.php?topic_id=${topic.id}&difficulty=${dbDifficulty}`;
      const res = await fetch(url);
      const json = await res.json();
      if (json.success && json.data.length > 0) {
        let normalized = json.data.map((q) => ({
          ...q,
          options:
            q.options ||
            (typeof q.options_json === "string"
              ? JSON.parse(q.options_json)
              : q.options_json || {}),
        }));
        if (dbDifficulty !== "semua") {
          const filtered = normalized.filter(
            (q) => (q.difficulty || "netral").toLowerCase() === dbDifficulty
          );
          if (filtered.length > 0) normalized = filtered;
        }
        mulaiSesiUjian(normalized, title, {
          mode: "topic",
          topic,
          difficulty: dbDifficulty,
        });
        return;
      }
    } catch {
      // Fallback ke generator lokal
    }

    const fallbackDiff = dbDifficulty === "semua" ? "netral" : dbDifficulty;
    const list = buatPaketUjian(topic.category.toLowerCase(), 15, fallbackDiff);
    mulaiSesiUjian(list, title, {
      mode: topic.category.toLowerCase(),
      count: 15,
      difficulty: fallbackDiff,
    });
  }

  function pilihJawaban(huruf) {
    if (answersMap[qIndex]) return;
    const soal = questions[qIndex];
    const opts = soal.options || soal.options_json || {};
    if (!opts[huruf]) return;

    const isCorrect = huruf === soal.correct_option;
    const isGoodTkp = soal.scores ? (soal.scores[huruf] || 0) >= 4 : isCorrect;
    const durasi = Math.round((Date.now() - startTime) / 1000);

    setAnswersMap((prev) => ({ ...prev, [qIndex]: huruf }));
    if (prefs.sound) mainkanSuara(isGoodTkp ? "benar" : "salah");
    if (isCorrect) setRoundXp((xp) => xp + (durasi >= 2 ? 10 : 2));

    // Fase 3: Update Mistake Vault
    setMistakes((prev) => {
      const key = soal.question_text;
      let next = prev;
      if (!isGoodTkp) {
        const exists = prev.some((m) => m.question_text === key);
        if (!exists) {
          next = [{ ...soal, options: opts }, ...prev].slice(0, 100);
        }
      } else if (activeRunMeta.mode === "mistakes") {
        next = prev.filter((m) => m.question_text !== key);
      }
      if (next !== prev) {
        localStorage.setItem("otakin_mistakes", JSON.stringify(next));
      }
      return next;
    });

    // Fase 3: Combo Scoring khusus mode Speedrun 5 Menit
    if (activeRunMeta.mode === "speedrun") {
      if (isGoodTkp) {
        const nextCombo = combo + 1;
        const mult = Math.min(4, 1 + Math.floor(nextCombo / 3));
        setCombo(nextCombo);
        setMaxCombo((prevMax) => Math.max(prevMax, nextCombo));
        setSpeedrunScore((prevScore) => prevScore + 10 * mult);
      } else {
        setCombo(0);
      }
    }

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
    hapusUjianTersimpan();

    if (activeRunMeta.mode === "daily") {
      updateDailyStats({ dailyQuizDone: true });
    } else if (activeRunMeta.mode === "skd_110") {
      updateDailyStats({ skdDone: true });
    }

    if (activeRunMeta.mode === "speedrun" && speedrunScore > speedrunBest) {
      setSpeedrunBest(speedrunScore);
      localStorage.setItem("otakin_speedrun_best", String(speedrunScore));
    }

    if (questions.length > 0) {
      const {
        rekap: r,
        breakdown,
        totalBenar: tb,
        totalSkor: ts,
        totalMaks: tm,
      } = hitungRekapSkor(questions, answersMap);

      const isSKD = activeRunMeta.mode === "skd_110";
      const lulus = isSKD
        ? r.TWK.skor >= 65 && r.TIU.skor >= 80 && r.TKP.skor >= 166
        : tm > 0 && ts / tm >= 0.7;

      const resolvedCategory = isSKD
        ? "SKD"
        : activeRunMeta.topic?.category
        ? activeRunMeta.topic.category.toUpperCase()
        : String(activeRunMeta.mode || "CAMPURAN").toUpperCase();

      const accPct = tm > 0 ? Math.round((ts / tm) * 100) : 0;

      const entry = {
        id: Date.now(),
        isoDate: new Date().toISOString(),
        tanggal: new Date().toLocaleString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        paket: activeTopicTitle,
        category: resolvedCategory,
        level: activeRunMeta.difficulty || "netral",
        skor: ts,
        maks: tm,
        correct: tb,
        total: questions.length,
        accuracy: accPct,
        lulus,
        passedBkn: isSKD ? lulus : false,
        isAi: activeRunMeta.mode === "daily",
        breakdown,
        skdScores: isSKD
          ? { twk: r.TWK.skor, tiu: r.TIU.skor, tkp: r.TKP.skor }
          : undefined,
      };

      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 50);
        localStorage.setItem("otakin_history", JSON.stringify(next));
        return next;
      });

      if (user?.id && navigator.onLine) {
        fetch(`${API_BASE}/sessions.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: user.id,
            mode: activeRunMeta.mode || "latihan",
            topic_id: activeRunMeta.topic?.id || null,
            paket: activeTopicTitle,
            category: resolvedCategory,
            level: activeRunMeta.difficulty || "netral",
            score: ts,
            skor: ts,
            maks: tm,
            total_questions: questions.length,
            correct_count: tb,
            twk_score: r.TWK.skor,
            tiu_score: r.TIU.skor,
            tkp_score: r.TKP.skor,
            accuracy: accPct,
            passed: lulus,
            lulus,
          }),
        }).catch(() => {});
      }
    }

    setPage("result");
  }

  function bukaRanking() {
    setShowLeaderboard(true);
  }

  function logout() {
    stopLofi();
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

  // Ambil daftar topik dari MySQL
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
  const jumlahRagu = Object.values(flaggedMap).filter(Boolean).length;
  const levelInfo = getLevelInfo(user.total_xp);
  const { rekap, totalBenar, totalSkor, totalMaks } = hitungRekapSkor(
    questions,
    answersMap
  );
  const akurasi =
    questions.length > 0 ? Math.round((totalBenar / questions.length) * 100) : 0;

  const isSKDMode = activeRunMeta.mode === "skd_110";
  const isSpeedrunMode = activeRunMeta.mode === "speedrun";
  const pgTWK = rekap.TWK.skor >= 65;
  const pgTIU = rekap.TIU.skor >= 80;
  const pgTKP = rekap.TKP.skor >= 166;
  const lulusBKN = pgTWK && pgTIU && pgTKP;
  const lulusSimulasi = isSKDMode
    ? lulusBKN
    : totalMaks > 0 && totalSkor / totalMaks >= 0.65;

  const duelResult = activeRunMeta.duel
    ? {
        challengerName: activeRunMeta.duel.challengerName,
        challengerScore: activeRunMeta.duel.challengerScore,
        challengerMaks: activeRunMeta.duel.challengerMaks,
        challengerPct: activeRunMeta.duel.challengerPct,
        verdict:
          akurasi > activeRunMeta.duel.challengerPct
            ? lang === "en" ? "YOU WIN!" : "MENANG!"
            : akurasi === activeRunMeta.duel.challengerPct
            ? lang === "en" ? "DRAW!" : "SERI!"
            : lang === "en" ? "CLOSE CALL" : "KALAH TIPIS",
      }
    : null;

  function bagikanTantanganWA() {
    const share = buildDuelShareLink({
      name: user.full_name || "Pejuang CPNS",
      mode: activeRunMeta.mode === "topic" ? "campuran" : activeRunMeta.mode || "campuran",
      count: Math.min(questions.length || 15, 50),
      difficulty: activeRunMeta.difficulty || "netral",
      score: totalSkor,
      maks: totalMaks,
      pct: akurasi,
      paket: activeTopicTitle,
    });
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(share.url).catch(() => {});
      setDuelShareNotice(
        lang === "en"
          ? "Duel link copied. Opening WhatsApp..."
          : "Tautan duel disalin. Membuka WhatsApp..."
      );
    }
    window.open(share.waUrl, "_blank", "noopener,noreferrer");
  }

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

  const filterLevelOpsi = [
    { key: "semua", label: t(lang, "diffAll") },
    { key: "mudah", label: t(lang, "diffEasy") },
    { key: "netral", label: t(lang, "diffNormal") },
    { key: "sulit", label: t(lang, "diffHard") },
    { key: "sangat_sulit", label: t(lang, "diffExtreme") },
  ];

  const isPickedWrong =
    picked &&
    (soalAktif?.scores
      ? (soalAktif.scores[picked] || 0) < 4
      : picked !== soalAktif?.correct_option);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 print:bg-white">
      {/* Header & Hamburger Menu Adaptif */}
      <div className="print:hidden">
        <NavbarDrawer
          user={user}
          lang={lang}
          onGoHome={() => {
            window.location.hash = "";
            setPage("map");
          }}
          onOpenProfile={() => setShowProfile(true)}
          onOpenRadar={() => setShowRadar(true)}
          onOpenAchievements={() => setShowAchievements(true)}
          onOpenStats={() => setPage("stats")}
          onOpenLeaderboard={bukaRanking}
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
              {lang === "en" ? "Preparing Daily AI Set..." : "Menyiapkan Soal Harian AI..."}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {lang === "en"
                ? "Connecting to question bank server"
                : "Menghubungkan ke server & database soal"}
            </p>
          </div>
        </div>
      )}

      {/* Popup Peringatan Anti-Curang */}
      {warningMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-red-600 text-white p-6 shadow-2xl border-2 border-red-300 text-center">
            <h3 className="text-xl font-extrabold uppercase tracking-wide">
              {lang === "en" ? "Exam Warning" : "Peringatan Ujian"}
            </h3>
            <p className="mt-2 text-sm font-medium text-red-50">{warningMsg}</p>
            <button
              onClick={clearWarning}
              className="mt-5 w-full py-2.5 rounded-xl bg-white text-red-700 font-bold text-sm hover:bg-red-50 cursor-pointer"
            >
              {lang === "en" ? "Understood, Resume Exam" : "Saya Mengerti, Lanjut Ujian"}
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto p-4 sm:p-6 pb-24 print:p-0">
        {/* Header Beranda Ringkas & Tenang */}
        {page === "map" && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                {levelInfo.nama}
              </p>
              <h1 className="text-2xl font-bold tracking-tight">
                {t(lang, "greeting")}, {user.full_name}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                XP: {user.total_xp || 0}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                Streak: {user.streak_days || 0} {t(lang, "days")}
              </span>
              <button
                onClick={bukaRanking}
                className="px-3.5 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-700 dark:text-amber-300 font-semibold cursor-pointer transition"
              >
                {t(lang, "leaderboard")}
              </button>
              {installPrompt && (
                <button
                  onClick={pasangPwa}
                  className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer transition"
                >
                  {t(lang, "installApp")}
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
                {t(lang, "backHome")}
              </button>
            </div>
          ))}

        {/* Halaman Statistik & Perkembangan Pengerjaan */}
        {page === "stats" && (
          <StatsAnalyticsPage history={history} lang={lang} onBack={() => setPage("map")} />
        )}

        {/* Halaman Beranda — Urutan Prioritas dari Aksi Utama ke Pelengkap */}
        {page === "map" && (
          <div className="space-y-6">
            {/* Banner Auto-Save Lanjutkan Ujian */}
            {savedExam && (
              <div className="rounded-2xl border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-semibold uppercase tracking-wider">
                    {lang === "en" ? "Saved Session" : "Sesi Tersimpan"}
                  </span>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                    {lang === "en" ? "Resume Exam" : "Lanjutkan Ujian"}: {savedExam.activeTopicTitle}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {lang === "en" ? "Answered" : "Terjawab"}{" "}
                    {Object.keys(savedExam.answersMap || {}).length} / {savedExam.questions.length}{" "}
                    {t(lang, "questionsUnit").toLowerCase()}
                    {savedExam.timeLeft != null
                      ? ` · ${lang === "en" ? "Time left" : "Sisa waktu"} ${formatWaktu(savedExam.timeLeft)}`
                      : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={lanjutkanUjianTersimpan}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    {lang === "en" ? "Resume" : "Lanjutkan"}
                  </button>
                  <button
                    type="button"
                    onClick={hapusUjianTersimpan}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-red-500 text-xs font-semibold cursor-pointer"
                  >
                    {lang === "en" ? "Discard" : "Hapus"}
                  </button>
                </div>
              </div>
            )}

            {/* Banner Tantangan Duel dari Link Teman (?duel=...) */}
            {incomingDuel && (
              <div className="rounded-2xl border border-indigo-500/60 bg-indigo-600 text-white p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-semibold uppercase tracking-wider">
                    {lang === "en" ? "Incoming Duel" : "Tantangan Masuk"}
                  </span>
                  <h2 className="text-lg font-bold mt-1">
                    {incomingDuel.challengerName}{" "}
                    {lang === "en" ? "challenged you on" : "menantang kamu pada"}{" "}
                    {incomingDuel.paket}
                  </h2>
                  <p className="text-xs text-indigo-100 mt-0.5">
                    {incomingDuel.count} {t(lang, "questionsUnit").toLowerCase()} · Target:{" "}
                    <strong>
                      {incomingDuel.challengerScore}/{incomingDuel.challengerMaks} (
                      {incomingDuel.challengerPct}%)
                    </strong>
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => terimaDuel(incomingDuel)}
                    className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-xs hover:bg-indigo-50 cursor-pointer"
                  >
                    {lang === "en" ? "Accept Duel" : "Terima Tantangan"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncomingDuel(null)}
                    className="px-3 py-2.5 rounded-xl bg-black/20 hover:bg-black/35 text-white font-semibold text-xs cursor-pointer"
                  >
                    {t(lang, "close")}
                  </button>
                </div>
              </div>
            )}

            {/* 1. AKSI UTAMA — Simulasi SKD 110 Soal, Soal Harian AI, Latihan Kustom, & Misi Harian */}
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

            {/* 2. MODE LATIHAN CERDAS — Analisis Kelemahan, Ulang Soal Salah, Mode Kilat, & Tantang Teman */}
            <section className="space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t(lang, "smartPracticeTitle")}
              </h2>

              <WeaknessTrackerCard
                history={history}
                lang={lang}
                onStartDrill={mulaiLatihanKelemahan}
                onOpenRadar={() => setShowRadar(true)}
              />

              <Fase3HubCards
                userName={user.full_name}
                lang={lang}
                mistakesCount={mistakes.length}
                speedrunBest={speedrunBest}
                onStartMistakes={mulaiSoalSalahku}
                onClearMistakes={() => {
                  localStorage.removeItem("otakin_mistakes");
                  setMistakes([]);
                }}
                onStartSpeedrun={mulaiSpeedrun5Menit}
                onAcceptDuel={terimaDuel}
              />
            </section>

            {/* 3. LATIHAN FOKUS SUB-MATERI */}
            <div className={cardCls}>
              <h3 className="text-base font-bold mb-3">{t(lang, "focusSubtopic")}</h3>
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

            {/* 4. BANK SOAL DATABASE MYSQL DENGAN FILTER LEVEL */}
            {topics.length > 0 && (
              <div className={cardCls}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <h3 className="text-base font-bold">{t(lang, "questionBankDb")}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {filterLevelOpsi.map((lvl) => (
                      <button
                        key={lvl.key}
                        type="button"
                        onClick={() => setDbDifficulty(lvl.key)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          dbDifficulty === lvl.key
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500"
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>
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
                        {t(lang, "start")}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. RIWAYAT NILAI TRYOUT */}
            {history.length > 0 && (
              <div className={cardCls}>
                <div className="flex items-center justify-between mb-3 gap-2">
                  <h3 className="text-base font-bold">
                    {lang === "en" ? "Recent Tryout History" : "Riwayat Nilai Tryout (10 Terakhir)"}
                  </h3>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPage("stats")}
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {lang === "en" ? "Full Statistics" : "Statistik Lengkap"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem("otakin_history");
                        setHistory([]);
                      }}
                      className="text-xs font-semibold text-red-500 hover:underline cursor-pointer"
                    >
                      {lang === "en" ? "Clear" : "Hapus"}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  {history.slice(0, 10).map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold">{item.paket}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.tanggal}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">
                          {item.skor} / {item.maks}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            item.lulus
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                          }`}
                        >
                          {item.lulus
                            ? lang === "en" ? "Passed" : "Lulus"
                            : lang === "en" ? "Keep Practicing" : "Latihan Lagi"}
                        </span>
                      </div>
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
            <div className={`${cardCls} p-3.5 print:hidden`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span>
                    {lang === "en" ? "Answered" : "Terjawab"}: {jumlahDijawab} / {questions.length}
                  </span>
                  {jumlahRagu > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-semibold">
                      {lang === "en" ? "Flagged" : "Ragu-ragu"}: {jumlahRagu}
                    </span>
                  )}
                  {isSpeedrunMode && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                      Combo {combo}x · Skor {speedrunScore}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {timeLeft !== null && (
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        timeLeft <= 60
                          ? "bg-red-100 text-red-700"
                          : "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300"
                      }`}
                    >
                      {lang === "en" ? "Time Left" : "Sisa Waktu"}: {formatWaktu(timeLeft)}
                    </span>
                  )}
                  <button
                    onClick={selesaiRonde}
                    className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    {lang === "en" ? "Finish" : "Selesai"}
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                {questions.map((_, idx) => {
                  const sudah = Boolean(answersMap[idx]);
                  const ragu = Boolean(flaggedMap[idx]);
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
                          : ragu
                          ? "border-amber-500 bg-amber-400 text-slate-950"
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

            <div className={cardCls}>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${(jumlahDijawab / questions.length) * 100}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <span className="inline-block rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-1">
                    {soalAktif.sub_category || activeTopicTitle}
                  </span>
                  <p className="font-bold">
                    {lang === "en" ? "Question" : "Soal"} {qIndex + 1}{" "}
                    {lang === "en" ? "of" : "dari"} {questions.length}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRagu(qIndex)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      flaggedMap[qIndex]
                        ? "border-amber-500 bg-amber-400 text-slate-950"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400"
                    }`}
                  >
                    {flaggedMap[qIndex]
                      ? lang === "en" ? "Flagged" : "Ditandai Ragu"
                      : lang === "en" ? "Flag" : "Ragu-ragu"}
                  </button>
                  <button
                    onClick={() => bacaTeks(soalAktif.question_text)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {lang === "en" ? "Read Aloud" : "Bacakan Soal"}
                  </button>
                </div>
              </div>

              <p className="mb-3 leading-relaxed font-medium">
                {soalAktif.question_text}
              </p>
              <FiguralView figural={soalAktif.figural} />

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
                  const isCrossed = Boolean(crossedMap[qIndex]?.[huruf]);
                  return (
                    <div
                      key={huruf}
                      onClick={() => pilihJawaban(huruf)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") pilihJawaban(huruf);
                      }}
                      className={`w-full rounded-xl border-2 px-4 py-3 text-left font-medium cursor-pointer transition flex items-start justify-between gap-2 ${warna}`}
                    >
                      <span className={isCrossed && !picked ? "line-through opacity-45" : ""}>
                        <strong>{huruf}.</strong> {teks}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!picked && (
                          <button
                            type="button"
                            title={lang === "en" ? "Cross out option" : "Coret opsi ini"}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCoretOpsi(qIndex, huruf);
                            }}
                            className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                              isCrossed
                                ? "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600"
                                : "bg-transparent text-slate-400 hover:text-rose-500 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {isCrossed
                              ? lang === "en" ? "Undo" : "Batal"
                              : lang === "en" ? "Cross" : "Coret"}
                          </button>
                        )}
                        {picked && tkpSkor !== null && (
                          <span className="shrink-0 rounded-full bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-xs font-bold">
                            Skor {tkpSkor}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {picked && (
                <div className="mt-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4">
                  <p className="font-bold text-emerald-900 dark:text-emerald-200">
                    {soalAktif.scores
                      ? `Pilihan kamu mendapat Skor ${soalAktif.scores[picked]} dari 5`
                      : picked === soalAktif.correct_option
                      ? lang === "en" ? "Correct Answer (+5 Points)" : "Jawaban Benar (+5 Poin)"
                      : `${lang === "en" ? "Incorrect (Key" : "Belum tepat (Kunci"}: ${soalAktif.correct_option})`}
                  </p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {soalAktif.explanation}
                  </p>

                  {isPickedWrong && (
                    <div className="mt-3">
                      {!aiTricks[qIndex] ? (
                        <button
                          type="button"
                          disabled={loadingTrickIdx === qIndex}
                          onClick={() => mintaTrikCepatAI(qIndex, soalAktif)}
                          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-60"
                        >
                          {loadingTrickIdx === qIndex
                            ? lang === "en" ? "Getting AI Trick..." : "Meminta Trik Cepat AI..."
                            : t(lang, "askAiTrick")}
                        </button>
                      ) : (
                        <div className="rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 p-3 text-xs text-slate-800 dark:text-slate-100 whitespace-pre-line">
                          <p className="font-bold text-indigo-700 dark:text-indigo-300 mb-1">
                            {lang === "en" ? "Quick AI Trick:" : "Trik Cepat AI:"}
                          </p>
                          {aiTricks[qIndex]}
                        </div>
                      )}
                    </div>
                  )}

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
                        ? lang === "en" ? "Next Question" : "Soal Berikutnya"
                        : lang === "en" ? "View Score Report" : "Lihat Laporan Skor"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Laporan Hasil Akhir — Tombol Bersih & Konsisten */}
        {page === "result" && (
          <div className={`max-w-3xl mx-auto ${cardCls} print:border-0 print:shadow-none`}>
            <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {t(lang, "reportHeader")} — OtakinCPNS
              </p>
              <h2 className="text-2xl font-bold mt-1">
                {isSKDMode
                  ? lulusBKN
                    ? lang === "en" ? "Passed BKN Passing Grade" : "Lulus Passing Grade BKN"
                    : lang === "en" ? "Below Passing Grade" : "Belum Memenuhi Passing Grade"
                  : lulusSimulasi
                  ? lang === "en" ? "Simulation Passed" : "Lulus Simulasi"
                  : lang === "en" ? "Keep Practicing" : "Tetap Semangat Latihan"}
              </h2>
              <p className={`${mutedCls} mt-1`}>
                {lang === "en" ? "Participant" : "Peserta"}: <strong>{user.full_name}</strong> ·{" "}
                {lang === "en" ? "Package" : "Paket"}: <strong>{activeTopicTitle}</strong>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {new Date().toLocaleString("id-ID")}
              </p>
            </div>

            {isSpeedrunMode && (
              <div className="mt-4 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-bold text-amber-800 dark:text-amber-300">
                    {lang === "en" ? "Blitz Score" : "Skor Mode Kilat"}: {speedrunScore} poin
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    Max Combo: {maxCombo}x · {lang === "en" ? "Best Record" : "Rekor Terbaik"}:{" "}
                    {speedrunBest} poin
                  </p>
                </div>
                {speedrunScore >= speedrunBest && speedrunScore > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 text-xs font-bold">
                    {lang === "en" ? "NEW RECORD" : "REKOR BARU"}
                  </span>
                )}
              </div>
            )}

            {duelResult && (
              <div className="mt-4 rounded-xl border border-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  {lang === "en" ? "Duel Result vs" : "Hasil Duel vs"} {duelResult.challengerName}
                </p>
                <p className="text-xl font-bold text-indigo-900 dark:text-white mt-1">
                  {duelResult.verdict}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {lang === "en" ? "You" : "Kamu"}: <strong>{akurasi}%</strong> ({totalSkor}/
                  {totalMaks}) vs {duelResult.challengerName}:{" "}
                  <strong>{duelResult.challengerPct}%</strong> (
                  {duelResult.challengerScore}/{duelResult.challengerMaks})
                </p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 my-4 text-center">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xs text-slate-500 font-semibold">{t(lang, "totalScore")}</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {totalSkor}/{totalMaks}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xs text-slate-500 font-semibold">{t(lang, "accuracy")}</p>
                <p className="text-2xl font-bold text-sky-600">{akurasi}%</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xs text-slate-500 font-semibold">{t(lang, "bonusXp")}</p>
                <p className="text-2xl font-bold text-amber-500">+{roundXp}</p>
              </div>
            </div>

            {isSKDMode && (
              <div className="mb-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3.5">
                <h3 className="font-bold text-sm mb-2.5">
                  {lang === "en"
                    ? "Official BKN Passing Grade Status"
                    : "Status Ambang Batas Resmi BKN"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                  {[
                    { nama: "TWK", skor: rekap.TWK.skor, target: 65, lulus: pgTWK },
                    { nama: "TIU", skor: rekap.TIU.skor, target: 80, lulus: pgTIU },
                    { nama: "TKP", skor: rekap.TKP.skor, target: 166, lulus: pgTKP },
                  ].map((pg) => (
                    <div
                      key={pg.nama}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold">{pg.nama}</p>
                        <p className="text-xs text-slate-500">
                          Skor {pg.skor} / Min {pg.target}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          pg.lulus
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                        }`}
                      >
                        {pg.lulus ? (lang === "en" ? "Pass" : "Lulus") : lang === "en" ? "Below" : "Belum"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-4">
              <h3 className="font-bold text-sm mb-2">{t(lang, "categoryBreakdown")}</h3>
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
                        <span className={mutedCls}>
                          ({v.jumlah} {t(lang, "questionsUnit").toLowerCase()})
                        </span>
                      </span>
                      <span className="font-bold">
                        Skor {v.skor} / {v.maks}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Tombol Aksi Laporan — 1 Tombol Utama + 3 Tombol Sekunder Seragam */}
            <div className="space-y-2.5 print:hidden">
              <button
                type="button"
                onClick={() => setShowReview((v) => !v)}
                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 font-semibold text-white text-sm cursor-pointer transition"
              >
                {showReview ? t(lang, "hideReview") : t(lang, "showReview")}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadScoreCardPNG({
                      userName: user.full_name,
                      paketTitle: activeTopicTitle,
                      totalSkor,
                      totalMaks,
                      akurasi,
                      isSKDMode,
                      rekap,
                      lulusBKN,
                      lulusSimulasi,
                      speedrunScore: isSpeedrunMode ? speedrunScore : null,
                      maxCombo,
                      duelResult,
                    })
                  }
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-100 text-xs cursor-pointer transition"
                >
                  {t(lang, "saveScoreCard")}
                </button>
                <button
                  type="button"
                  onClick={bagikanTantanganWA}
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-100 text-xs cursor-pointer transition"
                >
                  {t(lang, "shareChallenge")}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-100 text-xs cursor-pointer transition"
                >
                  {t(lang, "printPdf")}
                </button>
              </div>
              {duelShareNotice && (
                <p className="text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {duelShareNotice}
                </p>
              )}

              <button className={btnGray} onClick={() => setPage("map")}>
                {t(lang, "backHome")}
              </button>
            </div>

            {showReview && (
              <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="font-bold text-base">{t(lang, "allExplanations")}</h3>
                {questions.map((q, idx) => {
                  const jawab = answersMap[idx];
                  const benar = jawab === q.correct_option;
                  const opts = q.options || q.options_json || {};
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">
                          No. {idx + 1} · {q.sub_category || activeTopicTitle}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            !jawab
                              ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                              : benar
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                              : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                          }`}
                        >
                          {!jawab
                            ? t(lang, "unanswered")
                            : benar
                            ? t(lang, "correct")
                            : t(lang, "wrong")}
                        </span>
                      </div>
                      <p className="font-medium leading-relaxed">{q.question_text}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {lang === "en" ? "Your Answer" : "Jawaban Kamu"}:{" "}
                        <strong>
                          {jawab ? `${jawab}. ${opts[jawab] || ""}` : "-"}
                        </strong>
                      </p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">
                        {lang === "en" ? "Correct Answer" : "Kunci Jawaban"}:{" "}
                        <strong>
                          {q.correct_option}. {opts[q.correct_option] || ""}
                        </strong>
                      </p>
                      <p className="text-xs bg-slate-50 dark:bg-slate-800/60 rounded-lg p-2.5 text-slate-700 dark:text-slate-300">
                        <strong>{lang === "en" ? "Explanation" : "Pembahasan"}:</strong>{" "}
                        {q.explanation}
                      </p>

                      {!benar && (
                        <div className="pt-1 print:hidden">
                          {!aiTricks[idx] ? (
                            <button
                              type="button"
                              disabled={loadingTrickIdx === idx}
                              onClick={() => mintaTrikCepatAI(idx, q)}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {loadingTrickIdx === idx
                                ? lang === "en" ? "Getting AI Trick..." : "Meminta Trik AI..."
                                : t(lang, "askAiTrick")}
                            </button>
                          ) : (
                            <div className="rounded-lg border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 p-2.5 text-xs text-slate-800 dark:text-slate-100 whitespace-pre-line">
                              <p className="font-bold text-indigo-700 dark:text-indigo-300 mb-1">
                                {lang === "en" ? "Quick AI Trick:" : "Trik Cepat AI:"}
                              </p>
                              {aiTricks[idx]}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Tombol Chatbot Melayang */}
      {page !== "quiz" && (
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          aria-label={t(lang, "help")}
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
          <span className="text-sm font-semibold hidden sm:inline">{t(lang, "help")}</span>
        </button>
      )}

      {/* Modal: Pengaturan, Profil Game, Radar Potensi, Achievement, Chatbot, Leaderboard */}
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
      <PotentialRadarModal
        isOpen={showRadar}
        onClose={() => setShowRadar(false)}
        history={history}
        lang={lang}
        onStartDrill={mulaiLatihanKelemahan}
      />
      <AchievementModal
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
        history={history}
        streak={user.streak_days || 0}
        lang={lang}
      />
      <HelpChatbotModal
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
        lang={lang}
      />
      <LeaderboardModal
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        currentUser={user}
        lang={lang}
      />
    </div>
  );
}
