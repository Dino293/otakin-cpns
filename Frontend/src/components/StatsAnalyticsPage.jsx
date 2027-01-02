import React, { useMemo, useState } from "react";

const KKM_DEFAULT = 70;

export function getScoreColorBand(scorePct) {
  const val = Number(scorePct) || 0;
  if (val >= 85) {
    return {
      key: "green",
      label: "Sangat Baik",
      badge: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700",
      pill: "bg-emerald-500 text-white",
      dot: "#10b981",
    };
  }
  if (val >= 75) {
    return {
      key: "blue",
      label: "Baik",
      badge: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-700",
      pill: "bg-blue-500 text-white",
      dot: "#3b82f6",
    };
  }
  if (val >= 65) {
    return {
      key: "yellow",
      label: "Cukup",
      badge: "bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-950/60 dark:text-yellow-300 dark:border-yellow-700",
      pill: "bg-yellow-400 text-slate-950",
      dot: "#eab308",
    };
  }
  if (val >= 50) {
    return {
      key: "orange",
      label: "Kurang",
      badge: "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-700",
      pill: "bg-orange-500 text-white",
      dot: "#f97316",
    };
  }
  return {
    key: "red",
    label: "Perlu Remedial",
    badge: "bg-red-100 text-red-800 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-700",
    pill: "bg-red-600 text-white",
    dot: "#ef4444",
  };
}

function inferCategory(item) {
  if (item.category) return String(item.category).toUpperCase();
  const text = String(item.paket || item.title || "").toUpperCase();
  if (text.includes("SKD")) return "SKD";
  if (text.includes("TWK")) return "TWK";
  if (text.includes("TKP")) return "TKP";
  if (text.includes("SAINS")) return "SAINS";
  if (text.includes("PSIKOLOGI")) return "PSIKOLOGI";
  if (text.includes("TIU") || text.includes("NUMERIK") || text.includes("VERBAL") || text.includes("SILOGISME") || text.includes("FIGURAL")) {
    return "TIU";
  }
  return "CAMPURAN";
}

function normalizeLevelLabel(level, paketText = "") {
  const raw = String(level || paketText || "netral").toLowerCase();
  if (raw.includes("sangat")) return "Sangat Sulit";
  if (raw.includes("sulit")) return "Sulit";
  if (raw.includes("mudah")) return "Mudah";
  return "Netral";
}

function formatIndoDate(isoDate, fallbackTanggal) {
  if (isoDate) {
    const d = new Date(isoDate);
    if (!Number.isNaN(d.getTime())) {
      try {
        return new Intl.DateTimeFormat("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }).format(d);
      } catch {
        // fallback below
      }
    }
  }
  return fallbackTanggal || "Hari ini";
}

function normalizeRecord(item, index) {
  const scorePct =
    item.accuracy != null
      ? Math.round(Number(item.accuracy))
      : item.maks > 0
      ? Math.round((Number(item.skor || 0) / Number(item.maks)) * 100)
      : 0;

  const category = inferCategory(item);
  const level = normalizeLevelLabel(item.level, item.paket);
  const kkm = Number(item.kkm || KKM_DEFAULT);
  const passed = item.lulus != null ? Boolean(item.lulus) : scorePct >= kkm;

  return {
    id: item.id || `rec-${index}`,
    title: item.paket || item.title || `Latihan ${category}`,
    category,
    level,
    scorePct: Math.max(0, Math.min(100, scorePct)),
    rawScoreText:
      item.maks > 0 ? `Skor ${item.skor ?? 0}/${item.maks}` : `${scorePct}%`,
    kkm,
    passed,
    dateRaw: item.isoDate || item.id || index,
    dateFormatted: formatIndoDate(item.isoDate, item.tanggal),
  };
}

export default function StatsAnalyticsPage({ history = [], onBack }) {
  const [catFilter, setCatFilter] = useState("ALL");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [activePointIdx, setActivePointIdx] = useState(null);

  const normalized = useMemo(
    () => (Array.isArray(history) ? history : []).map((item, idx) => normalizeRecord(item, idx)),
    [history]
  );

  const filtered = useMemo(() => {
    return normalized.filter((r) => {
      const okCat = catFilter === "ALL" || r.category.includes(catFilter);
      const okLvl =
        levelFilter === "ALL" ||
        r.level.toLowerCase() === levelFilter.toLowerCase();
      return okCat && okLvl;
    });
  }, [normalized, catFilter, levelFilter]);

  const chartSeries = useMemo(() => {
    return [...filtered].reverse().slice(-15);
  }, [filtered]);

  const summary = useMemo(() => {
    if (filtered.length === 0) {
      return { avg: 0, highest: 0, passRate: 0, delta: 0, trendLabel: "Belum ada data" };
    }
    const avg = Math.round(filtered.reduce((s, r) => s + r.scorePct, 0) / filtered.length);
    const highest = Math.max(...filtered.map((r) => r.scorePct));
    const passedCount = filtered.filter((r) => r.passed).length;
    const passRate = Math.round((passedCount / filtered.length) * 100);

    let delta = 0;
    if (chartSeries.length >= 2) {
      const half = Math.max(1, Math.floor(chartSeries.length / 2));
      const earlyAvg =
        chartSeries.slice(0, half).reduce((s, r) => s + r.scorePct, 0) / half;
      const recentSlice = chartSeries.slice(half);
      const recentAvg =
        recentSlice.reduce((s, r) => s + r.scorePct, 0) / recentSlice.length;
      delta = Math.round(recentAvg - earlyAvg);
    }

    const trendLabel =
      chartSeries.length < 2
        ? "Butuh ≥2 sesi"
        : delta > 2
        ? `Meningkat +${delta}%`
        : delta < -2
        ? `Menurun ${delta}%`
        : "Stabil";

    return { avg, highest, passRate, delta, trendLabel };
  }, [filtered, chartSeries]);

  const chartW = 640;
  const chartH = 220;
  const padL = 38;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const points = chartSeries.map((item, idx) => {
    const x =
      chartSeries.length === 1
        ? padL + plotW / 2
        : padL + (idx / (chartSeries.length - 1)) * plotW;
    const y = padT + plotH - (item.scorePct / 100) * plotH;
    return { x, y, item };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : "";

  const kkmY = padT + plotH - (KKM_DEFAULT / 100) * plotH;
  const hoveredPoint =
    activePointIdx != null && points[activePointIdx] ? points[activePointIdx] : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            📈 Analitik Performa Peserta
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Statistik & Perkembangan Nilai
          </h1>
        </div>
        {typeof onBack === "function" && (
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-xl text-sm font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition cursor-pointer"
          >
            ← Kembali ke Beranda
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Rata-Rata Nilai</p>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{summary.avg}%</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Dari {filtered.length} sesi</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Skor Tertinggi</p>
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{summary.highest}%</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Rekor terbaikmu</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Tingkat Lulus KKM</p>
          <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{summary.passRate}%</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Target KKM ≥ {KKM_DEFAULT}%</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Tren Perkembangan</p>
          <p
            className={`text-xl font-extrabold mt-1 ${
              summary.delta > 2
                ? "text-emerald-600 dark:text-emerald-400"
                : summary.delta < -2
                ? "text-rose-600 dark:text-rose-400"
                : "text-amber-600 dark:text-amber-400"
            }`}
          >
            {summary.delta > 2 ? "↗ " : summary.delta < -2 ? "↘ " : "→ "}
            {summary.trendLabel}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Sesi baru vs sesi awal</p>
        </div>
      </div>

      <div className="rounded-3xl p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Grafik Tren Perkembangan Skor
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pantau apakah hasil pengerjaanmu makin membaik atau butuh evaluasi.
            </p>
          </div>
          {hoveredPoint && (
            <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100">
              {hoveredPoint.item.category} ({hoveredPoint.item.level}):{" "}
              <span className="text-emerald-600 dark:text-emerald-400">
                {hoveredPoint.item.scorePct}%
              </span>
            </div>
          )}
        </div>

        {chartSeries.length > 0 ? (
          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[460px] h-auto">
              <defs>
                <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0, 25, 50, 75, 100].map((tick) => {
                const y = padT + plotH - (tick / 100) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 dark:fill-slate-500 text-[10px] font-bold"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <line
                x1={padL}
                y1={kkmY}
                x2={chartW - padR}
                y2={kkmY}
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={chartW - padR - 4}
                y={kkmY - 5}
                textAnchor="end"
                className="fill-amber-600 dark:fill-amber-400 text-[10px] font-extrabold"
              >
                KKM {KKM_DEFAULT}%
              </text>

              {points.length > 1 && (
                <>
                  <path d={areaPath} fill="url(#trendAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {points.map((p, idx) => {
                const band = getScoreColorBand(p.item.scorePct);
                const isHovered = activePointIdx === idx;
                return (
                  <g
                    key={p.item.id}
                    className="cursor-pointer"
                    onMouseEnter={() => setActivePointIdx(idx)}
                    onMouseLeave={() => setActivePointIdx(null)}
                    onClick={() => setActivePointIdx(idx)}
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? 7 : 5}
                      fill={band.dot}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={p.x}
                      y={chartH - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px] font-semibold"
                    >
                      #{idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        ) : (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum ada riwayat pengerjaan untuk ditampilkan pada grafik tren.
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
          >
            <option value="ALL">Semua Kategori</option>
            <option value="SKD">Simulasi SKD</option>
            <option value="TWK">TWK</option>
            <option value="TIU">TIU</option>
            <option value="TKP">TKP</option>
            <option value="SAINS">SAINS</option>
            <option value="PSIKOLOGI">PSIKOLOGI</option>
          </select>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100"
          >
            <option value="ALL">Semua Level</option>
            <option value="Mudah">Mudah</option>
            <option value="Netral">Netral</option>
            <option value="Sulit">Sulit</option>
            <option value="Sangat Sulit">Sangat Sulit</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white">85-100 Hijau</span>
          <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white">75-84 Biru</span>
          <span className="px-2 py-0.5 rounded-full bg-yellow-400 text-slate-950">65-74 Kuning</span>
          <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white">50-64 Oranye</span>
          <span className="px-2 py-0.5 rounded-full bg-red-600 text-white">&lt;50 Merah</span>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((rec) => {
          const band = getScoreColorBand(rec.scorePct);
          return (
            <div
              key={rec.id}
              className="rounded-2xl p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-emerald-400 dark:hover:border-emerald-700 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                    {rec.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Level: {rec.level}
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                    {rec.title}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <span>🎯 KKM {rec.kkm}%:</span>
                    <span
                      className={
                        rec.passed
                          ? "text-emerald-600 dark:text-emerald-400 font-extrabold"
                          : "text-rose-600 dark:text-rose-400 font-extrabold"
                      }
                    >
                      {rec.passed ? "Lulus" : "Belum Lulus"}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span>📅</span>
                    <span>{rec.dateFormatted}</span>
                  </span>
                  <span className="text-slate-400 dark:text-slate-500">({rec.rawScoreText})</span>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                <div className={`px-3.5 py-1.5 rounded-xl text-lg font-black shadow-sm ${band.pill}`}>
                  {rec.scorePct}
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${band.badge}`}>
                  {band.label}
                </span>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl p-10 text-center bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400">
            Tidak ada riwayat pengerjaan yang cocok dengan filter tersebut.
          </div>
        )}
      </div>
    </div>
  );
}
