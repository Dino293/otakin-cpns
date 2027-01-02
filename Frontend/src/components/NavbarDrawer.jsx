import React, { useState } from "react";
import { t } from "../utils/i18n";

export default function NavbarDrawer({
  user,
  lang = "id",
  onGoHome,
  onOpenProfile,
  onOpenRadar,
  onOpenAchievements,
  onOpenStats,
  onOpenSettings,
  onOpenHelp,
  onLogout,
}) {
  const [open, setOpen] = useState(false);

  const handleAction = (fn) => {
    setOpen(false);
    if (fn) fn();
  };

  return (
    <>
      {/* Header Atas */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            onClick={onGoHome}
            className="flex items-center gap-2.5 text-lg font-bold text-emerald-600 dark:text-emerald-400 cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="OtakinCPNS"
              className="w-8 h-8 rounded-lg object-cover shrink-0"
            />
            <span>OtakinCPNS</span>
          </button>

          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden sm:inline text-sm font-medium text-slate-600 dark:text-slate-300">
                {user.full_name}
              </span>
            )}
            <button
              onClick={() => setOpen(true)}
              aria-label="Buka Menu"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {/* Ikon 3 Garis Hamburger */}
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Panel Menu Meluncur dari Samping */}
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          {/* Klik area gelap untuk tutup */}
          <div className="flex-1" onClick={() => setOpen(false)} />

          {/* Isi Drawer: 1 kolom di Portrait, 2 kolom di Landscape/Layar Lebar */}
          <div className="w-80 landscape:w-[520px] sm:w-[460px] max-w-[90vw] h-full bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 p-5 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="font-bold text-slate-900 dark:text-white">
                  Menu
                </span>
                <button
                  onClick={() => setOpen(false)}
                  className="text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  {t(lang, "close")}
                </button>
              </div>

              {/* Grid Adaptif: 1 Card (Portrait) vs 2 Card (Landscape) */}
              <div className="grid grid-cols-1 landscape:grid-cols-2 sm:grid-cols-2 gap-3">
                {/* Card 1: Profil */}
                <button
                  onClick={() => handleAction(onOpenProfile)}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-emerald-500 text-left transition cursor-pointer"
                >
                  <img
                    src={
                      user?.avatar_url ||
                      `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${user?.nik || "otakin"}`
                    }
                    alt="Avatar"
                    className="w-10 h-10 rounded-full border border-emerald-500 bg-white shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {t(lang, "profile")}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user?.full_name || "Peserta"}
                    </p>
                  </div>
                </button>

                {/* Card 2: Radar Potensi (Di Samping Profil) */}
                <button
                  onClick={() => handleAction(onOpenRadar)}
                  className="p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 hover:border-indigo-500 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                    🕸️ Radar Potensi
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Grafik 6 sisi kemampuan
                  </p>
                </button>

                {/* Card 3: Beranda */}
                <button
                  onClick={() => handleAction(onGoHome)}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-emerald-500 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t(lang, "home")}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Pilih paket soal & misi
                  </p>
                </button>

                {/* Card 4: Statistik & Perkembangan */}
                <button
                  onClick={() => handleAction(onOpenStats)}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-emerald-500 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    📈 Statistik & Perkembangan
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Grafik nilai & riwayat KKM
                  </p>
                </button>

                {/* Card 5: Achievement */}
                <button
                  onClick={() => handleAction(onOpenAchievements)}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-emerald-500 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    🏆 Achievement
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Lencana & progres misi
                  </p>
                </button>

                {/* Card 6: Pengaturan */}
                <button
                  onClick={() => handleAction(onOpenSettings)}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-emerald-500 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t(lang, "settings")}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Tema, suara, teks & bahasa
                  </p>
                </button>

                {/* Card 7: Bantuan & Chatbot */}
                <button
                  onClick={() => handleAction(onOpenHelp)}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-emerald-500 text-left transition cursor-pointer"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t(lang, "help")}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Chatbot & kontak admin
                  </p>
                </button>
              </div>
            </div>

            {/* Tombol Keluar di Bawah */}
            <button
              onClick={() => handleAction(onLogout)}
              className="mt-6 w-full py-2.5 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 font-semibold text-sm border border-red-200 dark:border-red-800 hover:bg-red-100 transition cursor-pointer"
            >
              {t(lang, "logout")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
