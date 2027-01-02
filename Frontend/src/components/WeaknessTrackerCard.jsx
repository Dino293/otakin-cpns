import React, { useMemo } from "react";
import { computeHexagonMetrics } from "./PotentialRadarModal";

export default function WeaknessTrackerCard({
  history = [],
  onStartDrill,
  onOpenRadar,
}) {
  const analysis = useMemo(() => {
    const metrics = computeHexagonMetrics(history);
    const attempted = metrics.filter((m) => m.attempts > 0);
    if (attempted.length === 0) return null;

    const sortedAsc = [...attempted].sort((a, b) => a.value - b.value);
    const weakest = sortedAsc[0];
    const topWeakList = sortedAsc.slice(0, 3);
    const target = 75;
    const gap = Math.max(0, target - weakest.value);

    return {
      weakest,
      topWeakList,
      target,
      gap,
      isAllStrong: weakest.value >= target,
    };
  }, [history]);

  if (!analysis) {
    return (
      <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-slate-50 to-emerald-50/70 dark:from-slate-800/90 dark:to-slate-900 border border-emerald-200/80 dark:border-slate-700 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 text-2xl flex items-center justify-center shrink-0">
              🎯
            </div>
            <div>
              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                Radar Kelemahan Otomatis
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-1">
                Petakan Kelemahanmu dari Tryout Pertama
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Selesaikan 1 sesi latihan agar sistem otomatis mendeteksi materi yang paling butuh perbaikan.
              </p>
            </div>
          </div>
          {typeof onStartDrill === "function" && (
            <button
              type="button"
              onClick={() => onStartDrill("numerik", "TIU Numerik")}
              className="shrink-0 px-4 py-2.5 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition cursor-pointer"
            >
              Mulai Tes Awal →
            </button>
          )}
        </div>
      </div>
    );
  }

  const { weakest, topWeakList, target, gap, isAllStrong } = analysis;

  return (
    <div
      className={`rounded-2xl p-4 sm:p-5 border shadow-sm transition ${
        isAllStrong
          ? "bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/35 dark:to-slate-900 border-emerald-200 dark:border-emerald-800/70"
          : "bg-gradient-to-br from-orange-50 via-amber-50/70 to-rose-50/60 dark:from-orange-950/35 dark:via-slate-900 dark:to-rose-950/30 border-orange-200 dark:border-orange-800/70"
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 flex-1">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm ${
              isAllStrong
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                : "bg-orange-500/15 text-orange-600 dark:text-orange-300"
            }`}
          >
            {isAllStrong ? "🏆" : "📡"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                  isAllStrong
                    ? "bg-emerald-200/70 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200"
                    : "bg-orange-200/80 dark:bg-orange-900/60 text-orange-800 dark:text-orange-200"
                }`}
              >
                {isAllStrong ? "Performa Solid" : "Radar Kelemahan Terdeteksi"}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Target Aman: {target}%
              </span>
            </div>

            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-1.5">
              {isAllStrong
                ? `Semua bidangmu sudah di atas ${target}%! Pertahankan ${weakest.label} (${weakest.value}%).`
                : `Akurasi terendahmu di ${weakest.fullLabel} (${weakest.value}%)`}
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              {isAllStrong
                ? "Pertajam terus dengan level Sulit atau Sangat Sulit agar makin siap menghadapi CAT BKN."
                : `Butuh +${gap}% lagi untuk mencapai zona aman. Latihan khusus 15 soal bisa langsung mendongkrak skor ini.`}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {topWeakList.map((item) => (
                <div
                  key={item.key}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-[11px] font-bold"
                >
                  <span className="text-slate-700 dark:text-slate-200">{item.label}</span>
                  <span
                    className={
                      item.value >= 75
                        ? "text-emerald-600 dark:text-emerald-400"
                        : item.value >= 60
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-rose-600 dark:text-rose-400"
                    }
                  >
                    {item.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex sm:flex-row md:flex-col gap-2 shrink-0">
          {typeof onStartDrill === "function" && (
            <button
              type="button"
              onClick={() => onStartDrill(weakest.drillMode, weakest.fullLabel)}
              className={`flex-1 md:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white shadow-md transition cursor-pointer ${
                isAllStrong
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                  : "bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 shadow-orange-500/25"
              }`}
            >
              ⚡ Latih {weakest.label}
            </button>
          )}
          {typeof onOpenRadar === "function" && (
            <button
              type="button"
              onClick={onOpenRadar}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
            >
              🕸️ Lihat Radar Segi-6
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
