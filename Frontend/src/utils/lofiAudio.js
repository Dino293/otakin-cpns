/**
 * OtakinCPNS v3 — Mesin Musik Fokus Lo-Fi Chill (100% Web Audio API, 0 file MP3, bebas copyright)
 */

let audioCtx = null;
let masterGain = null;
let loopTimer = null;
let isPlaying = false;
let stepIndex = 0;

// Progresi chord Lo-Fi chill (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
const CHORDS = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 174.61, 220.0, 261.63], // Dm7
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
];

function playWarmChord(freqs, duration = 2.4) {
  if (!audioCtx || !masterGain) return;
  const now = audioCtx.currentTime;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(900, now);
  filter.connect(masterGain);

  freqs.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = idx % 2 === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(filter);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  });
}

function playSoftKick() {
  if (!audioCtx || !masterGain) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(110, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.2);
}

export function startLofi(volume = 0.25) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.connect(audioCtx.destination);
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    masterGain.gain.setValueAtTime(
      Math.max(0.02, Math.min(1, Number(volume) || 0.25)),
      audioCtx.currentTime
    );

    if (isPlaying) return;
    isPlaying = true;
    stepIndex = 0;

    const tick = () => {
      if (!isPlaying) return;
      if (stepIndex % 4 === 0) {
        const chordIdx = Math.floor(stepIndex / 4) % CHORDS.length;
        playWarmChord(CHORDS[chordIdx], 2.5);
      }
      if (stepIndex % 2 === 0) {
        playSoftKick();
      }
      stepIndex += 1;
    };

    tick();
    loopTimer = setInterval(tick, 650);
  } catch {
    // Abaikan jika browser memblokir autoplay
  }
}

export function setLofiVolume(volume = 0.25) {
  if (audioCtx && masterGain) {
    masterGain.gain.setValueAtTime(
      Math.max(0.02, Math.min(1, Number(volume) || 0.25)),
      audioCtx.currentTime
    );
  }
}

export function stopLofi() {
  isPlaying = false;
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
}

export function isLofiPlaying() {
  return isPlaying;
}
