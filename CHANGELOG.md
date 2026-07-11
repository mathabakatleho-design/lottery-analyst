# Bokamoso LottoVision — Changelog

## [1.2.0] — Intelligence Edition (2025)

### 🧠 Sprint 1: Project Cleanup
- Removed `src/intelligence/insightGenerator.js` (stub replaced by full engine)
- Removed `src/LotteryDashboard-backup.jsx` (legacy duplicate)
- Removed `AiText` markdown formatter component (no longer needed)
- Removed all Claude API calls (`fetchAI`, `https://api.anthropic.com/v1/messages`)
- Removed `aiText`, `aiLoading`, `aiError` state from dashboard
- Cleaned all obsolete imports

### 🧠 Sprint 2: Intelligence Engine
- Created `src/utils/intelligenceEngine.js`
- Fully local — no internet, no external API
- Generates structured `IntelligenceReport` with 8 sections:
  1. Executive Summary
  2. Frequency Analysis
  3. Hot Numbers
  4. Cold Numbers
  5. Gap Analysis
  6. Pair Analysis
  7. Distribution Analysis
  8. Strategy Recommendation
- Confidence Index (0–100) with 3-factor breakdown (volume, evenness, recency)
- Responsible Gaming Notice embedded in every report

### 🧠 Sprint 3: Intelligence Report Component
- Created `src/components/IntelligenceReport.jsx`
- Collapsible section cards with accent borders
- SVG confidence ring gauge
- BallChip, NumberRow, StatGrid, BarRow, InsightPill sub-components
- Colour-coded by dimension (hot=red, cold=blue, pairs=purple, etc.)
- Fully responsive layout

### 🧠 Sprint 4: Dashboard Integration
- Replaced "AI Insights" tab with "🧠 Intelligence" tab
- Tab ID changed from `"ai"` to `"intelligence"`
- New button: `Generate Intelligence Report` (was `Generate AI Insights`)
- Runs synchronously in browser with 60ms defer for UI responsiveness
- Subset mode awareness — report respects selected draw subset

### 🎨 Sprint 5: About Page Redesign
- Replaced Setswana reference with accurate Sesotho context:
  _"Bokamoso is a Sesotho word meaning the future."_
- Added Bokamoso Hub branding section
- Added "🇱🇸 Proudly Developed in Lesotho" badge
- Updated version history through v1.2.0
- Added Mission: Problem / Approach / Vision layout
- Replaced "AI-Enhanced" value card with "Local-First" and "African-Built"
- Updated tool list to 14 items (added Intelligence Report, Performance Tracker, Saved Predictions)

### ✨ Sprint 6: Visual Improvements
- Header subtitle now shows: `v1.2.0 · Intelligence Edition`
- Footer now shows: `🇱🇸 Bokamoso Hub · Kingdom of Lesotho`
- Landing page badge: `🧠 Intelligence Edition · v1.2.0 now live`
- Landing page hero updated: 14 tools, "fully local Intelligence Engine"
- Trust note updated: "Fully local · 🇱🇸 Built in Lesotho"
- `version.js` extended with `APP_EDITION`, `APP_HUB`, `APP_ORIGIN`, `APP_TAGLINE`

---

## [1.1.0-beta] — Persistence Edition (2025)
- Lottery Selector (14 formats), Saved Predictions, localStorage persistence
- PDF & Excel export, Performance Tracker
- UK 49s + SA lottery databases, automated draw import

## [1.0.1] — Rebrand Edition (2025)
- Renamed to Bokamoso LottoVision, landing page, header/footer

## [1.0.0] — Initial Release (2025)
- Core dashboard: 12 analysis tabs, ball picker, CSV import/export
