# v1.2.0 Git Commit Guide

## Recommended commit sequence

```bash
# 1. Sprint 1 — Cleanup
git add src/version.js
git commit -m "chore: bump version to 1.2.0 Intelligence Edition"

git rm src/intelligence/insightGenerator.js
git rm src/LotteryDashboard-backup.jsx
git commit -m "chore: remove legacy insightGenerator stub and backup file"

# 2. Sprint 2 — Intelligence Engine
git add src/utils/intelligenceEngine.js
git commit -m "feat(intelligence): add local Intelligence Engine - no external API required

- 8-dimension statistical analysis
- Confidence Index (0-100) with 3-factor breakdown
- Strategy Recommendation engine
- Fully local — browser-only, no internet needed"

# 3. Sprint 3 — Intelligence Report
git add src/components/IntelligenceReport.jsx
git commit -m "feat(intelligence): add IntelligenceReport component

- Collapsible section cards per dimension
- SVG confidence ring gauge
- Colour-coded insights with BallChip, StatGrid, BarRow
- Responsible Gaming Notice embedded"

# 4. Sprint 4 — Dashboard integration
git add src/lottery-analyst.jsx
git commit -m "feat(dashboard): replace AI Insights tab with Intelligence Engine

- Remove fetchAI, aiText, aiLoading, aiError, AiText
- Remove Claude API calls (api.anthropic.com)
- Add generateIntelligence() local function
- Tab renamed: 'AI Insights' → '🧠 Intelligence'
- Subset mode awareness in report generation"

# 5. Sprint 5 — About page
git add src/components/AboutPage.jsx
git commit -m "feat(about): redesign About page with Basotho identity

- Replace Setswana reference with accurate Sesotho context
- Add Bokamoso Hub branding section
- Add Lesotho origin badge
- Update values: Local-First, African-Built
- Update version history through v1.2.0
- Expand tool list to 14 items"

# 6. Sprint 6 — Visual polish
git add src/components/Header.jsx src/components/Footer.jsx src/components/LandingPage.jsx
git commit -m "feat(ui): visual polish for v1.2.0 Intelligence Edition

- Header: Intelligence Edition label in subtitle
- Footer: Bokamoso Hub + Kingdom of Lesotho branding
- Landing: Intelligence Edition hero messaging
- Trust note: Fully local + Built in Lesotho"

# 7. Sprint 7 — Docs
git add CHANGELOG.md RELEASE_NOTES.md GIT_COMMIT_GUIDE.md TEST_CHECKLIST.md
git commit -m "docs: add v1.2.0 changelog, release notes, git guide, test checklist"

# 8. Tag the release
git tag -a v1.2.0 -m "Bokamoso LottoVision v1.2.0 — Intelligence Edition"
git push origin main --tags
```
