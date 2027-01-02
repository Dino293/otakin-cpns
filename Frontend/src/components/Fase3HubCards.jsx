import { useState } from "react";
import { t } from "../utils/i18n";
import { buildDuelShareLink, decodeDuelCode } from "../utils/duelCode";

export default function Fase3HubCards({
  userName = "Pejuang CPNS",
  lang = "id",
  mistakesCount = 0,
  speedrunBest = 0,
  onStartMistakes,
  onClearMistakes,
  onStartSpeedrun,
  onAcceptDuel,
}) {
  const [duelInput, setDuelInput] = useState("");
  const [duelError, setDuelError] = useState("");

  const handleCreateWaLink = () => {
    const share = buildDuelShareLink({
      name: userName || "Pejuang CPNS",
      mode: "campuran",
      count: 15,
      difficulty: "netral",
      score: 0,
      maks: 75,
      pct: 0,
      paket: "Tantangan Campuran (15 Soal)",
    });
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(share.url).catch(() => {});
    }
    window.open(share.waUrl, "_blank", "noopener,noreferrer");
  };

  const handleDuelSubmit = (e) => {
    e.preventDefault();
    const raw = duelInput.trim();
    if (!raw) return;

    let code = raw;
    if (raw.includes("duel=")) {
      try {
        const parsedUrl = new URL(raw);
        code = parsedUrl.searchParams.get("duel") || raw;
      } catch {
        code = raw.split("duel=")[1]?.split("&")[0] || raw;
      }
    }

    const decoded = decodeDuelCode(code);
    if (!decoded) {
      setDuelError(
        lang === "en"
          ? "Invalid duel code or link."
          : "Kode atau tautan duel tidak valid."
      );
      return;
    }

    setDuelError("");
    setDuelInput("");
    if (typeof onAcceptDuel === "function") onAcceptDuel(decoded);
  };

  const cardCls =
    "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col justify-between";

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 1. Ulang Soal Salah */}
      <div className={cardCls}>
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              {t("wrongBankTitle", lang)}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {mistakesCount} {t("questionsUnit", lang).toLowerCase()}
              </span>
              {mistakesCount > 0 && typeof onClearMistakes === "function" && (
                <button
                  type="button"
                  onClick={onClearMistakes}
                  className="text-[11px] font-semibold text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  {t("clear", lang)}
                </button>
              )}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t("wrongBankDesc", lang)}
          </p>
        </div>

        <button
          type="button"
          disabled={mistakesCount === 0}
          onClick={() => typeof onStartMistakes === "function" && onStartMistakes()}
          className={`mt-4 w-full py-2 rounded-xl text-xs font-semibold transition ${
            mistakesCount > 0
              ? "bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed"
          }`}
        >
          {mistakesCount > 0 ? t("startPractice", lang) : t("wrongBankEmpty", lang)}
        </button>
      </div>

      {/* 2. Mode Kilat 5 Menit */}
      <div className={cardCls}>
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {t("speedrunTitle", lang)}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {lang === "en" ? "Best" : "Rekor"}: {speedrunBest}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t("speedrunDesc", lang)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => typeof onStartSpeedrun === "function" && onStartSpeedrun()}
          className="mt-4 w-full py-2 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition cursor-pointer"
        >
          {t("startSpeedrun", lang)}
        </button>
      </div>

      {/* 3. Tantang Teman */}
      <div className={cardCls}>
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {t("duelTitle", lang)}
            </span>
            <button
              type="button"
              onClick={handleCreateWaLink}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline transition cursor-pointer"
            >
              {t("createWaLink", lang)}
            </button>
          </div>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t("duelDesc", lang)}
          </p>
        </div>

        <form onSubmit={handleDuelSubmit} className="mt-4 space-y-1.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={duelInput}
              onChange={(e) => {
                setDuelInput(e.target.value);
                if (duelError) setDuelError("");
              }}
              placeholder={t("duelPlaceholder", lang)}
              className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 transition cursor-pointer"
            >
              {t("duelStart", lang)}
            </button>
          </div>
          {duelError && (
            <p className="text-[11px] font-medium text-rose-500">{duelError}</p>
          )}
        </form>
      </div>
    </div>
  );
}
