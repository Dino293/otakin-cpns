import { useState, useEffect } from "react";
import { t } from "../utils/i18n";

const AVATAR_STYLES = ["bottts-neutral", "adventurer", "fun-emoji", "avataaars"];

export const PROFILE_BACKGROUNDS = [
  { id: "emerald", name: "Emerald", gradient: "from-emerald-500 via-teal-600 to-green-700" },
  { id: "indigo", name: "Indigo", gradient: "from-indigo-600 via-violet-600 to-purple-800" },
  { id: "sunset", name: "Sunset", gradient: "from-orange-500 via-rose-500 to-pink-600" },
  { id: "cyber", name: "Cyber", gradient: "from-slate-900 via-cyan-900 to-emerald-900" },
  { id: "gold", name: "Gold", gradient: "from-amber-400 via-yellow-500 to-orange-600" },
  { id: "ocean", name: "Ocean", gradient: "from-sky-500 via-blue-600 to-indigo-700" },
  { id: "crimson", name: "Crimson", gradient: "from-red-600 via-rose-700 to-slate-900" },
  { id: "sakura", name: "Sakura", gradient: "from-pink-400 via-fuchsia-500 to-purple-600" },
];

const AVATAR_PRESETS = [
  { id: "bot1", label: "Cyber Bot", url: "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=GarudaBot" },
  { id: "bot2", label: "AI Genius", url: "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=OtakinAI" },
  { id: "adv1", label: "Pejuang 1", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=PejuangNIP" },
  { id: "adv2", label: "Pejuang 2", url: "https://api.dicebear.com/9.x/adventurer/svg?seed=SiapCPNS" },
  { id: "emo1", label: "Ceria", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=SemangatASN" },
  { id: "emo2", label: "Fokus", url: "https://api.dicebear.com/9.x/fun-emoji/svg?seed=LulusSKD" },
  { id: "ava1", label: "Scholar", url: "https://api.dicebear.com/9.x/avataaars/svg?seed=MasterTIU" },
  { id: "ava2", label: "Captain", url: "https://api.dicebear.com/9.x/avataaars/svg?seed=LegendASN" },
];

export function getProfileBgConfig(bgId) {
  return PROFILE_BACKGROUNDS.find((b) => b.id === bgId) || PROFILE_BACKGROUNDS[0];
}

export default function ProfileModal({
  isOpen,
  onClose,
  user,
  apiBase,
  lang = "id",
  onProfileUpdated,
}) {
  const isEn = lang === "en";
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [newPassword, setNewPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(
    user?.avatar_url ||
      `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${user?.nik || "otakin"}`
  );
  const [avatarBg, setAvatarBg] = useState(user?.avatar_bg || "emerald");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    if (isOpen && user) {
      setFullName(user.full_name || "");
      setEmail(user.email || "");
      setAvatarUrl(
        user.avatar_url ||
          `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${user.nik || "otakin"}`
      );
      setAvatarBg(user.avatar_bg || "emerald");
      setNewPassword("");
      setMsg({ type: "", text: "" });
    }
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const activeBg = getProfileBgConfig(avatarBg);

  const generateNewAvatar = () => {
    const style = AVATAR_STYLES[Math.floor(Math.random() * AVATAR_STYLES.length)];
    const randomSeed = Math.random().toString(36).substring(2, 10);
    setAvatarUrl(`https://api.dicebear.com/9.x/${style}/svg?seed=${randomSeed}`);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    if (!fullName.trim()) {
      return setMsg({
        type: "error",
        text: isEn ? "Full name cannot be empty." : "Nama lengkap tidak boleh kosong.",
      });
    }
    if (newPassword && newPassword.length < 6) {
      return setMsg({
        type: "error",
        text: isEn ? "New password must be at least 6 characters." : "Password baru minimal 6 karakter.",
      });
    }

    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/auth.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_profile",
          user_id: user.id,
          full_name: fullName.trim(),
          email: email.trim(),
          avatar_url: avatarUrl,
          avatar_bg: avatarBg,
          new_password: newPassword,
        }),
      });

      const data = await res.json();
      const isOk = data.success === true || data.status === "success";
      if (!res.ok || !isOk) {
        throw new Error(data.message || (isEn ? "Failed to save profile." : "Gagal menyimpan profil."));
      }

      const updated = {
        ...user,
        ...(data.data || data.user || {}),
        avatar_bg: (data.data || data.user)?.avatar_bg || avatarBg,
      };
      onProfileUpdated(updated);
      setNewPassword("");
      setMsg({
        type: "success",
        text: isEn ? "Profile updated successfully." : "Profil berhasil diperbarui.",
      });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t(lang, "profile")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
          >
            {t(lang, "close")}
          </button>
        </div>

        {/* Banner Profil + Avatar */}
        <div className={`rounded-2xl p-5 mb-5 bg-gradient-to-br ${activeBg.gradient} text-white flex flex-col items-center shadow-md`}>
          <img
            src={avatarUrl}
            alt="Avatar"
            className="w-24 h-24 rounded-full border-4 border-white/80 bg-white/20 object-cover shadow-lg"
          />
          <p className="mt-2 font-bold text-base">{fullName || user.full_name}</p>
          <p className="text-xs text-white/85">
            XP: {user.total_xp || 0} · Streak: {user.streak_days || 0} {t(lang, "days")}
          </p>
          <button
            type="button"
            onClick={generateNewAvatar}
            className="mt-3 px-4 py-1.5 rounded-full text-xs font-semibold bg-white/20 hover:bg-white/30 text-white border border-white/40 transition cursor-pointer"
          >
            {isEn ? "Randomize Avatar" : "Acak Avatar Animasi"}
          </button>
        </div>

        {/* Pilihan Avatar */}
        <div className="mb-4">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            {isEn ? "Choose Avatar" : "Pilih Avatar Animasi"}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {AVATAR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setAvatarUrl(preset.url)}
                className={`p-1.5 rounded-xl border-2 flex flex-col items-center transition cursor-pointer ${
                  avatarUrl === preset.url
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40"
                    : "border-slate-200 dark:border-slate-700 hover:border-emerald-300"
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <span className="text-[10px] font-semibold mt-1 text-slate-700 dark:text-slate-300 truncate w-full text-center">
                  {preset.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Pilihan Background Profil */}
        <div className="mb-5">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            {isEn ? "Profile Background" : "Pilih Background Profil"}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {PROFILE_BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => setAvatarBg(bg.id)}
                className={`rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                  avatarBg === bg.id
                    ? "border-emerald-500 ring-2 ring-emerald-400/40"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className={`h-8 w-full bg-gradient-to-br ${bg.gradient}`} />
                <p className="text-[10px] font-bold py-1 text-center text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800">
                  {bg.name}
                </p>
              </button>
            ))}
          </div>
        </div>

        {msg.text && (
          <div
            className={`mb-4 p-3 rounded-xl text-sm ${
              msg.type === "error"
                ? "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300"
                : "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isEn ? "NIK (Locked)" : "NIK (Terkunci)"}
            </label>
            <input
              type="text"
              value={user.nik || ""}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isEn ? "Full Name" : "Nama Lengkap"}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={isEn ? "Enter full name" : "Masukkan nama lengkap"}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isEn ? "Email (Optional)" : "Email (Opsional)"}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {isEn
                ? "Change Password (Leave blank to keep current)"
                : "Ganti Password (Kosongkan jika tidak diubah)"}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={isEn ? "Minimum 6 characters" : "Minimal 6 karakter"}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold text-sm transition cursor-pointer"
          >
            {loading ? (isEn ? "Saving..." : "Menyimpan...") : t(lang, "save")}
          </button>
        </form>
      </div>
    </div>
  );
}
