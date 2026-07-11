/**
 * intelligenceEngine.js — Bokamoso LottoVision v1.2.0
 * Intelligence Edition
 * ─────────────────────────────────────────────────────────────
 * Fully local statistical intelligence engine.
 * No internet connection. No external API. No Claude.
 *
 * Generates a structured IntelligenceReport from raw draw data.
 */

// ── Internal helpers ──────────────────────────────────────────

function pct(count, total) {
  if (!total) return "0.0";
  return ((count / total) * 100).toFixed(1);
}

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function mean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stdDev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(mean(arr.map((x) => (x - m) ** 2)));
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

// ── Confidence Index ──────────────────────────────────────────
// Based on data quantity, distribution evenness, and recency spread.

function computeConfidence({ draws, frequency, max, pick }) {
  const total = draws.length;
  if (total < 5) return { score: 12, label: "Very Low", color: "#f87171", desc: "Insufficient draws. Add more data for meaningful analysis." };

  // Factor 1: draw volume (0–40 pts)
  const volScore = clamp(Math.round((Math.min(total, 200) / 200) * 40), 0, 40);

  // Factor 2: distribution evenness — how close each number is to the expected frequency (0–35 pts)
  const expected = (total * pick) / max;
  const freqVals = Object.values(frequency);
  const sd = stdDev(freqVals);
  const evenScore = clamp(Math.round(35 - (sd / Math.max(expected, 1)) * 20), 0, 35);

  // Factor 3: recency spread — are recent draws evenly distributed? (0–25 pts)
  const recentWindow = draws.slice(-Math.min(15, total));
  const recentNums = recentWindow.flat();
  const recentSet = new Set(recentNums);
  const coverageRatio = recentSet.size / max;
  const recencyScore = clamp(Math.round(coverageRatio * 25), 0, 25);

  const score = volScore + evenScore + recencyScore;
  let label, color, desc;

  if (score >= 80)      { label = "High";        color = "#4ade80"; desc = `Strong dataset. ${total} draws provide a reliable analytical foundation.`; }
  else if (score >= 60) { label = "Moderate";    color = "#e8b84b"; desc = `Decent dataset. ${total} draws yield useful patterns with some statistical noise.`; }
  else if (score >= 35) { label = "Low";         color = "#fb923c"; desc = `Limited dataset. ${total} draws are below the recommended minimum of 50.`; }
  else                  { label = "Very Low";    color = "#f87171"; desc = `Sparse data. Patterns observed in ${total} draws may not be statistically significant.`; }

  return { score, label, color, desc, breakdown: { volume: volScore, evenness: evenScore, recency: recencyScore } };
}

// ── Executive Summary ─────────────────────────────────────────

function buildExecutiveSummary({ lottery, draws, frequency, freqSorted, drawStats, pick, max, confidence }) {
  const total     = draws.length;
  const topNum    = freqSorted[0]  ?? { number: "—", count: 0 };
  const botNum    = [...freqSorted].reverse()[0] ?? { number: "—", count: 0 };
  const avgFreq   = ((total * pick) / max).toFixed(1);
  const spread    = topNum.count - botNum.count;
  const spreadPct = total > 0 ? ((spread / total) * 100).toFixed(1) : "0";

  const summaryLines = [
    `This report analyses ${total} historical ${lottery.name} draws covering numbers 1–${max} (pick ${pick}).`,
    `Across ${total} draws, each number is expected to appear approximately ${avgFreq} times.`,
    `The most drawn number is #${topNum.number} with ${topNum.count} appearances (${pct(topNum.count, total)}% of draws),`,
    `while #${botNum.number} is the least drawn with ${botNum.count} appearances (${pct(botNum.count, total)}% of draws).`,
    spread > 0
      ? `The frequency spread of ${spread} between the most and least drawn numbers (${spreadPct}% of total draws) indicates ${spread > total * 0.2 ? "notable" : "moderate"} distributional variance.`
      : "Number frequencies are very evenly distributed.",
  ];

  if (drawStats) {
    summaryLines.push(
      `Draw sums range from ${drawStats.minS} to ${drawStats.maxS} with an average of ${drawStats.avg}, ` +
      `and ${drawStats.withConsec} draws (${pct(drawStats.withConsec, total)}%) contained consecutive number pairs.`
    );
  }

  summaryLines.push(`Intelligence Confidence: ${confidence.label} (${confidence.score}/100).`);

  return summaryLines.join(" ");
}

// ── Frequency Analysis Section ────────────────────────────────

function buildFrequencyAnalysis({ freqSorted, draws, pick, max }) {
  const total   = draws.length;
  const expected = (total * pick) / max;
  const top5    = freqSorted.slice(0, 5);
  const bot5    = [...freqSorted].reverse().slice(0, 5);
  const above   = freqSorted.filter((x) => x.count > expected).length;
  const below   = freqSorted.filter((x) => x.count < expected).length;
  const atExpect= freqSorted.filter((x) => Math.abs(x.count - expected) <= 1).length;

  return {
    expectedFrequency: +expected.toFixed(1),
    aboveExpected: above,
    belowExpected: below,
    atExpected:    atExpect,
    topFive:       top5.map((x) => ({ number: x.number, count: x.count, pct: +pct(x.count, total) })),
    bottomFive:    bot5.map((x) => ({ number: x.number, count: x.count, pct: +pct(x.count, total) })),
    insight:
      above > below
        ? `The upper number range is slightly over-represented, with ${above} numbers appearing more often than the statistical average of ${expected.toFixed(1)}.`
        : above < below
        ? `The lower number range shows higher activity, with ${below} numbers appearing less frequently than expected.`
        : `Number frequencies are broadly balanced around the expected average of ${expected.toFixed(1)}.`,
  };
}

// ── Hot Number Analysis ───────────────────────────────────────

function buildHotAnalysis({ hotNumbers, draws, recentWindow }) {
  if (!hotNumbers.length) {
    return { numbers: [], insight: "Insufficient recent data to identify hot numbers.", window: recentWindow };
  }
  const top3 = hotNumbers.slice(0, 3);
  return {
    numbers:      hotNumbers.slice(0, 8).map((h) => ({ number: h.number, recentCount: h.count })),
    window:       recentWindow,
    dominantNums: top3.map((h) => h.number),
    insight:
      `Numbers ${top3.map((h) => `#${h.number}`).join(", ")} are the hottest in the last ${recentWindow} draws, ` +
      `appearing ${top3.map((h) => h.count).join(", ")} times respectively. ` +
      `Hot numbers can reflect short-term clustering — a common pattern in random sequences.`,
  };
}

// ── Cold Number Analysis ──────────────────────────────────────

function buildColdAnalysis({ coldNumbers, draws, recentWindow, streaks }) {
  if (!coldNumbers.length) {
    return { numbers: [], insight: `All numbers appeared in the last ${recentWindow} draws.`, window: recentWindow };
  }
  const neverDrawn = coldNumbers.filter((c) => (streaks[c.number] ?? Infinity) === Infinity);
  const top3 = coldNumbers.slice(0, 3);

  return {
    numbers:      coldNumbers.slice(0, 8).map((c) => ({ number: c.number, lastSeen: streaks[c.number] === Infinity ? "Never" : `${streaks[c.number]} draws ago`, total: c.total })),
    window:       recentWindow,
    neverDrawnCount: neverDrawn.length,
    insight:
      neverDrawn.length > 0
        ? `${neverDrawn.length} number${neverDrawn.length > 1 ? "s have" : " has"} never been drawn in the loaded dataset. ` +
          `Numbers ${top3.map((c) => `#${c.number}`).join(", ")} are absent from the last ${recentWindow} draws. ` +
          `Absence does not increase future probability — each draw remains statistically independent.`
        : `Numbers ${top3.map((c) => `#${c.number}`).join(", ")} have been absent the longest, ` +
          `with #${top3[0].number} last appearing ${streaks[top3[0].number]} draws ago.`,
  };
}

// ── Gap Analysis Section ──────────────────────────────────────

function buildGapAnalysis({ gapAnalysis, max }) {
  const entries = Object.entries(gapAnalysis)
    .map(([n, g]) => ({ number: +n, ...g }))
    .filter((g) => g.count > 0);

  if (!entries.length) return { overdueNumbers: [], insight: "No gap data available yet." };

  const overdue  = entries.filter((g) => g.avgGap && g.currentGap > g.avgGap * 1.8).sort((a, b) => (b.currentGap / (b.avgGap || 1)) - (a.currentGap / (a.avgGap || 1)));
  const recent   = entries.filter((g) => g.avgGap && g.currentGap < g.avgGap * 0.5).sort((a, b) => a.currentGap - b.currentGap);
  const maxRatio = overdue[0] ? (overdue[0].currentGap / (overdue[0].avgGap || 1)).toFixed(1) : 0;

  return {
    overdueNumbers: overdue.slice(0, 5).map((g) => ({
      number: g.number,
      currentGap: g.currentGap,
      avgGap:     +g.avgGap.toFixed(1),
      ratio:      +(g.currentGap / g.avgGap).toFixed(1),
    })),
    recentNumbers: recent.slice(0, 5).map((g) => ({ number: g.number, currentGap: g.currentGap })),
    insight:
      overdue.length > 0
        ? `#${overdue[0].number} is the most overdue number, with a current gap of ${overdue[0].currentGap} draws versus an average of ${overdue[0].avgGap?.toFixed(1)} (${maxRatio}× overdue). ` +
          `${overdue.length} number${overdue.length > 1 ? "s are" : " is"} currently beyond 1.8× their average gap. ` +
          `Note: past gaps do not predict future appearances in random lottery systems.`
        : "No significantly overdue numbers identified. Gaps are within normal variance.",
  };
}

// ── Pair Analysis Section ─────────────────────────────────────

function buildPairAnalysis({ topPairs, draws }) {
  const total = draws.length;
  if (!topPairs.length) return { topPairs: [], insight: "Insufficient draws for pair analysis." };

  const expectedPairFreq = total / (49 * 48 / 2); // rough expected if perfectly uniform
  const top3 = topPairs.slice(0, 3);

  return {
    topPairs: topPairs.slice(0, 8).map((p) => ({ a: p.a, b: p.b, count: p.count, pct: +pct(p.count, total) })),
    insight:
      `The most co-occurring pair is (#${top3[0]?.a}, #${top3[0]?.b}) appearing together in ${top3[0]?.count} draws ` +
      `(${pct(top3[0]?.count, total)}% of draws). ` +
      (top3.length > 1 ? `(#${top3[1]?.a}, #${top3[1]?.b}) and (#${top3[2]?.a}, #${top3[2]?.b}) follow at ${top3[1]?.count} and ${top3[2]?.count} appearances. ` : "") +
      `Pair clustering is a natural feature of random sequences and does not indicate a systematic bias.`,
  };
}

// ── Distribution Analysis ─────────────────────────────────────

function buildDistributionAnalysis({ draws, drawStats, pick, max }) {
  if (!drawStats) return { insight: "Load more draws to enable distribution analysis." };

  const sums    = draws.map((d) => d.reduce((a, b) => a + b, 0));
  const ideal   = Math.round((pick * (max + 1)) / 2); // ideal balanced sum
  const nearIdeal = sums.filter((s) => Math.abs(s - ideal) <= ideal * 0.1).length;

  const oddDist = {};
  for (let i = 0; i <= pick; i++) oddDist[i] = 0;
  draws.forEach((d) => { oddDist[d.filter((n) => n % 2 !== 0).length]++; });
  const mostCommonOdd = Object.entries(oddDist).sort((a, b) => +b[1] - +a[1])[0];

  return {
    sumStats: { avg: drawStats.avg, min: drawStats.minS, max: drawStats.maxS, ideal },
    nearIdealCount:  nearIdeal,
    nearIdealPct:    +pct(nearIdeal, draws.length),
    oddEvenDist:     oddDist,
    mostCommonSplit: mostCommonOdd ? `${mostCommonOdd[0]} odd / ${pick - +mostCommonOdd[0]} even` : "—",
    insight:
      `Draw sums centre around ${drawStats.avg} (ideal balanced sum: ${ideal}). ` +
      `${nearIdeal} draws (${pct(nearIdeal, draws.length)}%) fall within 10% of the ideal sum. ` +
      `The most frequent odd/even split is ${mostCommonOdd ? `${mostCommonOdd[0]} odd / ${pick - +mostCommonOdd[0]} even` : "unknown"}, ` +
      `occurring in ${mostCommonOdd ? mostCommonOdd[1] : 0} draws.`,
  };
}

// ── Strategy Recommendation ───────────────────────────────────

function buildStrategyRecommendation({ confidence, hotNumbers, coldNumbers, freqSorted, gapAnalysis, pick }) {
  const hasEnoughData = confidence.score >= 35;

  if (!hasEnoughData) {
    return {
      recommended: "balanced",
      label:       "Balanced Mix",
      reason:      "With limited data, a balanced approach between frequency and recency provides the most robust starting point.",
      alternatives: [],
    };
  }

  // Measure how "hot" vs "cold" vs "even" the dataset is
  const hotAvg  = hotNumbers.length > 0 ? mean(hotNumbers.slice(0, 5).map((h) => h.count)) : 0;
  const allAvg  = mean(freqSorted.map((x) => x.count));
  const hotSkew = hotAvg > allAvg * 1.5;

  const overdueCount = Object.values(gapAnalysis).filter((g) => g.avgGap && g.currentGap > g.avgGap * 1.8).length;
  const overdueDominant = overdueCount >= pick;

  let recommended, label, reason;

  if (hotSkew && !overdueDominant) {
    recommended = "most-frequent";
    label       = "Most Frequent";
    reason      = `Hot numbers are showing unusually strong recent activity (avg ${hotAvg.toFixed(1)} vs overall avg ${allAvg.toFixed(1)}). A frequency-weighted approach leverages this current momentum.`;
  } else if (overdueDominant) {
    recommended = "balanced";
    label       = "Balanced Mix";
    reason      = `${overdueCount} numbers are significantly overdue while others are running hot. A balanced strategy captures both dynamics.`;
  } else {
    recommended = "score-based";
    label       = "Score-Based";
    reason      = `The dataset shows stable distributions. The Score Engine's composite signal (frequency + recency + gap + pairs) provides the most systematic approach.`;
  }

  return {
    recommended,
    label,
    reason,
    alternatives: [
      { id: "balanced",       label: "Balanced Mix",      note: "Combines hot + cold for natural spread." },
      { id: "score-based",    label: "Score-Based",       note: "Uses 4-signal composite probability score." },
      { id: "most-frequent",  label: "Most Frequent",     note: "Pure historical frequency weighting." },
      { id: "least-frequent", label: "Overdue Numbers",   note: "Focuses on long-absent numbers." },
    ].filter((a) => a.id !== recommended),
  };
}

// ── Responsible Gaming Notice ─────────────────────────────────

const RESPONSIBLE_NOTICE = {
  headline: "Statistical Analysis — Not Prediction",
  body:
    "This Intelligence Report is generated from historical data using purely statistical methods. " +
    "Lottery draws are independent random events. No pattern, frequency analysis, gap metric, or " +
    "confidence score in this report can predict future outcomes or improve your probability of winning. " +
    "The probability of winning remains fixed by the lottery's mathematical structure, regardless of " +
    "historical patterns. Please play within your means and treat this tool as entertainment.",
  helpLine: "South Africa: 0800 006 008 (National Responsible Gambling Programme)",
};

// ── Main Export ───────────────────────────────────────────────

/**
 * generateIntelligenceReport(data) → IntelligenceReport
 *
 * @param {object} data - all analysis data from the dashboard
 * @returns {object}    - structured report (no rendering logic)
 */
export function generateIntelligenceReport({
  lottery,
  draws,
  frequency,
  freqSorted,
  hotNumbers,
  coldNumbers,
  topPairs,
  gapAnalysis,
  drawStats,
  scoresSorted,
  streaks,
  recentWindow = 10,
}) {
  const total  = draws.length;
  const pick   = lottery.pick;
  const max    = lottery.max;

  const confidence   = computeConfidence({ draws, frequency, max, pick });
  const freqAnalysis = buildFrequencyAnalysis({ freqSorted, draws, pick, max });
  const hotAnalysis  = buildHotAnalysis({ hotNumbers, draws, recentWindow });
  const coldAnalysis = buildColdAnalysis({ coldNumbers, draws, recentWindow, streaks });
  const gapSection   = buildGapAnalysis({ gapAnalysis, max });
  const pairSection  = buildPairAnalysis({ topPairs, draws });
  const distSection  = buildDistributionAnalysis({ draws, drawStats, pick, max });
  const strategy     = buildStrategyRecommendation({ confidence, hotNumbers, coldNumbers, freqSorted, gapAnalysis, pick });
  const summary      = buildExecutiveSummary({ lottery, draws, frequency, freqSorted, drawStats, pick, max, confidence });

  const topScored    = scoresSorted.slice(0, pick);

  return {
    meta: {
      lotteryName:   `${lottery.flag} ${lottery.name}`,
      lotteryFull:   lottery.fullName,
      totalDraws:    total,
      format:        `Pick ${pick} from 1–${max}`,
      generatedAt:   new Date().toLocaleString("en-GB"),
      version:       "1.2.0",
      edition:       "Intelligence Edition",
    },
    confidence,
    executiveSummary:    summary,
    frequencyAnalysis:   freqAnalysis,
    hotAnalysis,
    coldAnalysis,
    gapAnalysis:         gapSection,
    pairAnalysis:        pairSection,
    distributionAnalysis: distSection,
    strategyRecommendation: strategy,
    topScoredNumbers:    topScored,
    responsibleNotice:   RESPONSIBLE_NOTICE,
  };
}
