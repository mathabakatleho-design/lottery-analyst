/**
 * exportPDF.js — Bokamoso LottoVision v1.1.0-beta
 * Generates a full analysis report PDF in the browser using jsPDF.
 * jsPDF is loaded dynamically from CDN — no npm install required.
 */

const DARK   = [15, 18, 38];
const GOLD   = [232, 184, 75];
const WHITE  = [240, 244, 255];
const MUTED  = [107, 118, 148];
const RED    = [230, 57, 70];
const BLUE   = [29, 127, 196];
const GREEN  = [45, 158, 81];
const ORANGE = [217, 123, 0];
const PURPLE = [142, 68, 173];
const TEAL   = [8, 145, 178];

function ballRGB(n) {
  if (n <= 9)  return RED;
  if (n <= 19) return BLUE;
  if (n <= 29) return GREEN;
  if (n <= 39) return ORANGE;
  if (n <= 49) return PURPLE;
  if (n <= 59) return TEAL;
  return [190, 24, 93];
}

function drawBall(doc, n, x, y, r = 6) {
  const [cr, cg, cb] = ballRGB(n);
  doc.setFillColor(cr, cg, cb);
  doc.circle(x, y, r, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(r * 1.5);
  doc.setFont("helvetica", "bold");
  doc.text(String(n), x, y + r * 0.4, { align: "center" });
}

function sectionBar(doc, title, y, pageW) {
  doc.setFillColor(...GOLD);
  doc.rect(14, y, pageW - 28, 7, "F");
  doc.setTextColor(...DARK);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(title.toUpperCase(), 17, y + 4.8);
  return y + 12;
}

function guardPage(doc, y, needed = 20) {
  const h = doc.internal.pageSize.height;
  if (y + needed > h - 16) { doc.addPage(); return 20; }
  return y;
}

async function loadJsPDF() {
  if (window.jspdf?.jsPDF) return window.jspdf.jsPDF;
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s.onload  = () => resolve(window.jspdf.jsPDF);
    s.onerror = () => reject(new Error("jsPDF failed to load from CDN."));
    document.head.appendChild(s);
  });
}

export async function exportAnalysisPDF({
  lottery, draws, frequency, freqSorted,
  hotNumbers, coldNumbers, topPairs,
  suggestions = [], strategy = "balanced",
  drawStats, scoresSorted = [],
}) {
  const JsPDF = await loadJsPDF();
  const doc   = new JsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pw    = doc.internal.pageSize.width;
  const now   = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });

  // ── Cover header ──────────────────────────────────────────
  doc.setFillColor(...DARK);
  doc.rect(0, 0, pw, 50, "F");

  doc.setFillColor(...GOLD);
  doc.rect(0, 0, 4, 50, "F");

  doc.setTextColor(...GOLD);
  doc.setFontSize(18); doc.setFont("helvetica", "bold");
  doc.text("Bokamoso LottoVision", 12, 16);

  doc.setTextColor(...WHITE);
  doc.setFontSize(12);
  doc.text(`${lottery.flag} ${lottery.fullName} — Analysis Report`, 12, 25);

  doc.setTextColor(...MUTED);
  doc.setFontSize(8); doc.setFont("helvetica", "normal");
  doc.text(`Generated: ${now}  |  Draws analysed: ${draws.length}  |  v1.1.0-beta`, 12, 33);
  doc.text("For educational and entertainment purposes only. Lottery draws are random events.", 12, 39);

  let y = 60;

  // ── Summary ───────────────────────────────────────────────
  y = sectionBar(doc, "Summary", y, pw);
  const topNum  = freqSorted[0]  ?? { number: "—", count: 0 };
  const botNum  = [...freqSorted].reverse()[0] ?? { number: "—", count: 0 };
  const metrics = [
    ["Total Draws", draws.length],
    ["Format", `Pick ${lottery.pick} from 1–${lottery.max}`],
    ["Draw Days", lottery.drawDays.length === 7 ? "Daily" : lottery.drawDays.join(", ")],
    ["Most Drawn", `#${topNum.number} (${topNum.count}×)`],
    ["Least Drawn", `#${botNum.number} (${botNum.count}×)`],
    ["Avg Sum", drawStats?.avg ?? "—"],
    ["Sum Range", drawStats ? `${drawStats.minS}–${drawStats.maxS}` : "—"],
    ["Has Bonus Ball", lottery.hasBonusBall ? `Yes (1–${lottery.bonusMax})` : "No"],
  ];
  const colW = (pw - 28) / 4;
  metrics.forEach(([lbl, val], i) => {
    y = guardPage(doc, y, 14);
    const cx = 14 + (i % 4) * colW;
    const cy = y + Math.floor(i / 4) * 14;
    doc.setTextColor(...MUTED); doc.setFontSize(7); doc.setFont("helvetica", "normal");
    doc.text(lbl.toUpperCase(), cx, cy);
    doc.setTextColor(...WHITE); doc.setFontSize(10); doc.setFont("helvetica", "bold");
    doc.text(String(val), cx, cy + 5.5);
  });
  y += Math.ceil(metrics.length / 4) * 14 + 6;

  // ── Suggested numbers ──────────────────────────────────────
  if (suggestions.length > 0) {
    y = guardPage(doc, y, 30);
    y = sectionBar(doc, `Suggested Numbers — ${strategy}`, y, pw);
    suggestions.forEach((n, i) => drawBall(doc, n, 20 + i * 17, y + 7, 7));
    y += 22;
  }

  // ── Top 20 frequency ──────────────────────────────────────
  y = guardPage(doc, y, 40);
  y = sectionBar(doc, "Top 20 Most Frequent Numbers", y, pw);
  freqSorted.slice(0, 20).forEach(({ number, count }, i) => {
    y = guardPage(doc, y, 11);
    const cx = 14 + (i % 5) * ((pw - 28) / 5);
    const cy = y + Math.floor(i / 5) * 11;
    drawBall(doc, number, cx + 5, cy + 3, 5);
    doc.setTextColor(...WHITE); doc.setFontSize(8); doc.setFont("helvetica", "bold");
    doc.text(`${count}×`, cx + 13, cy + 5);
    const pct = draws.length ? ((count / draws.length) * 100).toFixed(0) : 0;
    doc.setTextColor(...MUTED); doc.setFontSize(7); doc.setFont("helvetica", "normal");
    doc.text(`${pct}%`, cx + 22, cy + 5);
  });
  y += Math.ceil(20 / 5) * 11 + 6;

  // ── Hot numbers ────────────────────────────────────────────
  y = guardPage(doc, y, 24);
  y = sectionBar(doc, "Hot Numbers", y, pw);
  if (!hotNumbers.length) {
    doc.setTextColor(...MUTED); doc.setFontSize(9);
    doc.text("Not enough data.", 14, y); y += 8;
  } else {
    hotNumbers.slice(0, 12).forEach((h, i) => drawBall(doc, h.number, 20 + i * 15, y + 5, 6));
    y += 18;
  }

  // ── Cold numbers ───────────────────────────────────────────
  y = guardPage(doc, y, 24);
  y = sectionBar(doc, "Cold Numbers (Absent from Recent Draws)", y, pw);
  if (!coldNumbers.length) {
    doc.setTextColor(...MUTED); doc.setFontSize(9);
    doc.text("All numbers appeared recently.", 14, y); y += 8;
  } else {
    coldNumbers.slice(0, 12).forEach((c, i) => {
      doc.setFillColor(...BLUE);
      doc.circle(20 + i * 15, y + 5, 6, "F");
      doc.setTextColor(255, 255, 255); doc.setFontSize(7); doc.setFont("helvetica", "bold");
      doc.text(String(c.number), 20 + i * 15, y + 7, { align: "center" });
    });
    y += 18;
  }

  // ── Top pairs ──────────────────────────────────────────────
  if (topPairs.length) {
    y = guardPage(doc, y, 60);
    y = sectionBar(doc, "Top 10 Co-Occurring Pairs", y, pw);
    topPairs.slice(0, 10).forEach(({ a, b, count }, i) => {
      y = guardPage(doc, y, 10);
      drawBall(doc, a, 20, y + 4, 5);
      drawBall(doc, b, 32, y + 4, 5);
      doc.setTextColor(...WHITE); doc.setFontSize(8); doc.setFont("helvetica", "bold");
      doc.text(`${count}×`, 40, y + 6);
      const barW = ((count / topPairs[0].count) * (pw - 62));
      doc.setFillColor(...GOLD); doc.setGlobalAlpha(0.55);
      doc.rect(50, y + 1.5, barW, 5, "F");
      doc.setGlobalAlpha(1);
      y += 10;
    });
  }

  // ── Score Engine top 10 ────────────────────────────────────
  if (scoresSorted.length) {
    y = guardPage(doc, y, 60);
    y = sectionBar(doc, "Probability Score Engine — Top 10", y, pw);
    scoresSorted.slice(0, 10).forEach(({ n, total, freq: fq, recency, due, pair }, i) => {
      y = guardPage(doc, y, 10);
      drawBall(doc, n, 20, y + 4, 5);
      doc.setTextColor(...GOLD); doc.setFontSize(9); doc.setFont("helvetica", "bold");
      doc.text(String(total), 30, y + 5.5);
      doc.setTextColor(...MUTED); doc.setFontSize(7); doc.setFont("helvetica", "normal");
      doc.text(`freq ${fq}  recency ${recency}  due ${due}  pair ${pair}`, 38, y + 5.5);
      y += 10;
    });
  }

  // ── Last 15 draws ──────────────────────────────────────────
  y = guardPage(doc, y, 30);
  y = sectionBar(doc, `Last ${Math.min(15, draws.length)} Draws`, y, pw);
  [...draws].reverse().slice(0, 15).forEach((draw, i) => {
    y = guardPage(doc, y, 11);
    doc.setTextColor(...MUTED); doc.setFontSize(7); doc.setFont("helvetica", "normal");
    doc.text(`Draw ${draws.length - i}`, 14, y + 4.5);
    draw.forEach((n, j) => drawBall(doc, n, 34 + j * 13, y + 4, 5));
    y += 11;
  });

  // ── Disclaimer footer ─────────────────────────────────────
  y = guardPage(doc, y, 18);
  doc.setFillColor(22, 27, 48);
  doc.rect(14, y, pw - 28, 14, "F");
  doc.setTextColor(...MUTED); doc.setFontSize(7); doc.setFont("helvetica", "italic");
  doc.text("DISCLAIMER: Statistical observations only. Lottery draws are independent random events.", 16, y + 5, { maxWidth: pw - 32 });
  doc.text("No analysis in this report improves your odds of winning. Please play responsibly.", 16, y + 10, { maxWidth: pw - 32 });

  // ── Page footers ───────────────────────────────────────────
  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    doc.setFillColor(...DARK);
    doc.rect(0, doc.internal.pageSize.height - 9, pw, 9, "F");
    doc.setTextColor(...MUTED); doc.setFontSize(7); doc.setFont("helvetica", "normal");
    doc.text("Bokamoso LottoVision v1.1.0-beta", 14, doc.internal.pageSize.height - 3.5);
    doc.text(`Page ${p} of ${total}`, pw - 14, doc.internal.pageSize.height - 3.5, { align: "right" });
  }

  doc.save(`lottovision-${lottery.id}-report.pdf`);
}
