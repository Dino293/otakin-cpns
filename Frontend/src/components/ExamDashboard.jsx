import { useState } from "react";
import { t } from "../utils/i18n";

const QUESTION_COUNTS = [15, 30, 50, 75, 100];
const DIFFICULTIES = [
  { id: "mudah", labelKey: "diffEasy" },
  { id: "netral", labelKey: "diffNormal" },
  { id: "sulit", labelKey: "diffHard" },
  { id: "sangat_sulit", labelKey: "diffExtreme" },
];

export default function ExamDashboard({
  lang = "id",
  dailyStats = { answeredToday: 0, dailyQuizDone: false, skdDone: false },
  onStartDailyAI,
  onStartFullSKD,
  onStartCustomExam,
}) {
  const [difficulty, setDifficulty] = useState("netral");
  const [count, setCount] = useState(15);

  const missions = [
    {
      id: "m1",
      title: t(lang, "missionAnswer15"),
      progress: Math.min(dailyStats.answeredToday || 0, 15),
      target: 15,
      reward: "+50 XP",
    },
    {
      id: "m2",
      title: t(lang, "missionDailyAi"),
      progress: dailyStats.dailyQuizDone ? 1 : 0,
      target: 1,
      reward: "+75 XP",
    },
    {
      id: "m3",
      title: t(lang, "missionSkd"),
      progress: dailyStats.skdDone ? 1 : 0,
      target: 1,
      reward: "+150 XP",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Kolom Kiri: Kartu Ujian Utama + Latihan Kustom */}
      <div className="lg:col-span-7 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Soal Harian AI */}
          <div className="p-5 rounded-2xl bg-emerald-600 text-white shadow-md flex flex-col justify-between">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 mb-2">
                {t(lang, "dailyBadge")}
              </span>
              <h2 className="text-xl font-bold">{t(lang, "dailyTitle")}</h2>
              <p className="text-sm text-emerald-100 mt-1">
                {t(lang, "dailyDesc")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartDailyAI && onStartDailyAI({ count: 12, difficulty })}
              className="mt-5 w-full py-2.5 rounded-xl bg-white text-emerald-700 font-semibold text-sm hover:bg-emerald-50 transition cursor-pointer"
            >
              {t(lang, "startPractice")}
            </button>
          </div>

          {/* Card 2: Simulasi SKD 110 Soal */}
          <div className="p-5 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white shadow-md border border-slate-700 flex flex-col justify-between">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 mb-2">
                {t(lang, "skdBadge")}
              </span>
              <h2 className="text-xl font-bold">{t(lang, "skdTitle")}</h2>
              <p className="text-sm text-slate-300 mt-1">
                {t(lang, "skdDesc")}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onStartFullSKD &&
                onStartFullSKD({
                  total: 110,
                  durationMinutes: 100,
                  breakdown: { twk: 30, tiu: 35, tkp: 45 },
                })
              }
              className="mt-5 w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
            >
              {t(lang, "startSkd")}
            </button>
          </div>
        </div>

        {/* Pengaturan Latihan Kustom */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2.5">
              {t(lang, "difficulty")}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DIFFICULTIES.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setDifficulty(lvl.id)}
                  className={`py-2 px-3 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    difficulty === lvl.id
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                  }`}
                >
                  {t(lang, lvl.labelKey)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2.5">
              {t(lang, "questionCount")}
            </label>
            <div className="flex flex-wrap gap-2">
              {QUESTION_COUNTS.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCount(num)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    count === num
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                  }`}
                >
                  {num} {t(lang, "questionsUnit")}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStartCustomExam && onStartCustomExam({ count, difficulty })}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition cursor-pointer"
          >
            {t(lang, "startPractice")} ({count} {t(lang, "questionsUnit")})
          </button>
        </div>
      </div>

      {/* Kolom Kanan: Misi Harian */}
      <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          {t(lang, "dailyMissions")}
        </h3>
        <div className="space-y-3">
          {missions.map((m) => {
            const pct = Math.round((m.progress / m.target) * 100);
            const done = m.progress >= m.target;
            return (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {m.title}
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      done
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {done ? t(lang, "done") : m.reward}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {m.progress} / {m.target}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
