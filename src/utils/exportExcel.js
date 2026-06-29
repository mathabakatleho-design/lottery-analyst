/**
 * exportExcel.js — Bokamoso LottoVision v1.1.0-beta
 * Multi-sheet .xlsx export using SheetJS, loaded from CDN.
 *
 * Sheets: Summary · Frequency · Hot & Cold · Top Pairs ·
 *         Score Engine · Suggestions · Draw History · Gap Analysis
 */

async function loadXLSX() {
  if (window.XLSX) return window.XLSX;
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    s.onload  = () => resolve(window.XLSX);
    s.onerror = () => reject(new Error("SheetJS failed to load from CDN."));
    document.head.appendChild(s);
  });
}

function sheet(XLSX, headers, rows, colWidths = []) {
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  if (colWidths.length) ws["!cols"] = colWidths.map((w) => ({ wch: w }));
  return ws;
}

const STRATEGY_MAP = {
  "most-frequent":  "Most Frequent",
  "least-frequent": "Least Frequent (Overdue)",
  "balanced":       "Balanced Mix",
  "score-based":    "Score-Based",
};

export async function exportAnalysisExcel({
  lottery, draws, frequency, freqSorted,
  hotNumbers, coldNumbers, topPairs,
  suggestions = [], strategy = "balanced",
  drawStats, scoresSorted = [],
  gapAnalysis = {},
}) {
  const XLSX = await loadXLSX();
  const wb   = XLSX.utils.book_new();
  const now  = new Date().toLocaleString("en-GB");

  // ── 1. Summary ───────────────────────────────────────────
  const topNum = freqSorted[0]  ?? { number: "—", count: 0 };
  const botNum = [...freqSorted].reverse()[0] ?? { number: "—", count: 0 };
  const wsSummary = XLSX.utils.aoa_to_sheet([
    ["Bokamoso LottoVision — Analysis Report", ""],
    [""],
    ["Report Generated",   now],
    ["Lottery",            `${lottery.flag} ${lottery.fullName}`],
    ["Format",             `Pick ${lottery.pick} from 1–${lottery.max}`],
    ["Draw Days",          lottery.drawDays.join(", ")],
    ["Total Draws",        draws.length],
    ["Most Drawn",         `#${topNum.number} (${topNum.count} times)`],
    ["Least Drawn",        `#${botNum.number} (${botNum.count} times)`],
    ["Avg Draw Sum",       drawStats?.avg ?? "—"],
    ["Min Draw Sum",       drawStats?.minS ?? "—"],
    ["Max Draw Sum",       drawStats?.maxS ?? "—"],
    ["Draws with Consecutive", drawStats ? `${drawStats.withConsec} of ${draws.length}` : "—"],
    [""],
    ["DISCLAIMER", "For educational and entertainment purposes only. Lottery draws are random."],
  ]);
  wsSummary["!cols"] = [{ wch: 28 }, { wch: 50 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

  // ── 2. Frequency ─────────────────────────────────────────
  const wsFreq = sheet(
    XLSX,
    ["Number", "Times Drawn", "Frequency %", "Current Gap", "Avg Gap", "Max Gap"],
    freqSorted.map(({ number, count }) => [
      number,
      count,
      draws.length ? +((count / draws.length) * 100).toFixed(1) : 0,
      gapAnalysis[number]?.currentGap ?? "—",
      gapAnalysis[number]?.avgGap     ?? "—",
      gapAnalysis[number]?.maxGap     ?? "—",
    ]),
    [10, 14, 14, 13, 10, 10]
  );
  XLSX.utils.book_append_sheet(wb, wsFreq, "Frequency");

  // ── 3. Hot & Cold ────────────────────────────────────────
  const wsHC = sheet(
    XLSX,
    ["Number", "Status", "Recent Count", "Total Count", "Streak (draws since last)"],
    [
      ...hotNumbers.map((h) => [h.number, "Hot",  h.count,    frequency[h.number] ?? 0, 0]),
      ...coldNumbers.map((c) => [c.number, "Cold", 0,          c.total,                  c.streak === Infinity ? "Never drawn" : c.streak]),
    ],
    [10, 10, 14, 13, 24]
  );
  XLSX.utils.book_append_sheet(wb, wsHC, "Hot & Cold");

  // ── 4. Top Pairs ─────────────────────────────────────────
  const wsPairs = sheet(
    XLSX,
    ["Rank", "Number A", "Number B", "Times Together"],
    topPairs.map((p, i) => [i + 1, p.a, p.b, p.count]),
    [8, 12, 12, 16]
  );
  XLSX.utils.book_append_sheet(wb, wsPairs, "Top Pairs");

  // ── 5. Score Engine ──────────────────────────────────────
  const wsScores = sheet(
    XLSX,
    ["Rank", "Number", "Total Score", "Freq Score", "Recency Score", "Due Score", "Pair Score"],
    scoresSorted.map((s, i) => [i + 1, s.n, s.total, s.freq, s.recency, s.due, s.pair]),
    [8, 10, 13, 13, 15, 12, 12]
  );
  XLSX.utils.book_append_sheet(wb, wsScores, "Score Engine");

  // ── 6. Suggestions ───────────────────────────────────────
  const wsSugg = XLSX.utils.aoa_to_sheet([
    ["Strategy",  STRATEGY_MAP[strategy] ?? strategy],
    ["Generated", now],
    [""],
    ["Pick #", "Number", "Times Drawn", "Frequency %", "Score"],
    ...suggestions.map((n, i) => [
      i + 1, n,
      frequency[n] ?? 0,
      draws.length ? +((( frequency[n] ?? 0) / draws.length) * 100).toFixed(1) : 0,
      scoresSorted.find((s) => s.n === n)?.total ?? "—",
    ]),
  ]);
  wsSugg["!cols"] = [{ wch: 10 }, { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, wsSugg, "Suggestions");

  // ── 7. Draw History ──────────────────────────────────────
  const pickH = lottery.pick;
  const wsHist = sheet(
    XLSX,
    ["Draw #", ...Array.from({ length: pickH }, (_, i) => `Ball ${i + 1}`), "Sum"],
    [...draws].reverse().map((draw, i) => [
      draws.length - i,
      ...draw,
      draw.reduce((a, b) => a + b, 0),
    ]),
    [9, ...Array.from({ length: pickH }, () => 9), 8]
  );
  XLSX.utils.book_append_sheet(wb, wsHist, "Draw History");

  // ── 8. Gap Analysis ──────────────────────────────────────
  const wsGap = sheet(
    XLSX,
    ["Number", "Total Appearances", "Avg Gap (draws)", "Max Gap (draws)", "Current Gap", "Status"],
    Object.entries(gapAnalysis).map(([n, g]) => {
      const ratio = g.avgGap ? (g.currentGap / g.avgGap) : 0;
      const status = g.count === 0 ? "Never drawn" : ratio >= 2 ? "Overdue" : ratio >= 1 ? "Neutral" : "Recent";
      return [+n, g.count, g.avgGap ?? "—", g.maxGap ?? "—", g.currentGap, status];
    }),
    [10, 20, 18, 18, 14, 12]
  );
  XLSX.utils.book_append_sheet(wb, wsGap, "Gap Analysis");

  XLSX.writeFile(wb, `lottovision-${lottery.id}-analysis.xlsx`);
}
