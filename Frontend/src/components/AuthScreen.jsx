import React, { useState } from "react";

export default function AuthScreen({ apiBase, onLoginSuccess }) {
  const [mode, setMode] = useState("login"); // "login" atau "register"
  const [fullName, setFullName] = useState("");
  const [nik, setNik] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleNikChange = (e) => {
    // Hanya terima angka, maksimal 16 digit
    const onlyNums = e.target.value.replace(/\D/g, "").slice(0, 16);
    setNik(onlyNums);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "register" && !fullName.trim()) {
      return setError("Nama lengkap wajib diisi.");
    }
    if (nik.length !== 16) {
      return setError("NIK wajib 16 angka.");
    }
    if (password.length < 6) {
      return setError("Password minimal 6 karakter.");
    }

    setLoading(true);
    try {
      const payload =
        mode === "login"
          ? { action: "login", nik, password }
          : {
              action: "register",
              full_name: fullName.trim(),
              nik,
              password,
              email: email.trim(),
            };

      const res = await fetch(`${apiBase}/auth.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      const isOk = data.success === true || data.status === "success";
      if (!res.ok || !isOk) {
        throw new Error(data.message || "Gagal masuk. Cek kembali data kamu.");
      }

      onLoginSuccess(data.data || data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-6">
        {/* Judul */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            OtakinCPNS
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {mode === "login"
              ? "Masuk dengan NIK dan Password kamu"
              : "Buat akun baru untuk mulai latihan"}
          </p>
        </div>

        {/* Tombol Pindah Tab Login / Daftar */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
              mode === "login"
                ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
              mode === "register"
                ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Daftar Baru
          </button>
        </div>

        {/* Pesan Error */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Form Login & Register */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                name="full_name"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              NIK (16 Angka) *
            </label>
            <input
              type="text"
              inputMode="numeric"
              name="username"
              autoComplete="username"
              required
              value={nik}
              onChange={handleNikChange}
              placeholder="Masukkan 16 digit NIK"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-xs text-slate-400 mt-1">
              {nik.length}/16 angka (hanya untuk simulasi akun, tidak terhubung ke SSCASN)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                name="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-16"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-emerald-600 cursor-pointer"
              >
                {showPass ? "Tutup" : "Lihat"}
              </button>
            </div>
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email Google Play (Opsional)
              </label>
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@gmail.com (boleh dikosongkan)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold transition cursor-pointer"
          >
            {loading
              ? "Memproses..."
              : mode === "login"
              ? "Masuk Sekarang"
              : "Daftar & Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
