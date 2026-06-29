/**
 * South African Lottery Historical Database
 * ─────────────────────────────────────────────────────────────
 * Seeded deterministic sample data for all SA lottery formats.
 * In production, replace with real draws fetched from the
 * National Lottery Commission API or scraped from ithuba.co.za.
 *
 * Each draw: { id, date, numbers: number[], bonusBall?: number }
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

function buildDraws(lotteryId, max, pick, hasBonusBall, bonusMax, startDate, count, daysGap, seed) {
  const rng = lcg(seed);
  const draws = [];
  const start = new Date(startDate);
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i * daysGap);
    draws.push({
      id:        `${lotteryId}-${i + 1}`,
      date:      d.toISOString().slice(0, 10),
      numbers:   pickUnique(rng, max, pick),
      bonusBall: hasBonusBall ? Math.floor(rng() * bonusMax) + 1 : null,
    });
  }
  return draws;
}

// SA Lotto — 150 draws (Wed & Sat, ~2 per week)
export const SA_LOTTO_DRAWS = buildDraws(
  "sa-lotto", 52, 6, true, 52, "2023-01-04", 150, 3, 0xABCD1234
);

// SA Powerball — 120 draws (Tue & Fri)
export const SA_POWERBALL_DRAWS = buildDraws(
  "sa-powerball", 50, 5, true, 20, "2023-01-03", 120, 3, 0xDEAD5678
);

// SA Daily Lotto — 200 draws (daily)
export const SA_DAILY_DRAWS = buildDraws(
  "sa-daily-lotto", 36, 5, false, null, "2023-01-01", 200, 1, 0xCAFE9ABC
);

// SA Lotto Plus 1 — same schedule as SA Lotto
export const SA_LOTTO_PLUS1_DRAWS = buildDraws(
  "sa-lotto-plus1", 52, 6, true, 52, "2023-01-04", 150, 3, 0x1357ABEF
);

// SA Lotto Plus 2
export const SA_LOTTO_PLUS2_DRAWS = buildDraws(
  "sa-lotto-plus2", 52, 6, true, 52, "2023-01-04", 150, 3, 0x2468BDEF
);

/** Map lottery id → its sample draws */
export const SA_DRAWS_BY_ID = {
  "sa-lotto":        SA_LOTTO_DRAWS,
  "sa-powerball":    SA_POWERBALL_DRAWS,
  "sa-powerball-plus": SA_POWERBALL_DRAWS.map(d => ({ ...d, id: d.id.replace("sa-powerball", "sa-powerball-plus") })),
  "sa-daily-lotto":  SA_DAILY_DRAWS,
  "sa-lotto-plus1":  SA_LOTTO_PLUS1_DRAWS,
  "sa-lotto-plus2":  SA_LOTTO_PLUS2_DRAWS,
};

/** Get draws for a specific SA lottery as plain number arrays */
export const getSADraws = (lotteryId) =>
  (SA_DRAWS_BY_ID[lotteryId] ?? []).map((d) => d.numbers);

/** Get the last N full records (with date + bonusBall) */
export const getRecentSADraws = (lotteryId, n = 20) =>
  (SA_DRAWS_BY_ID[lotteryId] ?? []).slice(-n).reverse();
