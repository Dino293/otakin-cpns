import { useEffect, useState, useRef } from "react";

// Efek suara alarm bahaya (0 file MP3)
function mainkanAlarmBahaya() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(620, ctx.currentTime + 0.15);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Abaikan jika browser memblokir audio
  }
}

export default function useAntiCheat({
  isActive = false,
  soundEnabled = true,
  maxViolations = 3,
  onMaxViolations,
}) {
  const [violations, setViolations] = useState(0);
  const [warningMsg, setWarningMsg] = useState("");
  const lastTriggerRef = useRef(0);

  useEffect(() => {
    if (isActive) {
      setViolations(0);
      setWarningMsg("");
    }
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    const triggerAlarm = () => {
      if (soundEnabled) mainkanAlarmBahaya();
    };

    const addViolation = (reason) => {
      const now = Date.now();
      if (now - lastTriggerRef.current < 1500) return;
      lastTriggerRef.current = now;

      triggerAlarm();
      setViolations((prev) => {
        const next = prev + 1;
        setWarningMsg(`BAHAYA (${next}/${maxViolations}): ${reason}`);
        if (next >= maxViolations && onMaxViolations) {
          setTimeout(() => onMaxViolations(reason), 600);
        }
        return next;
      });
    };

    // 1. Matikan blok teks
    document.body.classList.add("select-none");

    // 2. Blokir Copy, Cut, Paste, Klik Kanan
    const blockAction = (e) => {
      e.preventDefault();
      triggerAlarm();
      setWarningMsg("BAHAYA: Copy-paste dan klik kanan dilarang saat ujian!");
    };
    document.addEventListener("copy", blockAction);
    document.addEventListener("cut", blockAction);
    document.addEventListener("paste", blockAction);
    document.addEventListener("contextmenu", blockAction);

    // 3. Deteksi Pindah Tab / Keluar Aplikasi
    const handleVisibility = () => {
      if (document.hidden) {
        addViolation("Dilarang berpindah tab atau keluar aplikasi saat ujian!");
      }
    };
    const handleBlur = () => {
      addViolation("Fokus pada layar ujian! Jangan membuka aplikasi lain.");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);

    // 4. Blokir Backspace & Deteksi Screenshot / Shortcut Curang
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      const tag = e.target.tagName;
      const isInput = tag === "INPUT" || tag === "TEXTAREA";

      // Cegah tombol Backspace bikin mundur/bingung di Chrome
      if (e.key === "Backspace" && !isInput) {
        e.preventDefault();
        triggerAlarm();
        setWarningMsg("Tombol Backspace dikunci saat ujian. Klik tombol 'Selesai' untuk keluar.");
        return;
      }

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

    // 5. Kunci Tombol Back Browser / HP
    window.history.pushState({ examLock: true }, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState({ examLock: true }, "", window.location.href);
      triggerAlarm();
      setWarningMsg("Tombol Kembali (Back) dikunci saat ujian! Klik tombol 'Selesai' jika ingin keluar.");
    };
    window.addEventListener("popstate", handlePopState);

    // 6. Tahan Refresh / Tutup Tab
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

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
  }, [isActive, soundEnabled, maxViolations, onMaxViolations]);

  return {
    violations,
    warningMsg,
    clearWarning: () => setWarningMsg(""),
  };
}
