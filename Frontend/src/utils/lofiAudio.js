// Generator Musik Lo-Fi Tenang (0 file MP3, Web Audio API)
let audioCtx = null;
let masterGain = null;
let busGain = null;
let noiseSource = null;
let chordTimer = null;
let isPlaying = false;
let currentVolume = 0.65;
let chordIndex = 0;

// Progresi chord jazz lo-fi hangat & santai (register rendah-tengah, tanpa nada tinggi tajam)
const CHORDS = [
  { bass: 87.31, notes: [174.61, 220.0, 261.63, 329.63] },  // Fmaj7
  { bass: 82.41, notes: [164.81, 196.0, 246.94, 293.66] },  // Em7
  { bass: 73.42, notes: [146.83, 174.61, 220.0, 261.63] },  // Dm7
  { bass: 65.41, notes: [130.81, 164.81, 196.0, 246.94] },  // Cmaj7
  { bass: 110.0, notes: [164.81, 196.0, 220.0, 261.63] },   // Am7
  { bass: 73.42, notes: [146.83, 174.61, 220.0, 329.63] },  // Dm9
  { bass: 98.0,  notes: [146.83, 174.61, 246.94, 329.63] }, // G13
  { bass: 65.41, notes: [130.81, 164.81, 196.0, 293.66] },  // Cadd9
];

function normalizeVolume(vol) {
  const num = Number(vol);
  if (Number.isNaN(num)) return 0.65;
  // Mendukung input 0..1 maupun 0..100
  const scaled = num > 1 ? num / 100 : num;
  return Math.max(0, Math.min(1, scaled));
}

function mapGain(vol) {
  // Kurva volume yang lebih lantang & terasa jelas di 50%–100%
  return Math.pow(vol, 1.15) * 1.15;
}

function createAmbientBed(ctx, destination) {
  const bufferSize = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Pink-ish noise super lembut (nuansa hujan/vinyl hangat, bukan desis keras)
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = (b0 + b1 + b2) * 0.12;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 480;

  const gain = ctx.createGain();
  gain.gain.value = 0.045;

  src.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  src.start();
  return src;
}

function playWarmChord(ctx, destination, chord, durationSec) {
  const now = ctx.currentTime;

  // 1. Sub-bass lembut
  const bassOsc = ctx.createOscillator();
  const bassGain = ctx.createGain();
  bassOsc.type = "sine";
  bassOsc.frequency.setValueAtTime(chord.bass, now);
  bassGain.gain.setValueAtTime(0.0001, now);
  bassGain.gain.linearRampToValueAtTime(0.28, now + 0.35);
  bassGain.gain.exponentialRampToValueAtTime(0.14, now + durationSec * 0.75);
  bassGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
  bassOsc.connect(bassGain);
  bassGain.connect(destination);
  bassOsc.start(now);
  bassOsc.stop(now + durationSec + 0.08);

  // 2. Electric piano chord (sine + triangle sedikit detune untuk efek analog)
  chord.notes.forEach((freq, idx) => {
    const strum = idx * 0.055; // petikan halus seperti tangan di tuts piano
    const startAt = now + strum;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(freq, startAt);
    osc2.frequency.setValueAtTime(freq * 1.0025, startAt); // detune hangat

    const peak = 0.16;
    noteGain.gain.setValueAtTime(0.0001, startAt);
    noteGain.gain.linearRampToValueAtTime(peak, startAt + 0.28);
    noteGain.gain.exponentialRampToValueAtTime(peak * 0.45, startAt + durationSec * 0.65);
    noteGain.gain.linearRampToValueAtTime(0.0001, startAt + durationSec);

    osc1.connect(noteGain);
    osc2.connect(noteGain);
    noteGain.connect(destination);

    osc1.start(startAt);
    osc2.start(startAt);
    osc1.stop(startAt + durationSec + 0.1);
    osc2.stop(startAt + durationSec + 0.1);
  });

  // 3. Satu nada melodi lembut di ketukan ke-3 (sangat jarang & tenang)
  if (Math.random() > 0.35) {
    const melFreq = chord.notes[chord.notes.length - 1] * 1.5;
    const melStart = now + durationSec * 0.5;
    const melOsc = ctx.createOscillator();
    const melGain = ctx.createGain();
    melOsc.type = "sine";
    melOsc.frequency.setValueAtTime(melFreq > 520 ? melFreq / 2 : melFreq, melStart);
    melGain.gain.setValueAtTime(0.0001, melStart);
    melGain.gain.linearRampToValueAtTime(0.075, melStart + 0.18);
    melGain.gain.exponentialRampToValueAtTime(0.0001, melStart + 1.4);
    melOsc.connect(melGain);
    melGain.connect(destination);
    melOsc.start(melStart);
    melOsc.stop(melStart + 1.5);
  }
}

export function startLofi(volume = currentVolume) {
  currentVolume = normalizeVolume(volume);

  if (isPlaying && audioCtx) {
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    setLofiVolume(currentVolume);
    return;
  }

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    // Master chain: Warm Lowpass -> Delay Echo Halus -> Soft Compressor -> Master Gain
    busGain = audioCtx.createGain();
    busGain.gain.value = 1.65;

    const warmFilter = audioCtx.createBiquadFilter();
    warmFilter.type = "lowpass";
    warmFilter.frequency.value = 780;
    warmFilter.Q.value = 0.7;

    const delay = audioCtx.createDelay();
    delay.delayTime.value = 0.42;
    const delayFeedback = audioCtx.createGain();
    delayFeedback.gain.value = 0.22;
    const delayWet = audioCtx.createGain();
    delayWet.gain.value = 0.18;

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.01, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.25, audioCtx.currentTime);

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(
      Math.max(0.0001, mapGain(currentVolume)),
      audioCtx.currentTime + 0.8
    );

    busGain.connect(warmFilter);
    warmFilter.connect(compressor);

    warmFilter.connect(delay);
    delay.connect(delayFeedback);
    delayFeedback.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(compressor);

    compressor.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    noiseSource = createAmbientBed(audioCtx, warmFilter);

    isPlaying = true;
    const chordDurationSec = 3.55; // ~68 BPM, sangat santai

    const scheduleNext = () => {
      if (!isPlaying || !audioCtx) return;
      const chord = CHORDS[chordIndex % CHORDS.length];
      chordIndex += 1;
      playWarmChord(audioCtx, busGain, chord, chordDurationSec);
    };

    scheduleNext();
    chordTimer = setInterval(scheduleNext, chordDurationSec * 1000);
  } catch {
    isPlaying = false;
  }
}

export function setLofiVolume(vol) {
  currentVolume = normalizeVolume(vol);
  if (masterGain && audioCtx) {
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(
      Math.max(0.0001, mapGain(currentVolume)),
      now,
      0.08
    );
  }
}

export function stopLofi() {
  isPlaying = false;
  if (chordTimer) {
    clearInterval(chordTimer);
    chordTimer = null;
  }

  if (noiseSource) {
    try {
      noiseSource.stop();
    } catch {}
    noiseSource = null;
  }

  if (masterGain && audioCtx) {
    const ctxRef = audioCtx;
    const now = ctxRef.currentTime;
    try {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
    } catch {}
    setTimeout(() => {
      try {
        ctxRef.close();
      } catch {}
    }, 450);
  }

  audioCtx = null;
  masterGain = null;
  busGain = null;
}
