import { useMemo, useState } from "react";

const RADAR_AXES = [
  { key: "TWK", label: "TWK", fullLabelId: "Tes Wawasan Kebangsaan", fullLabelEn: "National Insight Test (TWK)", drillMode: "twk" },
  { key: "TIU_NUMERIK", label: "TIU Numerik", fullLabelId: "TIU Numerik & Deret", fullLabelEn: "TIU Numerical & Series", drillMode: "numerik" },
  { key: "TIU_VERBAL", label: "TIU Verbal", fullLabelId: "TIU Verbal & Silogisme", fullLabelEn: "TIU Verbal & Syllogism", drillMode: "verbal" },
  { key: "TKP", label: "TKP", fullLabelId: "Tes Karakteristik Pribadi", fullLabelEn: "Personal Characteristics (TKP)", drillMode: "tkp" },
  { key: "SAINS", label: "Sains", fullLabelId: "Sains Dasar", fullLabelEn: "Basic Science", drillMode: "sains" },
  { key: "PSIKOLOGI", label: "Psikologi", fullLabelId: "Psikologi & Logika", fullLabelEn: "Psychology & Logic", drillMode: "silogisme" },
];

export function computeHexagonMetrics(history = [], lang = "id") {
  const buckets = {
    TWK: { sum: 0, count: 0 },
    TIU_NUMERIK: { sum: 0, count: 0 },
    TIU_VERBAL: { sum: 0, count: 0 },
    TKP: { sum: 0, count: 0 },
    SAINS: { sum: 0, count: 0 },
    PSIKOLOGI: { sum: 0, count: 0 },
  };

  const pushScore = (key, pct) => {
    if (!buckets[key] || Number.isNaN(pct)) return;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    buckets[key].sum += clamped;
    buckets[key].count += 1;
  };

  (Array.isArray(history) ? history : []).forEach((item) => {
    if (item.breakdown && typeof item.breakdown === "object") {
      Object.entries(item.breakdown).forEach(([k, v]) => {
        if (v != null && buckets[k]) pushScore(k, Number(v));
      });
      return;
    }

    if (item.skdScores && typeof item.skdScores === "object") {
      if (item.skdScores.twk != null) pushScore("TWK", (item.skdScores.twk / 150) * 100);
      if (item.skdScores.tiu != null) {
        const tiuPct = (item.skdScores.tiu / 175) * 100;
        pushScore("TIU_NUMERIK", tiuPct);
        pushScore("TIU_VERBAL", tiuPct);
      }
      if (item.skdScores.tkp != null) pushScore("TKP", (item.skdScores.tkp / 225) * 100);
      return;
    }

    const rawCat = String(item.category || item.paket || item.title || "").toUpperCase();
    const scorePct =
      item.accuracy != null
        ? Number(item.accuracy)
        : item.maks > 0
        ? (Number(item.skor || 0) / Number(item.maks)) * 100
        : item.total > 0
        ? (Number(item.correct || item.score || 0) / Number(item.total)) * 100
        : 0;

    if (rawCat.includes("TWK")) {
      pushScore("TWK", scorePct);
    } else if (rawCat.includes("NUMERIK") || rawCat.includes("DERET")) {
      pushScore("TIU_NUMERIK", scorePct);
    } else if (rawCat.includes("VERBAL") || rawCat.includes("SILOGISME")) {
      pushScore("TIU_VERBAL", scorePct);
    } else if (rawCat.includes("TIU") || rawCat.includes("FIGURAL")) {
      pushScore("TIU_NUMERIK", scorePct);
      pushScore("TIU_VERBAL", scorePct);
    } else if (rawCat.includes("TKP")) {
      pushScore("TKP", scorePct);
    } else if (rawCat.includes("SAINS")) {
      pushScore("SAINS", scorePct);
    } else if (rawCat.includes("PSIKOLOGI")) {
      pushScore("PSIKOLOGI", scorePct);
    } else if (rawCat.includes("SKD") || rawCat.includes("CAMPURAN") || rawCat.includes("HARIAN")) {
      pushScore("TWK", scorePct);
      pushScore("TIU_NUMERIK", scorePct);
      pushScore("TIU_VERBAL", scorePct);
      pushScore("TKP", scorePct);
    }
  });

  return RADAR_AXES.map((axis) => {
    const b = buckets[axis.key];
    return {
      ...axis,
      fullLabel: lang === "en" ? axis.fullLabelEn : axis.fullLabelId,
      value: b.count > 0 ? Math.round(b.sum / b.count) : 0,
      attempts: b.count,
    };
  });
}

export default function PotentialRadarModal({
  isOpen,
  onClose,
  history = [],
  onStartDrill,
  lang = "id",
}) {
  const [hoveredAxis, setHoveredAxis] = useState(null);
  const metrics = useMemo(() => computeHexagonMetrics(history, lang), [history, lang]);
  const isEn = lang === "en";

  const { strongest, weakest, averageScore, hasData } = useMemo(() => {
    const attempted = metrics.filter((m) => m.attempts > 0);
    if (attempted.length === 0) {
      return { strongest: null, weakest: null, averageScore: 0, hasData: false };
    }
    const sorted = [...attempted].sort((a, b) => b.value - a.value);
    const avg = Math.round(attempted.reduce((acc, m) => acc + m.value, 0) / attempted.length);
    return {
      strongest: sorted[0],
      weakest: sorted[sorted.length - 1],
      averageScore: avg,
      hasData: true,
    };
  }, [metrics]);

  if (!isOpen) return null;

  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 104;
  const levels = [20, 40, 60, 80, 100];

  const getPoint = (index, pct) => {
    const angle = (Math.PI * 2 * index) / RADAR_AXES.length - Math.PI / 2;
    const r = (Math.max(6, pct) / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const getLabelPoint = (index) => {
    const angle = (Math.PI * 2 * index) / RADAR_AXES.length - Math.PI / 2;
    const r = maxR + 30;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const dataPolygonPoints = metrics
    .map((m, idx) => {
      const pt = getPoint(idx, m.attempts > 0 ? m.value : 8);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(" ");

  const activeInfo = hoveredAxis
    ? metrics.find((m) => m.key === hoveredAxis)
    : weakest || metrics[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-800/80 dark:to-slate-900">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {isEn ? "6-Axis Skill Mapping" : "Pemetaan Potensi 6 Sisi"}
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {isEn ? "CPNS Potential Radar" : "Radar Potensi 6 Bidang CPNS"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close" : "Tutup"}
            className="w-9 h-9 rounded-full bg-slate-200/70 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="relative flex flex-col items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">
            <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[320px] h-auto overflow-visible">
              <defs>
                <linearGradient id="otakinRadarFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.28" />
                </linearGradient>
              </defs>

              {levels.map((lvl) => {
                const pts = RADAR_AXES.map((_, idx) => {
                  const p = getPoint(idx, lvl);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                }).join(" ");
                return (
                  <polygon
                    key={lvl}
                    points={pts}
                    fill="none"
                    stroke="currentColor"
                    className={
                      lvl === 100
                        ? "text-slate-300 dark:text-slate-600"
                        : "text-slate-200 dark:text-slate-800"
                    }
                    strokeWidth={lvl === 100 ? 1.5 : 1}
                    strokeDasharray={lvl === 60 ? "3 3" : undefined}
                  />
                );
              })}

              {RADAR_AXES.map((axis, idx) => {
                const outer = getPoint(idx, 100);
                return (
                  <line
                    key={axis.key}
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeWidth="1"
                  />
                );
              })}

              <polygon
                points={dataPolygonPoints}
                fill="url(#otakinRadarFill)"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeLinejoin="round"
                className="transition-all duration-500"
              />

              {metrics.map((m, idx) => {
                const pt = getPoint(idx, m.attempts > 0 ? m.value : 8);
                const isActive = hoveredAxis === m.key;
                const isWeak = weakest && weakest.key === m.key && m.attempts > 0;
                const isStrong = strongest && strongest.key === m.key && m.attempts > 0;
                const dotColor = isWeak ? "#f97316" : isStrong ? "#10b981" : "#06b6d4";

                return (
                  <g
                    key={m.key}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredAxis(m.key)}
                    onClick={() => setHoveredAxis(m.key)}
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 7 : 5}
                      fill={dotColor}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}

              {metrics.map((m, idx) => {
                const lp = getLabelPoint(idx);
                return (
                  <g
                    key={`lbl-${m.key}`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredAxis(m.key)}
                    onClick={() => setHoveredAxis(m.key)}
                  >
                    <text
                      x={lp.x}
                      y={lp.y - 4}
                      textAnchor="middle"
                      className="fill-slate-700 dark:fill-slate-200 text-[11px] font-extrabold"
                    >
                      {m.label}
                    </text>
                    <text
                      x={lp.x}
                      y={lp.y + 10}
                      textAnchor="middle"
                      className={`text-[10px] font-bold ${
                        m.attempts === 0
                          ? "fill-slate-400 dark:fill-slate-500"
                          : m.value >= 75
                          ? "fill-emerald-600 dark:fill-emerald-400"
                          : m.value >= 60
                          ? "fill-amber-600 dark:fill-amber-400"
                          : "fill-rose-600 dark:fill-rose-400"
                      }`}
                    >
                      {m.attempts > 0 ? `${m.value}%` : isEn ? "None" : "Belum"}
                    </text>
                  </g>
                );
              })}
            </svg>

            {activeInfo && (
              <div className="mt-2 w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {activeInfo.fullLabel}
                  </span>
                  <span className="ml-2 text-slate-500 dark:text-slate-400">
                    ({activeInfo.attempts} {isEn ? "sessions" : "sesi tercatat"})
                  </span>
                </div>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                  {activeInfo.attempts > 0 ? `${activeInfo.value}%` : "0%"}
                </span>
              </div>
            )}
          </div>

          {hasData ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
                <p className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  {isEn ? "Strongest Area" : "Potensi Terkuat"}
                </p>
                <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  {strongest.label}
                </p>
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-300">
                  {isEn ? "Accuracy" : "Akurasi"} {strongest.value}%
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/70">
                <p className="text-[11px] font-bold uppercase text-orange-700 dark:text-orange-400">
                  {isEn ? "Needs Focus" : "Perlu Diperkuat"}
                </p>
                <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  {weakest.label}
                </p>
                <p className="text-xs font-bold text-orange-600 dark:text-orange-300">
                  {isEn ? "Accuracy" : "Akurasi"} {weakest.value}%
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70">
                <p className="text-[11px] font-bold uppercase text-sky-700 dark:text-sky-400">
                  {isEn ? "Overall Average" : "Rata-Rata Global"}
                </p>
                <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                  {averageScore}%
                </p>
                <p className="text-xs font-semibold text-sky-600 dark:text-sky-300">
                  {averageScore >= 75
                    ? isEn ? "Exam Ready" : "Siap Tempur"
                    : isEn ? "Keep Practicing" : "Terus Asah"}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center">
              <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
                {isEn ? "No potential data recorded yet." : "Belum ada data potensi yang terekam."}
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                {isEn
                  ? "Complete at least 1 practice or SKD simulation so this 6-axis radar can map your strengths and weaknesses."
                  : "Selesaikan minimal 1 sesi latihan atau Simulasi SKD agar radar 6 bidang ini memetakan kekuatan dan kelemahanmu."}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEn
                ? "Tip: Click any point on the hexagon to inspect each area."
                : "Tip: Klik titik pada segi-6 untuk melihat detail tiap bidang."}
            </p>
            {weakest && typeof onStartDrill === "function" && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartDrill(weakest.drillMode, weakest.fullLabel);
                }}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 shadow-lg shadow-orange-500/25 transition cursor-pointer"
              >
                {isEn ? `Practice ${weakest.label} Now` : `Latih ${weakest.label} Sekarang`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
