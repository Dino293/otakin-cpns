import React from "react";
import { LANGUAGES, t } from "../utils/i18n";

export default function SettingsModal({ isOpen, onClose, prefs, onUpdatePrefs }) {
  if (!isOpen) return null;

  const lang = prefs?.lang || "id";
  const textSize = prefs?.textSize || (prefs?.largeText ? "lg" : "md");
  const lofiOn = Boolean(prefs?.lofi);
  const lofiVolume = prefs?.lofiVolume ?? 0.25;

  const setTextSize = (size) => {
    onUpdatePrefs({
      textSize: size,
      largeText: size === "lg",
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t(lang, "settings")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
          >
            {t(lang, "close")}
          </button>
        </div>

        <div className="space-y-4">
          {/* Tema Terang / Gelap */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {t(lang, "theme")}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdatePrefs({ theme: "light" })}
                className={`py-2 px-3 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                  prefs.theme === "light"
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {t(lang, "light")}
              </button>
              <button
                type="button"
                onClick={() => onUpdatePrefs({ theme: "dark" })}
                className={`py-2 px-3 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                  prefs.theme === "dark"
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
              >
                {t(lang, "dark")}
              </button>
            </div>
          </div>

          {/* Toggle Efek Suara */}
          <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t(lang, "sound")}
            </span>
            <input
              type="checkbox"
              checked={!!prefs.sound}
              onChange={(e) => onUpdatePrefs({ sound: e.target.checked })}
              className="w-5 h-5 accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Musik Fokus Lo-Fi (Web Audio) */}
          <div className="py-2 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  🎧 Musik Fokus Lo-Fi
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Instrumen chill bebas copyright (Web Audio)
                </span>
              </div>
              <input
                type="checkbox"
                checked={lofiOn}
                onChange={(e) => onUpdatePrefs({ lofi: e.target.checked })}
                className="w-5 h-5 accent-indigo-600 cursor-pointer"
              />
            </div>

            {lofiOn && (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Volume
                </span>
                <input
                  type="range"
                  min="0.05"
                  max="0.8"
                  step="0.05"
                  value={lofiVolume}
                  onChange={(e) =>
                    onUpdatePrefs({ lofiVolume: parseFloat(e.target.value) })
                  }
                  className="flex-1 accent-indigo-600 cursor-pointer"
                />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 w-9 text-right">
                  {Math.round(lofiVolume * 100)}%
                </span>
              </div>
            )}
          </div>

          {/* Pilihan Ukuran Teks (3 Level: Kecil, Sedang, Besar) */}
          <div className="py-2 border-b border-slate-100 dark:border-slate-800">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {t(lang, "largeText")} (3 Ukuran)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "sm", label: "Kecil" },
                { id: "md", label: "Sedang" },
                { id: "lg", label: "Besar" },
              ].map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setTextSize(sz.id)}
                  className={`py-2 px-3 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    textSize === sz.id
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pilihan Bahasa */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {t(lang, "language")}
            </label>
            <select
              value={lang}
              onChange={(e) => onUpdatePrefs({ lang: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition cursor-pointer"
        >
          {t(lang, "save")}
        </button>
      </div>
    </div>
  );
}
