/**
 * UK 49s Historical Database — Bokamoso LottoVision v1.1.0-beta
 * ─────────────────────────────────────────────────────────────
 * Deterministic sample data for UK 49s Lunchtime and Teatime.
 * Draws run 7 days a week; each draw picks 6 numbers from 1–49
 * plus 1 booster ball.
 *
 * Structure: { id, date, drawType: "lunch"|"tea", numbers: number[], booster: number }
 *
 * Production note: Replace with data fetched from an API such as
 * uk49s.co.za or uk-lotto.co.uk. CSV import (autoDrawImport.js)
 * also accepts historical data pasted from those sites.
 */

function lcg(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pickUnique(rng, max, count) {
  const nums = [];
  while (nums.length < count) {
    const n = Math.floor(rng() * max) + 1;
    if (!nums.includes(n)) nums.push(n);
  }
  return nums.sort((a, b) => a - b);
}

function buildUK49s(drawType, count, seed) {
  const rng = lcg(seed);
  const start = new Date("2024-01-01");
  const records = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const numbers = pickUnique(rng, 49, 6);
    let booster;
    do { booster = Math.floor(rng() * 49) + 1; }
    while (numbers.includes(booster));
    records.push({
      id:       `${drawType}-${d.toISOString().slice(0, 10)}`,
      date:     d.toISOString().slice(0, 10),
      drawType,
      numbers,
      booster,
    });
  }
  return records;
}

export const UK49S_LUNCH_DRAWS = buildUK49s("lunch", 200, 0xFEED1234);
export const UK49S_TEA_DRAWS   = buildUK49s("tea",   200, 0xBEEF5678);

/** All UK 49s records combined, newest first */
export const UK49S_ALL = [...UK49S_TEA_DRAWS, ...UK49S_LUNCH_DRAWS]
  .sort((a, b) => b.date.localeCompare(a.date));

/** Get draws as plain number arrays for a given draw type */
export const getUK49sDraws = (drawType = "lunch") => {
  const source = drawType === "lunch" ? UK49S_LUNCH_DRAWS : UK49S_TEA_DRAWS;
  return source.map((d) => d.numbers);
};

/** Get last N full records for the history display */
export const getRecentUK49s = (drawType = "lunch", n = 30) => {
  const source = drawType === "lunch" ? UK49S_LUNCH_DRAWS : UK49S_TEA_DRAWS;
  return [...source].reverse().slice(0, n);
};

/** Frequency map for a specific draw type */
export const getUK49sFrequency = (drawType = "lunch") => {
  const freq = {};
  for (let i = 1; i <= 49; i++) freq[i] = 0;
  const source = drawType === "lunch" ? UK49S_LUNCH_DRAWS : UK49S_TEA_DRAWS;
  source.forEach((r) => r.numbers.forEach((n) => { freq[n]++; }));
  return freq;
};

/** Draw map for quick lookup — id → record */
export const UK49S_BY_ID = Object.fromEntries(
  UK49S_ALL.map((r) => [r.id, r])
);
