/**
 * OtakinCPNS v3 — Fase 3
 * Encode/Decode kode & link WhatsApp untuk fitur "Tantang Teman" (Duel Paket Soal)
 */

export function encodeDuelPayload({
  name = "Pejuang CPNS",
  mode = "campuran",
  count = 15,
  difficulty = "netral",
  score = 0,
  maks = 75,
  pct = 0,
  paket = "Duel CPNS 15 Soal",
}) {
  const payload = {
    n: String(name).slice(0, 24),
    m: mode,
    c: Math.min(Math.max(Number(count) || 15, 5), 50),
    d: difficulty || "netral",
    s: Number(score) || 0,
    x: Number(maks) || 75,
    p: Number(pct) || 0,
    t: String(paket).slice(0, 42),
  };

  try {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return `OTK-${b64}`;
  } catch {
    return "";
  }
}

export function decodeDuelCode(rawInput) {
  if (!rawInput) return null;
  let code = String(rawInput).trim();

  // Jika user menempel full URL (?duel=OTK-...)
  if (code.includes("duel=")) {
    try {
      const urlObj = new URL(code);
      code = urlObj.searchParams.get("duel") || code;
    } catch {
      const match = code.match(/duel=([A-Za-z0-9_-]+)/);
      if (match) code = match[1];
    }
  }

  if (code.startsWith("OTK-")) {
    code = code.slice(4);
  }

  try {
    let b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4 !== 0) b64 += "=";
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const data = JSON.parse(new TextDecoder().decode(bytes));
    if (!data || !data.m) return null;

    return {
      challengerName: data.n || "Pejuang CPNS",
      mode: data.m || "campuran",
      count: Number(data.c) || 15,
      difficulty: data.d || "netral",
      challengerScore: Number(data.s) || 0,
      challengerMaks: Number(data.x) || 75,
      challengerPct: Number(data.p) || 0,
      paket: data.t || "Duel CPNS",
    };
  } catch {
    return null;
  }
}

export function buildDuelShareLink(payload) {
  const code = encodeDuelPayload(payload);
  const origin =
    typeof window !== "undefined" && window.location.origin
      ? window.location.origin
      : "https://otakincpns.my.id";
  const url = `${origin}/?duel=${code}`;
  const text = [
    `⚔️ *TANTANGAN DUEL CPNS — OtakinCPNS*`,
    ``,
    `Halo! Aku (${payload.name || "Pejuang CPNS"}) menantang kamu mengerjakan paket *${payload.paket || "Latihan CPNS"}* (${payload.count || 15} soal).`,
    payload.pct > 0
      ? `Target skor yang harus kamu kalahkan: *${payload.score}/${payload.maks} (${payload.pct}%)*!`
      : `Ayo adu skor tertinggi di simulasi CAT CPNS!`,
    ``,
    `Klik link ini untuk terima tantangan:`,
    url,
  ].join("\n");

  return {
    code,
    url,
    waUrl: `https://wa.me/?text=${encodeURIComponent(text)}`,
  };
}
