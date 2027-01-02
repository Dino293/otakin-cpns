/**
 * OtakinCPNS v3 — Fase 3
 * Generator Kartu Skor Estetik (PNG 1080x1350) via HTML5 Canvas API (0 library eksternal)
 */

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  const words = String(text || "").split(" ");
  let line = "";
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line}...`, x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export function downloadScoreCardPNG({
  userName = "Peserta CPNS",
  paketTitle = "Simulasi CAT CPNS",
  totalSkor = 0,
  totalMaks = 100,
  akurasi = 0,
  isSKDMode = false,
  rekap = {},
  lulusBKN = false,
  lulusSimulasi = false,
  speedrunScore = null,
  maxCombo = 0,
  duelResult = null,
}) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // 1. Background Gradient Modern
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#022c22");
  bg.addColorStop(0.5, "#0f172a");
  bg.addColorStop(1, "#064e3b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Dekorasi Lingkaran Cahaya
  ctx.save();
  const glow1 = ctx.createRadialGradient(180, 180, 20, 180, 180, 420);
  glow1.addColorStop(0, "rgba(16, 185, 129, 0.28)");
  glow1.addColorStop(1, "rgba(16, 185, 129, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(920, 1120, 20, 920, 1120, 450);
  glow2.addColorStop(0, "rgba(56, 189, 248, 0.22)");
  glow2.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // 2. Kartu Utama (Glassmorphism Dark)
  roundRectPath(ctx, 64, 64, W - 128, H - 128, 44);
  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(52, 211, 153, 0.35)";
  ctx.stroke();

  // 3. Header Brand Pill
  roundRectPath(ctx, 114, 114, 430, 56, 28);
  ctx.fillStyle = "rgba(16, 185, 129, 0.2)";
  ctx.fill();
  ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#6ee7b7";
  ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("OTAKINCPNS  ·  HASIL SIMULASI CAT", 140, 151);

  // Tanggal di kanan atas
  const dateStr = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(dateStr, W - 114, 151);
  ctx.textAlign = "left";

  // 4. Nama Peserta & Paket
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 26px system-ui, -apple-system, sans-serif";
  ctx.fillText("PESERTA SIMULASI", 114, 240);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 54px system-ui, -apple-system, sans-serif";
  ctx.fillText(String(userName).slice(0, 26), 114, 304);

  ctx.fillStyle = "#34d399";
  ctx.font = "700 30px system-ui, -apple-system, sans-serif";
  wrapText(ctx, paketTitle, 114, 360, W - 228, 40, 2);

  // 5. Box Skor Utama
  roundRectPath(ctx, 114, 445, W - 228, 250, 32);
  const scoreGrad = ctx.createLinearGradient(114, 445, W - 114, 695);
  scoreGrad.addColorStop(0, "rgba(16, 185, 129, 0.22)");
  scoreGrad.addColorStop(1, "rgba(14, 165, 233, 0.16)");
  ctx.fillStyle = scoreGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(110, 231, 183, 0.35)";
  ctx.stroke();

  // Kolom Kiri: Total Skor
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "700 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(speedrunScore !== null ? "SKOR SPEEDRUN" : "TOTAL SKOR", 160, 505);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 96px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    speedrunScore !== null ? String(speedrunScore) : `${totalSkor}`,
    160,
    608
  );

  ctx.fillStyle = "#94a3b8";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    speedrunScore !== null
      ? `Max Combo: ${maxCombo}x`
      : `dari maksimal ${totalMaks} poin`,
    160,
    658
  );

  // Kolom Kanan: Akurasi
  ctx.textAlign = "right";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "700 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("AKURASI", W - 160, 505);

  ctx.fillStyle = "#38bdf8";
  ctx.font = "900 92px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${akurasi}%`, W - 160, 608);

  const statusText = isSKDMode
    ? lulusBKN
      ? "MEMENUHI PASSING GRADE"
      : "BELUM MEMENUHI PG BKN"
    : lulusSimulasi
    ? "LULUS SIMULASI"
    : "TERUS BERLATIH";
  ctx.fillStyle = (isSKDMode ? lulusBKN : lulusSimulasi) ? "#6ee7b7" : "#fbbf24";
  ctx.font = "800 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(statusText, W - 160, 658);
  ctx.textAlign = "left";

  // 6. Rincian SKD (TWK / TIU / TKP) atau Rincian Kategori
  const yDetail = 740;
  if (isSKDMode) {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "700 24px system-ui, -apple-system, sans-serif";
    ctx.fillText("AMBANG BATAS RESMI BKN (PASSING GRADE)", 114, yDetail);

    const items = [
      { label: "TWK", skor: rekap.TWK?.skor || 0, min: 65 },
      { label: "TIU", skor: rekap.TIU?.skor || 0, min: 80 },
      { label: "TKP", skor: rekap.TKP?.skor || 0, min: 166 },
    ];
    const boxW = 264;
    items.forEach((it, i) => {
      const bx = 114 + i * (boxW + 30);
      const passed = it.skor >= it.min;
      roundRectPath(ctx, bx, yDetail + 24, boxW, 180, 24);
      ctx.fillStyle = passed ? "rgba(16, 185, 129, 0.16)" : "rgba(239, 68, 68, 0.15)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = passed ? "#10b981" : "#f87171";
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "800 28px system-ui, -apple-system, sans-serif";
      ctx.fillText(it.label, bx + 26, yDetail + 70);

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 58px system-ui, -apple-system, sans-serif";
      ctx.fillText(String(it.skor), bx + 26, yDetail + 136);

      ctx.fillStyle = passed ? "#6ee7b7" : "#fca5a5";
      ctx.font = "700 22px system-ui, -apple-system, sans-serif";
      ctx.fillText(
        passed ? `✓ Min ${it.min} (Lulus)` : `✕ Min ${it.min}`,
        bx + 26,
        yDetail + 178
      );
    });
  } else {
    const activeCats = Object.entries(rekap).filter(([, v]) => v.jumlah > 0).slice(0, 4);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "700 24px system-ui, -apple-system, sans-serif";
    ctx.fillText("RINCIAN PER KATEGORI", 114, yDetail);

    activeCats.forEach(([nama, v], i) => {
      const rowY = yDetail + 28 + i * 54;
      roundRectPath(ctx, 114, rowY, W - 228, 44, 14);
      ctx.fillStyle = "rgba(30, 41, 59, 0.8)";
      ctx.fill();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(`${nama} (${v.jumlah} soal)`, 138, rowY + 30);

      ctx.textAlign = "right";
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "800 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(`Skor ${v.skor} / ${v.maks}`, W - 138, rowY + 30);
      ctx.textAlign = "left";
    });
  }

  // 7. Banner Duel jika mode Tantang Teman
  if (duelResult) {
    roundRectPath(ctx, 114, 985, W - 228, 92, 22);
    ctx.fillStyle = "rgba(99, 102, 241, 0.22)";
    ctx.fill();
    ctx.strokeStyle = "#818cf8";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#e0e7ff";
    ctx.font = "800 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `⚔️ DUEL VS ${String(duelResult.challengerName).toUpperCase()}: ${duelResult.verdict}`,
      146,
      1042
    );
  }

  // 8. Stempel Resmi (Miring Estetik)
  const isPass = isSKDMode ? lulusBKN : lulusSimulasi;
  ctx.save();
  ctx.translate(W - 290, 1110);
  ctx.rotate(-0.14);
  roundRectPath(ctx, -195, -52, 390, 104, 18);
  ctx.fillStyle = isPass ? "rgba(16, 185, 129, 0.16)" : "rgba(245, 158, 11, 0.16)";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = isPass ? "#34d399" : "#fbbf24";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = isPass ? "#6ee7b7" : "#fde68a";
  ctx.font = "900 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(isPass ? "LULUS PASSING GRADE" : "PEJUANG NIP 2026", 0, -4);
  ctx.font = "700 20px system-ui, -apple-system, sans-serif";
  ctx.fillText(isSKDMode ? "SIMULASI SKD BKN" : "OTAKINCPNS VERIFIED", 0, 30);
  ctx.restore();

  // 9. Footer Watermark
  ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(114, 1190);
  ctx.lineTo(W - 114, 1190);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 32px system-ui, -apple-system, sans-serif";
  ctx.fillText("otakincpns.my.id", 114, 1244);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("Latihan CAT CPNS & SKD Gratis", W - 114, 1244);
  ctx.textAlign = "left";

  // 10. Unduh PNG
  const link = document.createElement("a");
  const slug = String(userName || "peserta")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 20);
  link.download = `otakincpns-skor-${slug}-${Date.now().toString().slice(-4)}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
