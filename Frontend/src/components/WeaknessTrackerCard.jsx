import { t } from "../utils/i18n";

const CATEGORY_MAP = {
  TWK: { mode: "twk", label: "TWK" },
  TIU_NUMERIK: { mode: "numerik", label: "TIU Numerik" },
  TIU_VERBAL: { mode: "verbal", label: "TIU Verbal" },
  TKP: { mode: "tkp", label: "TKP" },
  SAINS: { mode: "sains", label: "Sains Dasar" },
  PSIKOLOGI: { mode: "campuran", label: "Psikologi" },
};

function detectWeakest(history = []) {
  if (!Array.isArray(history) || history.length === 0) return null;

  const totals = {};
  history.slice(0, 15).forEach((item) => {
    if (item?.breakdown && typeof item.breakdown === "object") {
      Object.entries(item.breakdown).forEach(([key, pct]) => {
        if (typeof pct !== "number") return;
        if (!totals[key]) totals[key] = { sum: 0, count: 0 };
        totals[key].sum += pct;
        totals[key].count += 1;
      });
    }
  });

  let weakest = null;
  Object.entries(totals).forEach(([key, val]) => {
    const avg = Math.round(val.sum / val.count);
    const meta = CATEGORY_MAP[key] || { mode: "campuran", label: key };
    if (!weakest || avg < weakest.accuracy) {
      weakest = { key, mode: meta.mode, label: meta.label, accuracy: avg };
    }
  });

  return weakest;
}

export default function WeaknessTrackerCard({
  history = [],
  lang = "id",
  onStartDrill,
  onOpenRadar,
}) {
  const target = detectWeakest(history);

  const handleStart = () => {
    if (typeof onStartDrill !== "function") return;
    if (target) {
      onStartDrill(target.mode, target.label);
    } else {
      onStartDrill("campuran", lang === "en" ? "Initial Assessment" : "Tes Awal");
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          {t("weaknessBadge", lang)}
        </span>
        {target ? (
          <>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === "en"
                ? `Focus Area: ${target.label}`
                : `Materi Prioritas: ${target.label}`}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === "en"
                ? `Average accuracy is ${target.accuracy}%. Practice this topic to boost your SKD score.`
                : `Rata-rata akurasi ${target.accuracy}%. Latih materi ini untuk menaikkan skor SKD.`}
            </p>
          </>
        ) : (
          <>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t("weaknessEmptyTitle", lang)}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t("weaknessEmptyDesc", lang)}
            </p>
          </>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {typeof onOpenRadar === "function" && target && (
          <button
            type="button"
            onClick={onOpenRadar}
            className="px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            {t("viewRadar", lang)}
          </button>
        )}
        <button
          type="button"
          onClick={handleStart}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer"
        >
          {target ? t("startPractice", lang) : t("startInitialTest", lang)}
        </button>
      </div>
    </div>
  );
}
