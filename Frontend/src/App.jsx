import { useEffect, useState } from "react";
import { buatRondeLokal } from "./utils/proceduralGen";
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
  if (xp >= 500) return { nama: "Legend ASN", emoji: "👑" };
  if (xp >= 250) return { nama: "Siap NIP", emoji: "🚀" };
  if (xp >= 100) return { nama: "Pejuang CPNS", emoji: "🔥" };
  return { nama: "Pemula", emoji: "🌱" };
}

function formatWaktu(detik) {
  const m = String(Math.floor(detik / 60)).padStart(2, "0");
  const s = String(detik % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("otakin_user") || "null")
  );
  const [page, setPage] = useState("map"); // map | quiz | result | leaderboard | rules | admin
  const [menuOpen, setMenuOpen] = useState(false);

  // Aksesibilitas & preferensi
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [catMode, setCatMode] = useState(false); // Timer 3 menit ala CAT
  const [installPrompt, setInstallPrompt] = useState(null);

  // Form login
  const [email, setEmail] = useState("admin.kamu@gmail.com");
  const [fullName, setFullName] = useState("Indra");
  const [inviteCode, setInviteCode] = useState("OTAKIN-2026");
  const [simNik, setSimNik] = useState("");
  const [loginError, setLoginError] = useState("");

  // Kuis, hasil ronde, topik MySQL & ranking
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [startTime, setStartTime] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(null);
  const [roundCorrect, setRoundCorrect] = useState(0);
  const [roundXp, setRoundXp] = useState(0);
  const [syncMsg, setSyncMsg] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const [topics, setTopics] = useState([]);
  const [activeTopicTitle, setActiveTopicTitle] = useState("Campuran Acak");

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
      setPage("map");
    } catch {
      setLoginError(
        "Tidak bisa terhubung ke server PHP. Pastikan localhost:8000 masih jalan."
      );
    }
  }

  function resetStateRonde() {
    setQIndex(0);
    setPicked(null);
    setRoundCorrect(0);
    setRoundXp(0);
    setStartTime(Date.now());
    setTimeLeft(catMode ? 180 : null);
    setSyncMsg("");
  }

  function mulaiRonde() {
    setActiveTopicTitle("Campuran Acak (0 Token)");
    setQuestions(buatRondeLokal(5));
    resetStateRonde();
    setPage("quiz");
  }

  async function mulaiTopik(topic) {
    setActiveTopicTitle(`${topic.category} — ${topic.title}`);
    resetStateRonde();

    try {
      const res = await fetch(`${API_BASE}/questions.php?topic_id=${topic.id}`);
      const json = await res.json();
      if (json.success && json.data.length > 0) {
        setQuestions(json.data);
      } else {
        setQuestions(buatRondeLokal(5));
      }
    } catch {
      setQuestions(buatRondeLokal(5));
    }
    setPage("quiz");
  }

  function pilihJawaban(huruf) {
    if (picked) return;
    const soal = questions[qIndex];
    const isCorrect = huruf === soal.correct_option;
    const durasi = Math.round((Date.now() - startTime) / 1000);
    setPicked(huruf);

    if (soundOn) mainkanSuara(isCorrect ? "benar" : "salah");
    if (isCorrect) {
      setRoundCorrect((c) => c + 1);
      setRoundXp((xp) => xp + (durasi >= 2 ? 10 : 2));
    }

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

  // Tangkap tombol Install PWA
  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  // Shortcut keyboard 1-4 untuk jawab A-D
  useEffect(() => {
    if (page !== "quiz") return;
    const onKey = (e) => {
      const map = { 1: "A", 2: "B", 3: "C", 4: "D" };
      if (map[e.key]) pilihJawaban(map[e.key]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Timer Mode CAT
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

  // Ambil daftar dunia belajar otomatis dari MySQL
  useEffect(() => {
    if (!user) return;
    fetch(`${API_BASE}/questions.php?action=topics`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setTopics(json.data || []);
      })
      .catch(() => setTopics([]));
  }, [user]);

  // Kelas tema dinamis Tailwind
  const bgPage = highContrast ? "bg-black text-white" : "bg-slate-50 text-slate-800";
  const cardCls = highContrast
    ? "bg-zinc-900 border-2 border-yellow-400 text-white rounded-2xl p-5 shadow"
    : "bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm";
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
      <div className={`min-h-screen ${bgPage} ${textSize} p-4`}>
        <div className="max-w-md mx-auto mt-8">
          <div className={cardCls}>
            <h1 className="text-3xl font-extrabold text-[#58CC02]">OtakinCPNS</h1>
            <p className={`${mutedCls} mt-1 mb-5`}>
              Mode Simulasi Pribadi — Akses terbatas untuk undangan saja.
            </p>
            {loginError && (
              <div className="mb-3 rounded-xl bg-red-100 px-3 py-2 text-sm text-red-700">
                {loginError}
              </div>
            )}
            <form onSubmit={handleLogin}>
              <label className="font-semibold text-sm">Email Undangan</label>
              <input
                className={inputCls}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label className="font-semibold text-sm">Nama Tampilan</label>
              <input
                className={inputCls}
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />

              <label className="font-semibold text-sm">Kode Undangan</label>
              <input
                className={inputCls}
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                required
              />

              <label className="font-semibold text-sm">
                Simulasi NIK (Opsional — 16 angka dummy, bukan NIK asli)
              </label>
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
  const levelInfo = getLevelInfo(user.total_xp);
  const akurasi = questions.length > 0 ? Math.round((roundCorrect / questions.length) * 100) : 0;

  return (
    <div className={`min-h-screen ${bgPage} ${textSize} p-4`}>
      <div className="max-w-2xl mx-auto">
        {/* Bar Atas + Hamburger */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Buka menu"
            className="rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 text-lg font-bold text-slate-800 cursor-pointer"
          >
            ☰
          </button>
          <div className="flex gap-2 text-sm font-bold">
            <span className="rounded-full border-2 border-slate-200 bg-white px-3 py-1 text-slate-800">
              ⚡ {user.total_xp} XP
            </span>
            <span className="rounded-full border-2 border-slate-200 bg-white px-3 py-1 text-slate-800">
              🔥 {user.streak_days}
            </span>
            <span className="rounded-full border-2 border-slate-200 bg-white px-3 py-1 text-slate-800">
              ❤️ {user.hearts}
            </span>
          </div>
        </div>

        {/* Hamburger Drawer */}
        {menuOpen && (
          <div className={`${cardCls} mb-4`}>
            <p className="font-bold">
              Halo, {user.full_name}{" "}
              <span className={mutedCls}>
                ({levelInfo.emoji} {levelInfo.nama} · {user.role})
              </span>
            </p>
            <button
              className={btnGray}
              onClick={() => {
                setPage("map");
                setMenuOpen(false);
              }}
            >
              🏠 Peta Belajar
            </button>
            <button className={btnGray} onClick={bukaRanking}>
              🏆 Ranking Mingguan
            </button>
            <button
              className={btnGray}
              onClick={() => {
                setPage("rules");
                setMenuOpen(false);
              }}
            >
              📜 Peraturan & Mode Simulasi
            </button>
            {user.role === "admin" && (
              <button
                className={btnGray}
                onClick={() => {
                  setPage("admin");
                  setMenuOpen(false);
                }}
              >
                🛠️ Ruang Admin
              </button>
            )}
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

        {/* Peta Belajar */}
        {page === "map" && (
          <div className={cardCls}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold">Peta Belajar CPNS</h2>
                <p className={`${mutedCls} mt-1`}>
                  Level: <strong>{levelInfo.emoji} {levelInfo.nama}</strong> · 1 ronde cuma 5 soal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCatMode(!catMode)}
                className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold cursor-pointer ${
                  catMode
                    ? "border-red-400 bg-red-50 text-red-700"
                    : "border-slate-300 bg-white text-slate-700"
                }`}
              >
                {catMode ? "⏱️ Mode CAT (3 Menit)" : "😌 Mode Santai"}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {/* Pilihan 0 Token (selalu tersedia) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-lime-300 bg-lime-50 p-4 text-slate-800">
                <div>
                  <p className="font-bold">⚡ Campuran Acak (0 Token)</p>
                  <p className="text-sm text-slate-600">
                    TIU Numerik, Deret, Fisika, Kimia & Logika
                  </p>
                </div>
                <button
                  onClick={mulaiRonde}
                  className="rounded-2xl bg-[#58CC02] px-6 py-2.5 font-extrabold text-white shadow-[0_4px_0_#46A302] active:translate-y-0.5 cursor-pointer"
                >
                  Mulai
                </button>
              </div>

              {/* Daftar Dunia Belajar dari MySQL */}
              {topics.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-slate-200 p-4"
                >
                  <div>
                    <p className="font-bold">
                      {t.category} — {t.title}
                    </p>
                    <p className={mutedCls}>{t.description}</p>
                  </div>
                  <button
                    onClick={() => mulaiTopik(t)}
                    className="rounded-2xl bg-[#1CB0F6] px-6 py-2.5 font-extrabold text-white shadow-[0_4px_0_#1899D6] active:translate-y-0.5 cursor-pointer"
                  >
                    Main
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Halaman Kuis */}
        {page === "quiz" && soalAktif && (
          <div className={cardCls}>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mb-4">
              <div
                className="h-full bg-[#58CC02] transition-all duration-300"
                style={{
                  width: `${((qIndex + (picked ? 1 : 0)) / questions.length) * 100}%`,
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <p className={mutedCls}>{activeTopicTitle}</p>
                <span className="font-extrabold">
                  Soal {qIndex + 1} / {questions.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {catMode && timeLeft !== null && (
                  <span
                    className={`rounded-xl border-2 px-3 py-1 text-sm font-extrabold ${
                      timeLeft <= 30
                        ? "border-red-400 bg-red-100 text-red-700"
                        : "border-slate-200 bg-white text-slate-800"
                    }`}
                  >
                    ⏱️ {formatWaktu(timeLeft)}
                  </span>
                )}
                <button
                  onClick={() => bacaTeks(soalAktif.question_text)}
                  aria-label="Bacakan soal"
                  className="rounded-xl border-2 border-slate-200 bg-white px-3 py-1 text-sm font-bold text-slate-800 cursor-pointer"
                >
                  🔊 Bacakan
                </button>
              </div>
            </div>
            <p className="mb-4 leading-relaxed">{soalAktif.question_text}</p>

            <div className="space-y-2">
              {Object.entries(soalAktif.options).map(([huruf, teks]) => {
                let warna = "bg-white border-slate-300 text-slate-800 hover:bg-slate-50";
                if (picked) {
                  if (huruf === soalAktif.correct_option)
                    warna = "bg-green-100 border-green-500 text-green-900";
                  else if (huruf === picked)
                    warna = "bg-red-100 border-red-500 text-red-900";
                }
                return (
                  <button
                    key={huruf}
                    onClick={() => pilihJawaban(huruf)}
                    className={`w-full rounded-xl border-2 px-4 py-3 text-left font-medium cursor-pointer transition ${warna}`}
                  >
                    <strong>{huruf}.</strong> {teks}
                  </button>
                );
              })}
            </div>

            {picked && (
              <div className="mt-4 rounded-2xl bg-green-50 border-2 border-green-200 p-4 text-green-900">
                <p className="font-extrabold">
                  {picked === soalAktif.correct_option
                    ? "Benar!"
                    : `Belum tepat (Kunci: ${soalAktif.correct_option})`}
                </p>
                <p className="mt-1 text-sm">{soalAktif.explanation}</p>
                {syncMsg && <p className="mt-2 text-xs text-green-700">{syncMsg}</p>}
                <button
                  onClick={() => {
                    if (qIndex + 1 < questions.length) {
                      setQIndex(qIndex + 1);
                      setPicked(null);
                      setStartTime(Date.now());
                    } else {
                      selesaiRonde();
                    }
                  }}
                  className="mt-3 w-full rounded-xl bg-[#1CB0F6] py-2.5 font-extrabold text-white shadow-[0_4px_0_#1899D6] cursor-pointer"
                >
                  {qIndex + 1 < questions.length
                    ? "Soal Berikutnya →"
                    : "Lihat Hasil Ronde 🎉"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Hasil Akhir Ronde */}
        {page === "result" && (
          <div className={`${cardCls} text-center`}>
            <p className="text-5xl mb-2">
              {akurasi >= 80 ? "🎉" : akurasi >= 40 ? "💪" : "📚"}
            </p>
            <h2 className="text-2xl font-extrabold">Ronde Selesai!</h2>
            <p className={`${mutedCls} mt-1`}>{activeTopicTitle}</p>

            <div className="grid grid-cols-3 gap-2 my-5">
              <div className="rounded-xl border-2 border-slate-200 p-3">
                <p className="text-xs text-slate-500 font-bold">Benar</p>
                <p className="text-xl font-extrabold text-[#58CC02]">
                  {roundCorrect}/{questions.length}
                </p>
              </div>
              <div className="rounded-xl border-2 border-slate-200 p-3">
                <p className="text-xs text-slate-500 font-bold">Akurasi</p>
                <p className="text-xl font-extrabold text-[#1CB0F6]">{akurasi}%</p>
              </div>
              <div className="rounded-xl border-2 border-slate-200 p-3">
                <p className="text-xs text-slate-500 font-bold">Est. XP</p>
                <p className="text-xl font-extrabold text-amber-500">+{roundXp}</p>
              </div>
            </div>

            <button
              onClick={mulaiRonde}
              className="w-full rounded-2xl bg-[#58CC02] py-3 font-extrabold text-white shadow-[0_4px_0_#46A302] cursor-pointer"
            >
              Main Lagi (0 Token)
            </button>
            <button className={btnGray} onClick={() => setPage("map")}>
              Kembali ke Peta
            </button>
          </div>
        )}

        {/* Ranking */}
        {page === "leaderboard" && (
          <div className={cardCls}>
            <h2 className="text-xl font-extrabold mb-3">Ranking Mingguan</h2>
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
              SSCASN asli). Jangan masukkan NIK asli. Gunakan angka dummy jika ingin
              mencoba form simulasi. Jawaban yang benar dalam waktu wajar (≥ 2 detik)
              mendapat +10 XP.
            </p>
            <button className={btnGray} onClick={() => setPage("map")}>
              Kembali
            </button>
          </div>
        )}

        {/* Ruang Admin */}
        {page === "admin" && user.role === "admin" && (
          <AdminPanel
            onBack={() => setPage("map")}
            cardCls={cardCls}
            inputCls={inputCls}
            mutedCls={mutedCls}
            btnGray={btnGray}
          />
        )}
      </div>
    </div>
  );
}
