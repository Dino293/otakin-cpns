import React, { useState } from "react";
import { t } from "../utils/i18n";

const AVATAR_STYLES = ["bottts-neutral", "adventurer", "fun-emoji", "avataaars"];

export default function ProfileModal({
  isOpen,
  onClose,
  user,
  apiBase,
  lang = "id",
  onProfileUpdated,
}) {
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [newPassword, setNewPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(
    user?.avatar_url ||
      `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${user?.nik || "otakin"}`
  );
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  if (!isOpen || !user) return null;

  const generateNewAvatar = () => {
    const style = AVATAR_STYLES[Math.floor(Math.random() * AVATAR_STYLES.length)];
    const randomSeed = Math.random().toString(36).substring(2, 10);
    setAvatarUrl(`https://api.dicebear.com/9.x/${style}/svg?seed=${randomSeed}`);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    if (!fullName.trim()) {
      return setMsg({ type: "error", text: "Nama lengkap tidak boleh kosong." });
    }
    if (newPassword && newPassword.length < 6) {
      return setMsg({ type: "error", text: "Password baru minimal 6 karakter." });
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
          new_password: newPassword,
        }),
      });

      const data = await res.json();
      const isOk = data.success === true || data.status === "success";
      if (!res.ok || !isOk) {
        throw new Error(data.message || "Gagal menyimpan profil.");
      }

      onProfileUpdated(data.data || data.user);
      setNewPassword("");
      setMsg({ type: "success", text: "Profil berhasil diperbarui!" });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t(lang, "profile")}
          </h2>
          <button
            onClick={onClose}
            className="text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
          >
            {t(lang, "close")}
          </button>
        </div>

        {/* Avatar Animasi */}
        <div className="flex flex-col items-center mb-5">
          <img
            src={avatarUrl}
            alt="Avatar"
            className="w-24 h-24 rounded-full border-4 border-emerald-500 bg-slate-100 dark:bg-slate-800 object-cover"
          />
          <button
            type="button"
            onClick={generateNewAvatar}
            className="mt-3 px-4 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
          >
            Acak Avatar Animasi
          </button>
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
              NIK (Terkunci)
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
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Email Google Play (Opsional)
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
              Ganti Password (Kosongkan jika tidak diubah)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold text-sm transition cursor-pointer"
          >
            {loading ? "Menyimpan..." : t(lang, "save")}
          </button>
        </form>
      </div>
    </div>
  );
}
