/**
 * autoDrawImport.js — Bokamoso LottoVision v1.1.0-beta
 * ─────────────────────────────────────────────────────────────
 * Parses lottery draw data from multiple input formats:
 *   1. CSV text  (paste or file upload)
 *   2. Plain space/comma-separated numbers
 *   3. Structured JSON array
 *   4. Pre-seeded database draws (SA / UK 49s)
 *
 * Returns a normalised array of number arrays ready for the
 * dashboard analysis engine.
 */

import { getSADraws }    from "../data/saLotteryData";
import { getUK49sDraws } from "../data/uk49sData";

// ── Result shape ──────────────────────────────────────────────
// { draws: number[][], errors: string[], source: string, count: number }

/**
 * Parse any pasted or uploaded text into draws.
 * Supports:
 *   - One draw per line (numbers separated by commas or spaces)
 *   - Optional leading date field (YYYY-MM-DD or DD/MM/YYYY)
 *   - Optional trailing bonus ball (auto-stripped if > max)
 *   - CSV header row (auto-skipped if non-numeric)
 */
export function parseDrawText(text, { max = 49, pick = 6, stripBonus = true } = {}) {
  const draws  = [];
  const errors = [];

  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  lines.forEach((line, lineIdx) => {
    // Skip header rows
    if (/^[a-zA-Z\s,;"']+$/.test(line)) return;

    const parts = line.split(/[,;\s\t]+/).map((p) => p.trim()).filter(Boolean);

    // Strip leading date field (YYYY-MM-DD or DD/MM/YYYY or DD-MM-YYYY)
    const dateRe = /^\d{4}[-/]\d{2}[-/]\d{2}$|^\d{2}[-/]\d{2}[-/]\d{4}$/;
    const numParts = dateRe.test(parts[0]) ? parts.slice(1) : parts;

    const nums = numParts
      .map(Number)
      .filter((n) => !isNaN(n) && n >= 1 && n <= (max + (stripBonus ? 10 : 0)));

    // Strip bonus ball — a value that exceeds max or equals the last element uniquely
    const mainNums = stripBonus
      ? nums.filter((n) => n <= max)
      : nums;

    const unique = [...new Set(mainNums)];

    if (unique.length < 2) {
      errors.push(`Line ${lineIdx + 1}: could not find valid numbers — skipped.`);
      return;
    }
    if (unique.length < pick) {
      errors.push(`Line ${lineIdx + 1}: only ${unique.length} numbers (expected ${pick}) — imported anyway.`);
    }

    draws.push(unique.sort((a, b) => a - b));
  });

  return { draws, errors, source: "text", count: draws.length };
}

/**
 * Load pre-seeded database draws for a lottery id.
 * Falls back to empty if lottery is not in the database.
 */
export function loadDatabaseDraws(lotteryId) {
  const SA_IDS = [
    "sa-lotto", "sa-lotto-plus1", "sa-lotto-plus2",
    "sa-powerball", "sa-powerball-plus", "sa-daily-lotto",
  ];
  const UK49S_IDS = ["uk-49s-lunch", "uk-49s-tea"];

  if (SA_IDS.includes(lotteryId)) {
    const draws = getSADraws(lotteryId);
    return { draws, errors: [], source: "SA Database", count: draws.length };
  }

  if (lotteryId === "uk-49s-lunch") {
    const draws = getUK49sDraws("lunch");
    return { draws, errors: [], source: "UK 49s Lunchtime Database", count: draws.length };
  }
  if (lotteryId === "uk-49s-tea") {
    const draws = getUK49sDraws("tea");
    return { draws, errors: [], source: "UK 49s Teatime Database", count: draws.length };
  }

  return { draws: [], errors: [`No database available for "${lotteryId}".`], source: "none", count: 0 };
}

/**
 * Parse a JSON string of draws.
 * Accepts:
 *   [[1,2,3,4,5,6], ...]
 *   [{ numbers: [1,2,3,4,5,6], date: "..." }, ...]
 */
export function parseDrawJSON(text) {
  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error("Root must be an array.");
    const draws = parsed.map((item) => {
      if (Array.isArray(item)) return item.map(Number).sort((a, b) => a - b);
      if (item && Array.isArray(item.numbers)) return item.numbers.map(Number).sort((a, b) => a - b);
      throw new Error("Unrecognised item shape.");
    });
    return { draws, errors: [], source: "JSON", count: draws.length };
  } catch (e) {
    return { draws: [], errors: [e.message], source: "JSON", count: 0 };
  }
}

/**
 * Read a File object and auto-detect format (CSV or JSON).
 * Returns a Promise resolving to the same shape as parseDrawText.
 */
export function importFromFile(file, options = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      if (file.name.endsWith(".json")) {
        resolve(parseDrawJSON(text));
      } else {
        resolve(parseDrawText(text, options));
      }
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsText(file);
  });
}

/**
 * Merge two draw lists, removing exact duplicates.
 * Draws are compared as sorted number arrays.
 */
export function mergeDraws(existing, incoming) {
  const keys = new Set(existing.map((d) => d.join(",")));
  const newUnique = incoming.filter((d) => !keys.has(d.join(",")));
  return [...existing, ...newUnique];
}
