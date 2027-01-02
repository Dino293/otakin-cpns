import React, { useState } from "react";
import { buildDuelShareLink, decodeDuelCode } from "../utils/duelCode";

export default function Fase3HubCards({
  userName,
  mistakesCount = 0,
  speedrunBest = 0,
  onStartMistakes,
  onClearMistakes,
  onStartSpeedrun,
  onAcceptDuel,
}) {
  const [duelInput, setDuelInput] = useState("");
  const [duelFeedback, setDuelFeedback] = useState("");

  const handleJoinDuel = (e) => {
    e.preventDefault();
    const parsed = decodeDuelCode(duelInput);
    if (!parsed) {
      setDuelFeedback("Kode atau link duel tidak valid.");
      return;
    }
    setDuelFeedback("");
    setDuelInput("");
    onAcceptDuel?.(parsed);
  };

  const handleCreateQuickDuel = () => {
    const share = buildDuelShareLink({
      name: userName || "Pejuang CPNS",
      mode: "campuran",
      count: 15,
      difficulty: "netral",
      score: 0,
      maks: 75,
      pct: 0,
      paket: "Duel Campuran 15 Soal",
    });
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(share.url).catch(() => {});
      setDuelFeedback("Link duel disalin! Membuka WhatsApp...");
    }
    window.open(share.waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* 1. Soal Salahku (Mistake Vault) */}
      <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-4 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              📕 Soal Salahku
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {mistakesCount} soal
            </span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
            Latihan Ulang Kesalahan
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Soal yang pernah salah otomatis tersimpan. Jika berhasil dijawab benar, soal otomatis hilang dari daftar.
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            disabled={mistakesCount === 0}
            onClick={onStartMistakes}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition ${
              mistakesCount > 0
                ? "bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            }`}
          >
            {mistakesCount > 0 ? "Tuntaskan Sekarang" : "Belum Ada Soal Salah"}
          </button>
          {mistakesCount > 0 && (
            <button
              type="button"
              onClick={onClearMistakes}
              className="py-2.5 px-3 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-500 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 2. Speedrun 5 Menit */}
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-slate-900 p-4 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              ⚡ Speedrun 5 Menit
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              Rekor: {speedrunBest}
            </span>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
            Mode Kilat + Skor Combo
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            30 soal acak dalam 5 menit. Jawab benar beruntun untuk aktifkan pengali Combo hingga 4x poin!
          </p>
        </div>

        <button
          type="button"
          onClick={onStartSpeedrun}
          className="mt-4 w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold transition cursor-pointer"
        >
          ⚡ Mulai Speedrun 5 Menit
        </button>
      </div>

      {/* 3. Tantang Teman (Duel Paket Soal) */}
      <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-white dark:bg-slate-900 p-4 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              ⚔️ Tantang Teman
            </span>
            <button
              type="button"
              onClick={handleCreateQuickDuel}
              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Buat Link WA →
            </button>
          </div>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
            Duel Paket Soal via Kode
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tempel kode atau link tantangan dari teman untuk adu skor di paket soal yang sama.
          </p>
        </div>

        <form onSubmit={handleJoinDuel} className="mt-3 space-y-1.5">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={duelInput}
              onChange={(e) => setDuelInput(e.target.value)}
              placeholder="Tempel kode OTK-... atau link"
              className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Duel
            </button>
          </div>
          {duelFeedback && (
            <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              {duelFeedback}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
