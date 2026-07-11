# Bokamoso LottoVision v1.2.0 — Test Checklist

## Pre-deployment checks

### ✅ Sprint 1 — Cleanup
- [ ] `src/intelligence/insightGenerator.js` does NOT exist
- [ ] `src/LotteryDashboard-backup.jsx` does NOT exist
- [ ] No reference to `api.anthropic.com` anywhere in src/
- [ ] No reference to `fetchAI` in lottery-analyst.jsx
- [ ] No `AiText` component in lottery-analyst.jsx
- [ ] `aiText`, `aiLoading`, `aiError` states do NOT exist in dashboard
- [ ] `npm run build` completes with no errors

### ✅ Sprint 2 — Intelligence Engine
- [ ] `src/utils/intelligenceEngine.js` exists
- [ ] `generateIntelligenceReport()` exported correctly
- [ ] No `fetch()` or `http` calls inside intelligenceEngine.js
- [ ] Works with 3 draws (minimum), 50 draws (standard), 200 draws (full)
- [ ] Returns all 8 sections: executiveSummary, frequencyAnalysis, hotAnalysis, coldAnalysis, gapAnalysis, pairAnalysis, distributionAnalysis, strategyRecommendation
- [ ] Confidence score is 0–100 and matches label (Very Low/Low/Moderate/High)

### ✅ Sprint 3 — Intelligence Report
- [ ] `src/components/IntelligenceReport.jsx` exists
- [ ] Report renders with no errors when `report` prop is provided
- [ ] All 8 section cards visible and collapsible
- [ ] Confidence ring renders correctly
- [ ] Ball chips show correct colours by range
- [ ] Responsible Gaming Notice visible at bottom
- [ ] Closes cleanly when × clicked

### ✅ Sprint 4 — Dashboard Integration
- [ ] Tab bar shows "🧠 Intelligence" (NOT "AI Insights")
- [ ] Clicking the tab shows the Intelligence panel
- [ ] "Generate Intelligence Report" button is present
- [ ] Button is disabled when < 3 draws loaded
- [ ] Report generates and displays without errors
- [ ] "Clear Report" button removes the report
- [ ] Subset mode banner shows correctly inside the panel
- [ ] Generating in subset mode uses only selected draws

### ✅ Sprint 5 — About Page
- [ ] "🇱🇸 Proudly Developed in Lesotho" badge visible
- [ ] "Bokamoso is a Sesotho word..." (NOT Setswana)
- [ ] Bokamoso Hub section present
- [ ] "Local-First" and "African-Built" value cards present (NOT "AI-Enhanced")
- [ ] Version history shows v1.2.0 as "Current" with "Intelligence Edition" label
- [ ] All 4 version entries present (1.2.0, 1.1.0-beta, 1.0.1, 1.0.0)
- [ ] 14 tools listed in features grid

### ✅ Sprint 6 — Visual
- [ ] Header subtitle shows "v1.2.0 · Intelligence Edition"
- [ ] Footer shows "🇱🇸 Bokamoso Hub · Kingdom of Lesotho"
- [ ] Landing page badge shows "🧠 Intelligence Edition · v1.2.0 now live"
- [ ] Landing page mentions "14 analytical tools"
- [ ] Landing trust note shows "🇱🇸 Built in Lesotho"

### ✅ Regression — Existing Features
- [ ] Frequency, Hot & Cold, Pairs, Trends, Stats tabs all work
- [ ] Heatmap, Gap Analysis, Score Engine tabs work
- [ ] Wheel Generator produces valid lines
- [ ] Historical Matcher returns correct results
- [ ] History tab shows draws with delete button
- [ ] Lottery Selector opens and changes format
- [ ] Load DB loads database draws
- [ ] PDF export generates and downloads
- [ ] Excel export generates and downloads
- [ ] Add draw (ball picker) works
- [ ] Add draw (text input) works
- [ ] CSV paste import works
- [ ] Subset analysis mode works
- [ ] Predictions page accessible from nav
- [ ] Saved Predictions persist after page refresh
- [ ] Dark/light theme toggle works
- [ ] Mobile hamburger menu opens/closes
- [ ] All nav links navigate correctly
