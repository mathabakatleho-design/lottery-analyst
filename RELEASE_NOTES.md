# Bokamoso LottoVision v1.2.0 — Intelligence Edition
## Release Notes

**Release date:** 2025
**Edition:** Intelligence Edition
**Origin:** Kingdom of Lesotho — Bokamoso Hub

---

### What's New

#### 🧠 Bokamoso Intelligence Engine
The headline feature of v1.2.0 is the **fully local Intelligence Engine** — a replacement for the Claude AI integration that requires no internet connection, no API key, and no external service.

The engine analyses your draw data across **8 statistical dimensions** and produces a structured **Intelligence Report** featuring:
- An **Executive Summary** in plain language
- **Frequency Analysis** with above/below average breakdowns
- **Hot & Cold Number** analysis with contextual insight
- **Gap Analysis** identifying overdue numbers
- **Pair Analysis** from the top co-occurring combinations
- **Distribution Analysis** covering sum stats and odd/even splits
- A **Strategy Recommendation** driven by the data profile
- A **Confidence Index** (0–100) with breakdown by volume, evenness, and recency
- An embedded **Responsible Gaming Notice** in every report

#### 🇱🇸 Basotho Identity
The About page has been redesigned to accurately reflect the project's roots:
- Bokamoso is correctly identified as a **Sesotho** word (not Setswana)
- New **Bokamoso Hub** branding section
- "🇱🇸 Proudly Developed in Lesotho" badge throughout the app

#### 🧹 Code Cleanup
- All Claude API calls removed
- Legacy `insightGenerator.js` stub replaced
- `LotteryDashboard-backup.jsx` removed
- `AiText` helper component removed
- 3 unused state variables removed from the dashboard

---

### No Breaking Changes
All existing features remain fully functional. The Intelligence tab replaces the AI Insights tab at the same position in the tab bar. localStorage keys are unchanged.

---

### Upgrade Instructions
1. Replace all files in `src/` with the contents of this release
2. Run `npm install` (no new dependencies required)
3. Run `npm run dev` to verify locally
4. Run `npm run build` and deploy

---

### Known Limitations
- The Intelligence Engine's strategy recommendation is heuristic-based — it reflects data patterns, not predictive models
- Confidence scores below 35 indicate insufficient data (fewer than ~15–20 draws)
- PDF and Excel export still require CDN access for jsPDF / SheetJS

---

### Responsible Gaming
Bokamoso LottoVision v1.2.0 is a statistical analysis tool for educational and entertainment purposes only. No feature in this release — including the Intelligence Engine — can predict lottery outcomes or improve your probability of winning. Please play responsibly.

**South Africa:** 0800 006 008 (National Responsible Gambling Programme, free, 24/7)
