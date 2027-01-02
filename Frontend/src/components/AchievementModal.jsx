import { useMemo, useState } from "react";

const RARITY_STYLES = {
  common: {
    label: "Common",
    badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    border: "border-slate-200 dark:border-slate-700",
  },
  rare: {
    label: "Rare",
    badge: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
    border: "border-sky-200 dark:border-sky-800/80",
  },
  epic: {
    label: "Epic",
    badge: "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300",
    border: "border-purple-200 dark:border-purple-800/80",
  },
  legendary: {
    label: "Legendary",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    border: "border-amber-300 dark:border-amber-700",
  },
};

export function evaluateAchievements({ history = [], streak = 0, lang = "id" }) {
  const isEn = lang === "en";
  const list = Array.isArray(history) ? history : [];
  const totalSessions = list.length;

  const getPct = (h) => {
    if (h.accuracy != null) return Number(h.accuracy);
    if (h.maks > 0) return Math.round((Number(h.skor || 0) / Number(h.maks)) * 100);
    if (h.total > 0) return Math.round((Number(h.correct || h.score || 0) / Number(h.total)) * 100);
    return 0;
  };

  const totalQuestions = list.reduce(
    (sum, h) => sum + Number(h.total || (h.maks ? Math.round(h.maks / 5) : 0)),
    0
  );

  const hasPassedBkn = list.some((h) => {
    if (h.passedBkn === true) return true;
    if (h.skdScores) {
      return (
        Number(h.skdScores.twk || 0) >= 65 &&
        Number(h.skdScores.tiu || 0) >= 80 &&
        Number(h.skdScores.tkp || 0) >= 166
      );
    }
    return String(h.paket || "").toUpperCase().includes("SKD 110") && h.lulus === true;
  });

  const bestCatPct = (keyword) => {
    const matches = list.filter((h) =>
      String(h.category || h.paket || h.title || "").toUpperCase().includes(keyword)
    );
    if (matches.length === 0) return 0;
    return Math.max(...matches.map(getPct));
  };

  const triedCategories = new Set();
  list.forEach((h) => {
    const cat = String(h.category || h.paket || h.title || "").toUpperCase();
    ["TWK", "TIU", "TKP", "SAINS", "PSIKOLOGI"].forEach((k) => {
      if (cat.includes(k)) triedCategories.add(k);
    });
    if (h.breakdown) {
      if (h.breakdown.TWK != null) triedCategories.add("TWK");
      if (h.breakdown.TIU_NUMERIK != null || h.breakdown.TIU_VERBAL != null) triedCategories.add("TIU");
      if (h.breakdown.TKP != null) triedCategories.add("TKP");
      if (h.breakdown.SAINS != null) triedCategories.add("SAINS");
      if (h.breakdown.PSIKOLOGI != null) triedCategories.add("PSIKOLOGI");
    }
  });

  const conqueredHardest = list.some(
    (h) =>
      String(h.level || h.paket || "").toLowerCase().includes("sangat") &&
      getPct(h) >= 75
  );

  const triedAi = list.some(
    (h) =>
      h.isAi === true ||
      String(h.paket || h.mode || "").toLowerCase().includes("ai") ||
      String(h.paket || "").toLowerCase().includes("harian")
  );

  const hasPerfect = list.some(
    (h) => getPct(h) >= 100 && Number(h.total || (h.maks ? h.maks / 5 : 1)) >= 5
  );

  const rawAchievements = [
    {
      id: "first_step",
      icon: "🚀",
      title: isEn ? "First Step" : "Langkah Pertama",
      desc: isEn
        ? "Complete 1 CPNS practice session or simulation."
        : "Selesaikan 1 sesi latihan atau simulasi CPNS.",
      rarity: "common",
      xpReward: 50,
      current: Math.min(totalSessions, 1),
      target: 1,
    },
    {
      id: "streak_3",
      icon: "🔥",
      title: isEn ? "Consistent Learner" : "Pejuang Konsisten",
      desc: isEn
        ? "Maintain a 3-day consecutive study streak."
        : "Pertahankan streak belajar 3 hari berturut-turut.",
      rarity: "common",
      xpReward: 100,
      current: Math.min(streak, 3),
      target: 3,
    },
    {
      id: "ai_learner",
      icon: "🤖",
      title: isEn ? "AI Explorer" : "Pembelajar AI",
      desc: isEn
        ? "Complete at least 1 Daily AI Practice session."
        : "Selesaikan minimal 1 sesi Soal Harian AI.",
      rarity: "common",
      xpReward: 100,
      current: triedAi ? 1 : 0,
      target: 1,
    },
    {
      id: "collector_100",
      icon: "📚",
      title: isEn ? "100-Question Collector" : "Kolektor 100 Soal",
      desc: isEn
        ? "Answer a cumulative total of at least 100 questions."
        : "Jawab akumulasi minimal 100 soal latihan.",
      rarity: "rare",
      xpReward: 150,
      current: Math.min(totalQuestions, 100),
      target: 100,
    },
    {
      id: "explorer_5",
      icon: "🧭",
      title: isEn ? "5-Field Explorer" : "Penjelajah 5 Bidang",
      desc: isEn
        ? "Try all 5 categories: TWK, TIU, TKP, Science, and Psychology."
        : "Coba semua kategori: TWK, TIU, TKP, Sains, dan Psikologi.",
      rarity: "rare",
      xpReward: 200,
      current: triedCategories.size,
      target: 5,
    },
    {
      id: "master_twk",
      icon: "🇮🇩",
      title: isEn ? "National Pillar" : "Pilar Kebangsaan",
      desc: isEn
        ? "Achieve at least 85% TWK accuracy in a single session."
        : "Raih akurasi TWK minimal 85% dalam satu sesi.",
      rarity: "rare",
      xpReward: 200,
      current: Math.min(bestCatPct("TWK"), 85),
      target: 85,
      unit: "%",
    },
    {
      id: "master_tiu",
      icon: "🧠",
      title: isEn ? "Sharp Analyst" : "Otak Kalkulator",
      desc: isEn
        ? "Achieve at least 85% TIU accuracy in a single session."
        : "Raih akurasi TIU minimal 85% dalam satu sesi.",
      rarity: "rare",
      xpReward: 200,
      current: Math.min(bestCatPct("TIU"), 85),
      target: 85,
      unit: "%",
    },
    {
      id: "master_tkp",
      icon: "🤝",
      title: "ASN BerAKHLAK",
      desc: isEn
        ? "Achieve at least 85% TKP score in a single session."
        : "Raih skor TKP minimal 85% dalam satu sesi.",
      rarity: "epic",
      xpReward: 250,
      current: Math.min(bestCatPct("TKP"), 85),
      target: 85,
      unit: "%",
    },
    {
      id: "streak_7",
      icon: "⚡",
      title: isEn ? "Iron Discipline" : "Disiplin Baja",
      desc: isEn
        ? "Study without breaking your streak for 7 consecutive days."
        : "Belajar tanpa putus selama 7 hari berturut-turut.",
      rarity: "epic",
      xpReward: 300,
      current: Math.min(streak, 7),
      target: 7,
    },
    {
      id: "hardest_slayer",
      icon: "🐉",
      title: isEn ? "Extreme Mode Conqueror" : "Penakluk Sangat Sulit",
      desc: isEn
        ? "Finish Very Hard difficulty with at least 75% accuracy."
        : "Tuntaskan level Sangat Sulit dengan akurasi ≥ 75%.",
      rarity: "epic",
      xpReward: 350,
      current: conqueredHardest ? 1 : 0,
      target: 1,
    },
    {
      id: "pass_bkn",
      icon: "🏅",
      title: isEn ? "BKN Passing Grade" : "Lulus Passing Grade BKN",
      desc: isEn
        ? "Pass the official SKD thresholds (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166)."
        : "Tembus ambang batas resmi SKD (TWK ≥ 65, TIU ≥ 80, TKP ≥ 166).",
      rarity: "legendary",
      xpReward: 500,
      current: hasPassedBkn ? 1 : 0,
      target: 1,
    },
    {
      id: "perfect_score",
      icon: "👑",
      title: isEn ? "ASN Legend (Perfect)" : "Legend ASN (Sempurna)",
      desc: isEn
        ? "Score 100% accuracy in 1 practice session (min. 5 questions)."
        : "Raih akurasi 100% dalam 1 sesi latihan (min. 5 soal).",
      rarity: "legendary",
      xpReward: 500,
      current: hasPerfect ? 1 : 0,
      target: 1,
    },
  ];

  return rawAchievements.map((a) => ({
    ...a,
    unlocked: a.current >= a.target,
    progressPct: Math.min(100, Math.round((a.current / a.target) * 100)),
  }));
}

export default function AchievementModal({
  isOpen,
  onClose,
  history = [],
  streak = 0,
  lang = "id",
}) {
  const [filter, setFilter] = useState("all");
  const isEn = lang === "en";

  const achievements = useMemo(
    () => evaluateAchievements({ history, streak, lang }),
    [history, streak, lang]
  );

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const completionPct = Math.round((unlockedCount / achievements.length) * 100);
  const bonusXp = achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.xpReward, 0);

  const filtered = useMemo(() => {
    if (filter === "unlocked") return achievements.filter((a) => a.unlocked);
    if (filter === "locked") return achievements.filter((a) => !a.unlocked);
    return achievements;
  }, [achievements, filter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-black/20 text-[11px] font-bold uppercase tracking-wider">
                Hall of Fame
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
                {isEn ? "Achievements" : "Lencana Pencapaian"}
              </h2>
              <p className="text-xs text-white/90 mt-0.5">
                {isEn
                  ? `${unlockedCount} of ${achievements.length} badges unlocked · Bonus +${bonusXp} XP`
                  : `${unlockedCount} dari ${achievements.length} lencana terbuka · Bonus +${bonusXp} XP`}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? "Close" : "Tutup"}
              className="w-9 h-9 rounded-full bg-black/25 hover:bg-black/40 text-white flex items-center justify-center font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs font-bold mb-1">
              <span>{isEn ? "Collection Progress" : "Progres Koleksi"}</span>
              <span>{completionPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-black/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 bg-slate-50 dark:bg-slate-900/80">
          {[
            { id: "all", label: `${isEn ? "All" : "Semua"} (${achievements.length})` },
            { id: "unlocked", label: `${isEn ? "Unlocked" : "Terbuka"} (${unlockedCount})` },
            { id: "locked", label: `${isEn ? "Locked" : "Terkunci"} (${achievements.length - unlockedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filter === tab.id
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-400"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((item) => {
            const rarity = RARITY_STYLES[item.rarity] || RARITY_STYLES.common;
            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border-2 transition ${
                  item.unlocked
                    ? `${rarity.border} bg-white dark:bg-slate-800/90 shadow-sm`
                    : "border-slate-200/70 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 opacity-75"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                      item.unlocked
                        ? "bg-gradient-to-br from-amber-100 to-emerald-100 dark:from-amber-900/40 dark:to-emerald-900/40"
                        : "bg-slate-200 dark:bg-slate-800 grayscale"
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </h3>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${rarity.badge}`}
                      >
                        {rarity.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                    <div className="mt-2.5">
                      <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                        <span
                          className={
                            item.unlocked
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-500 dark:text-slate-400"
                          }
                        >
                          {item.unlocked
                            ? isEn ? "✓ Unlocked" : "✓ Terbuka"
                            : `${item.current}${item.unit || ""}/${item.target}${item.unit || ""}`}
                        </span>
                        <span className="text-amber-600 dark:text-amber-400">+{item.xpReward} XP</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            item.unlocked ? "bg-emerald-500" : "bg-amber-400"
                          }`}
                          style={{ width: `${item.progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
