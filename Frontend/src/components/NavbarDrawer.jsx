import { useEffect, useState } from "react";
import { t } from "../utils/i18n";

export default function NavbarDrawer({
  open,
  isOpen,
  onClose,
  user,
  lang = "id",
  onGoHome,
  onOpenProfile,
  onOpenRadar,
  onOpenStats,
  onOpenAchievements,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenHelp,
  onLogout,
}) {
  const isControlled = typeof open === "boolean" || typeof isOpen === "boolean";
  const [internalOpen, setInternalOpen] = useState(false);

  const visible = isControlled
    ? typeof open === "boolean"
      ? open
      : Boolean(isOpen)
    : internalOpen;

  const closeDrawer = () => {
    if (!isControlled) setInternalOpen(false);
    if (typeof onClose === "function") onClose();
  };

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  const run = (fn) => {
    if (typeof fn === "function") fn();
    closeDrawer();
  };

  const displayName = user?.full_name || user?.name || "Peserta";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("") || "P";

  const items = [
    { title: t("home", lang), sub: t("homeSub", lang), action: onGoHome },
    { title: t("leaderboard", lang), sub: t("leaderboardSub", lang), action: onOpenLeaderboard },
    { title: t("radar", lang), sub: t("radarSub", lang), action: onOpenRadar },
    { title: t("stats", lang), sub: t("statsSub", lang), action: onOpenStats },
    { title: t("achievements", lang), sub: t("achievementsSub", lang), action: onOpenAchievements },
    { title: t("settings", lang), sub: t("settingsSub", lang), action: onOpenSettings },
    { title: t("helpAdmin", lang), sub: t("helpAdminSub", lang), action: onOpenHelp },
  ].filter((item) => typeof item.action === "function");

  return (
    <>
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => run(onGoHome)}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="OtakinCPNS"
              className="w-9 h-9 rounded-xl object-contain bg-emerald-50 dark:bg-emerald-950/40 p-1 border border-emerald-200/70 dark:border-emerald-800/60"
            />
            <div className="leading-tight">
              <span className="block font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                OtakinCPNS
              </span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Simulasi CAT & SKD
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setInternalOpen(true)}
            aria-label={t("menu", lang)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-emerald-500 text-slate-700 dark:text-slate-200 text-sm font-semibold cursor-pointer transition"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span className="hidden sm:inline">{t("menu", lang)}</span>
          </button>
        </div>
      </header>

      {/* Drawer Menu */}
      {visible && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          onClick={closeDrawer}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-5 flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold">{t("menu", lang)}</h2>
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:underline cursor-pointer"
                >
                  {t("close", lang)}
                </button>
              </div>

              {/* Kartu Profil */}
              {typeof onOpenProfile === "function" && (
                <button
                  type="button"
                  onClick={() => run(onOpenProfile)}
                  className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800/90 flex items-center gap-3 mb-3 text-left transition cursor-pointer"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0"
                    style={{ backgroundColor: user?.avatar_bg || "#059669" }}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{t("profile", lang)}</p>
                    <p className="text-xs truncate text-slate-500 dark:text-slate-400">
                      {displayName}
                    </p>
                  </div>
                </button>
              )}

              {/* Grid Menu */}
              <div className="grid grid-cols-2 gap-2.5">
                {items.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => run(item.action)}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800/90 text-left transition cursor-pointer"
                  >
                    <p className="font-semibold text-sm leading-snug">{item.title}</p>
                    <p className="text-xs mt-1 leading-snug text-slate-500 dark:text-slate-400">
                      {item.sub}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {typeof onLogout === "function" && (
              <button
                type="button"
                onClick={() => run(onLogout)}
                className="mt-6 w-full py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-semibold text-sm transition cursor-pointer"
              >
                {t("logout", lang)}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
