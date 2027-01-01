import React from "react";
import { LANGUAGES, t } from "../utils/i18n";

export default function SettingsModal({ isOpen, onClose, prefs, onUpdatePrefs }) {
  if (!isOpen) return null;

  const lang = prefs.lang || "id";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t(lang, "settings")}
          </h2>
          <button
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

          {/* Toggle Kontras Tinggi */}
          <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t(lang, "contrast")}
            </span>
            <input
              type="checkbox"
              checked={!!prefs.highContrast}
              onChange={(e) => onUpdatePrefs({ highContrast: e.target.checked })}
              className="w-5 h-5 accent-emerald-600 cursor-pointer"
            />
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

          {/* Toggle Teks Besar */}
          <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t(lang, "largeText")}
            </span>
            <input
              type="checkbox"
              checked={!!prefs.largeText}
              onChange={(e) => onUpdatePrefs({ largeText: e.target.checked })}
              className="w-5 h-5 accent-emerald-600 cursor-pointer"
            />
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
