import { useEffect, useState, useRef } from "react";

export default function useAntiCheat({
  isActive = false,
  maxViolations = 3,
  onMaxViolations,
}) {
  const [violations, setViolations] = useState(0);
  const [warningMsg, setWarningMsg] = useState("");
  const lastTriggerRef = useRef(0);

  // Reset hitungan kalau ujian baru dimulai
  useEffect(() => {
    if (isActive) {
      setViolations(0);
      setWarningMsg("");
    }
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    // Fungsi pencatat pelanggaran (jeda 1.5 detik biar tidak terhitung ganda)
    const addViolation = (reason) => {
      const now = Date.now();
      if (now - lastTriggerRef.current < 1500) return;
      lastTriggerRef.current = now;

      setViolations((prev) => {
        const next = prev + 1;
        setWarningMsg(
          `Peringatan (${next}/${maxViolations}): ${reason}`
        );
        if (next >= maxViolations && onMaxViolations) {
          setTimeout(() => onMaxViolations(reason), 500);
        }
        return next;
      });
    };

    // 1. Matikan blok teks di seluruh layar saat ujian
    document.body.classList.add("select-none");

    // 2. Blokir Copy, Cut, Paste, dan Klik Kanan
    const blockAction = (e) => {
      e.preventDefault();
      setWarningMsg("Copy-paste dan klik kanan dimatikan selama ujian.");
    };
    document.addEventListener("copy", blockAction);
    document.addEventListener("cut", blockAction);
    document.addEventListener("paste", blockAction);
    document.addEventListener("contextmenu", blockAction);

    // 3. Deteksi Pindah Tab atau Keluar Aplikasi
    const handleVisibility = () => {
      if (document.hidden) {
        addViolation("Dilarang berpindah tab atau keluar dari aplikasi saat ujian!");
      }
    };
    const handleBlur = () => {
      addViolation("Fokus pada layar ujian! Jangan membuka aplikasi lain.");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);

    // 4. Deteksi Tombol Screenshot & Shortcut Curang
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (
        e.key === "PrintScreen" ||
        (e.ctrlKey && ["c", "v", "u", "p", "s"].includes(key)) ||
        (e.metaKey && e.shiftKey && ["3", "4", "s"].includes(key)) ||
        e.key === "F12"
      ) {
        e.preventDefault();
        addViolation("Terdeteksi percobaan screenshot atau menyalin soal!");
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    // 5. Kunci Tombol Back (HP & Browser) agar tidak salah keluar
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
      setWarningMsg(
        "Tombol Kembali dikunci saat ujian. Klik tombol 'Selesai' jika ingin keluar."
      );
    };
    window.addEventListener("popstate", handlePopState);

    // 6. Tahan Refresh / Tutup Tab tidak sengaja
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    // Bersihkan semua aturan kalau ujian sudah selesai
    return () => {
      document.body.classList.remove("select-none");
      document.removeEventListener("copy", blockAction);
      document.removeEventListener("cut", blockAction);
      document.removeEventListener("paste", blockAction);
      document.removeEventListener("contextmenu", blockAction);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isActive, maxViolations, onMaxViolations]);

  return {
    violations,
    warningMsg,
    clearWarning: () => setWarningMsg(""),
  };
}
