import { useEffect, useState } from "react";

const API_BASE =
  window.location.hostname === "localhost"
    ? "http://localhost:8000/backend/api"
    : "/backend/api";

const AVATAR_BG_MAP = {
  emerald: "from-emerald-500 to-teal-600",
  indigo: "from-indigo-500 to-blue-600",
  sunset: "from-orange-500 to-rose-500",
  cyber: "from-cyan-500 to-violet-600",
  gold: "from-amber-400 to-yellow-600",
  ocean: "from-sky-500 to-blue-700",
  crimson: "from-red-500 to-rose-700",
  sakura: "from-pink-400 to-fuchsia-600",
};

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function LeaderboardModal({ isOpen, onClose, currentUser, lang = "id" }) {
  const isEn = lang === "en";
  const [scope, setScope] = useState("weekly"); // weekly | all
  const [data, setData] = useState({ top: [], me: null, total_participants: 0, scope: "weekly" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchBoard(targetScope = scope) {
    setLoading(true);
    setError("");
    try {
      const uid = currentUser?.id ? `&user_id=${encodeURIComponent(currentUser.id)}` : "";
      const res = await fetch(`${API_BASE}/leaderboard.php?scope=${targetScope}${uid}`);
      const json = await res.json();
      if (!json.success) {
        throw new Error(json.message || (isEn ? "Failed to load leaderboard." : "Gagal memuat peringkat."));
      }
      setData(json.data || { top: [], me: null, total_participants: 0, scope: targetScope });
    } catch (err) {
      setError(err.message || (isEn ? "Unable to connect to server." : "Tidak dapat terhubung ke server."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (isOpen) fetchBoard(scope);
  }, [isOpen, scope]);

  if (!isOpen) return null;

  const medalFor = (rank) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              {isEn ? "CPNS Leaderboard" : "Papan Peringkat CPNS"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {data.scope === "weekly"
                ? isEn ? "Based on exam scores in the last 7 days" : "Berdasarkan skor ujian 7 hari terakhir"
                : isEn ? "Based on total XP of active participants" : "Berdasarkan total XP peserta aktif"}
              {data.total_participants > 0
                ? ` · ${data.total_participants} ${isEn ? "participants" : "peserta"}`
                : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            {isEn ? "Close" : "Tutup"}
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 px-5 pt-3 pb-2">
          <button
            type="button"
            onClick={() => setScope("weekly")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              scope === "weekly"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
            }`}
          >
            {isEn ? "This Week" : "Minggu Ini"}
          </button>
          <button
            type="button"
            onClick={() => setScope("all")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              scope === "all"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
            }`}
          >
            {isEn ? "All Time (XP)" : "Sepanjang Masa (XP)"}
          </button>
          <button
            type="button"
            onClick={() => fetchBoard(scope)}
            title="Refresh"
            className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            ↻
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
          {loading && (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {isEn ? "Loading leaderboard..." : "Memuat papan peringkat..."}
            </div>
          )}

          {!loading && error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {!loading && !error && data.top.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {isEn
                ? "No ranking data yet. Complete 1 practice session to claim #1."
                : "Belum ada data peringkat. Selesaikan 1 latihan untuk jadi peringkat #1."}
            </div>
          )}

          {!loading &&
            !error &&
            data.top.map((item) => {
              const isMe = currentUser?.id && Number(currentUser.id) === Number(item.user_id);
              const bgGrad = AVATAR_BG_MAP[item.avatar_bg] || AVATAR_BG_MAP.emerald;
              return (
                <div
                  key={item.user_id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition ${
                    isMe
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700"
                      : "bg-slate-50/70 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/70"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 text-center font-extrabold text-sm text-slate-700 dark:text-slate-200 shrink-0">
                      {medalFor(item.rank)}
                    </div>
                    <div
                      className={`w-9 h-9 rounded-full bg-gradient-to-br ${bgGrad} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm`}
                    >
                      {getInitials(item.full_name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {item.full_name}
                        {isMe && (
                          <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded-md bg-emerald-600 text-white">
                            {isEn ? "You" : "Kamu"}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.streak_days} {isEn ? "day streak" : "hari streak"} · {item.total_xp} XP
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                      {item.points.toLocaleString("id-ID")}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {data.scope === "weekly"
                        ? isEn ? "Weekly Pts" : "Poin Minggu"
                        : "Total XP"}
                    </p>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Footer: Posisi User */}
        {data.me && (
          <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              {isEn ? "Your current rank:" : "Posisi kamu saat ini:"}{" "}
              <strong className="text-emerald-600 dark:text-emerald-400">#{data.me.rank}</strong>{" "}
              {isEn ? "of" : "dari"} {data.total_participants}
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {data.me.points.toLocaleString("id-ID")}{" "}
              {data.scope === "weekly" ? (isEn ? "Pts" : "Poin") : "XP"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
