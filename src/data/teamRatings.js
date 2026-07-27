/**
 * teamRatings.js — Bokamoso LottoVision v1.4.0
 * ─────────────────────────────────────────────────────────────
 * Base ELO-style ratings and team attribute profiles.
 * Scale: 1000 (weakest) → 2000 (elite world-class)
 * Typical league winner: 1700–1850
 * Typical mid-table:     1400–1550
 * Typical relegation:    1100–1350
 *
 * Attributes (all 0–100):
 *   attack    — goal-scoring potency
 *   defence   — goals-against prevention
 *   midfield  — ball control & transition
 *   home      — home advantage factor
 *   form      — recent momentum bias
 */

export const TEAM_RATINGS = {
  // ── South Africa — PSL ────────────────────────────────────
  "kaizer-chiefs":     { elo:1480, attack:62, defence:60, midfield:61, home:72, form:58, tier:"mid" },
  "orlando-pirates":   { elo:1510, attack:65, defence:63, midfield:64, home:73, form:62, tier:"mid" },
  "mamelodi-sundowns": { elo:1620, attack:74, defence:72, midfield:75, home:78, form:74, tier:"strong" },
  "cape-town-city":    { elo:1430, attack:58, defence:57, midfield:59, home:68, form:55, tier:"mid" },
  "supersport-united": { elo:1450, attack:60, defence:61, midfield:60, home:69, form:57, tier:"mid" },
  "stellenbosch":      { elo:1420, attack:57, defence:58, midfield:57, home:67, form:54, tier:"mid" },
  "sekhukhune":        { elo:1390, attack:54, defence:54, midfield:53, home:65, form:51, tier:"lower" },
  "chippa-united":     { elo:1360, attack:51, defence:50, midfield:51, home:63, form:48, tier:"lower" },
  "ts-galaxy":         { elo:1370, attack:52, defence:52, midfield:51, home:64, form:49, tier:"lower" },
  "golden-arrows":     { elo:1380, attack:53, defence:53, midfield:52, home:64, form:50, tier:"lower" },
  "polokwane-city":    { elo:1350, attack:50, defence:50, midfield:49, home:63, form:47, tier:"lower" },
  "amazulu":           { elo:1410, attack:56, defence:55, midfield:56, home:66, form:53, tier:"mid" },

  // ── Lesotho ───────────────────────────────────────────────
  "bantu-fc":          { elo:1280, attack:47, defence:46, midfield:46, home:62, form:45, tier:"lower" },
  "lioli":             { elo:1260, attack:45, defence:44, midfield:44, home:60, form:43, tier:"lower" },
  "matlama":           { elo:1270, attack:46, defence:45, midfield:45, home:61, form:44, tier:"lower" },
  "lesotho-mounted":   { elo:1240, attack:43, defence:43, midfield:42, home:59, form:41, tier:"lower" },
  "likuena-eleven":    { elo:1250, attack:44, defence:44, midfield:43, home:60, form:42, tier:"lower" },
  "lcs-fc":            { elo:1230, attack:42, defence:42, midfield:41, home:58, form:40, tier:"lower" },

  // ── England — Premier League ──────────────────────────────
  "manchester-city":   { elo:1890, attack:91, defence:87, midfield:92, home:88, form:90, tier:"elite" },
  "arsenal":           { elo:1820, attack:86, defence:83, midfield:85, home:84, form:85, tier:"elite" },
  "liverpool":         { elo:1850, attack:89, defence:84, midfield:87, home:86, form:87, tier:"elite" },
  "chelsea":           { elo:1740, attack:80, defence:77, midfield:79, home:80, form:76, tier:"strong" },
  "man-united":        { elo:1720, attack:77, defence:74, midfield:76, home:79, form:72, tier:"strong" },
  "tottenham":         { elo:1730, attack:79, defence:73, midfield:77, home:80, form:74, tier:"strong" },
  "newcastle":         { elo:1690, attack:75, defence:74, midfield:73, home:78, form:73, tier:"strong" },
  "aston-villa":       { elo:1700, attack:76, defence:73, midfield:74, home:78, form:74, tier:"strong" },
  "brighton":          { elo:1650, attack:70, defence:68, midfield:73, home:74, form:69, tier:"strong" },
  "west-ham":          { elo:1590, attack:65, defence:63, midfield:64, home:71, form:62, tier:"mid" },
  "brentford":         { elo:1560, attack:63, defence:62, midfield:61, home:70, form:60, tier:"mid" },
  "fulham":            { elo:1570, attack:64, defence:62, midfield:63, home:70, form:61, tier:"mid" },
  "wolves":            { elo:1550, attack:62, defence:62, midfield:61, home:69, form:59, tier:"mid" },
  "everton":           { elo:1520, attack:59, defence:60, midfield:58, home:68, form:56, tier:"mid" },
  "crystal-palace":    { elo:1510, attack:58, defence:59, midfield:57, home:67, form:55, tier:"mid" },
  "nottm-forest":      { elo:1530, attack:60, defence:61, midfield:59, home:68, form:57, tier:"mid" },
  "bournemouth":       { elo:1500, attack:59, defence:57, midfield:57, home:67, form:55, tier:"mid" },
  "leicester":         { elo:1540, attack:61, defence:59, midfield:60, home:68, form:58, tier:"mid" },

  // ── Spain — La Liga ──────────────────────────────────────
  "real-madrid":       { elo:1950, attack:94, defence:89, midfield:93, home:91, form:93, tier:"elite" },
  "barcelona":         { elo:1900, attack:92, defence:86, midfield:91, home:89, form:90, tier:"elite" },
  "atletico-madrid":   { elo:1820, attack:82, defence:88, midfield:82, home:84, form:83, tier:"elite" },
  "real-sociedad":     { elo:1680, attack:73, defence:71, midfield:74, home:76, form:72, tier:"strong" },
  "villarreal":        { elo:1690, attack:74, defence:71, midfield:74, home:76, form:72, tier:"strong" },
  "athletic-bilbao":   { elo:1660, attack:71, defence:70, midfield:71, home:75, form:70, tier:"strong" },
  "real-betis":        { elo:1650, attack:70, defence:69, midfield:71, home:74, form:69, tier:"strong" },
  "sevilla":           { elo:1700, attack:75, defence:73, midfield:74, home:77, form:73, tier:"strong" },
  "valencia":          { elo:1580, attack:64, defence:63, midfield:64, home:70, form:61, tier:"mid" },
  "osasuna":           { elo:1520, attack:58, defence:59, midfield:57, home:67, form:55, tier:"mid" },
  "celta-vigo":        { elo:1530, attack:59, defence:57, midfield:59, home:67, form:56, tier:"mid" },
  "getafe":            { elo:1490, attack:55, defence:58, midfield:54, home:65, form:52, tier:"mid" },
  "girona":            { elo:1640, attack:70, defence:67, midfield:69, home:73, form:68, tier:"strong" },
  "rayo-vallecano":    { elo:1480, attack:54, defence:55, midfield:53, home:64, form:51, tier:"lower" },

  // ── Germany — Bundesliga ─────────────────────────────────
  "bayern-munich":     { elo:1940, attack:93, defence:88, midfield:92, home:90, form:92, tier:"elite" },
  "borussia-dortmund": { elo:1800, attack:84, defence:78, midfield:83, home:85, form:81, tier:"elite" },
  "rb-leipzig":        { elo:1780, attack:82, defence:80, midfield:82, home:82, form:80, tier:"elite" },
  "leverkusen":        { elo:1840, attack:87, defence:84, midfield:86, home:85, form:86, tier:"elite" },
  "eintracht":         { elo:1650, attack:70, defence:67, midfield:69, home:73, form:68, tier:"strong" },
  "wolfsburg":         { elo:1580, attack:63, defence:63, midfield:62, home:70, form:60, tier:"mid" },
  "borussia-mg":       { elo:1590, attack:64, defence:62, midfield:64, home:70, form:61, tier:"mid" },
  "sc-freiburg":       { elo:1620, attack:67, defence:67, midfield:67, home:72, form:65, tier:"strong" },
  "hoffenheim":        { elo:1570, attack:63, defence:61, midfield:63, home:69, form:60, tier:"mid" },
  "union-berlin":      { elo:1560, attack:61, defence:62, midfield:60, home:69, form:58, tier:"mid" },
  "werder-bremen":     { elo:1540, attack:60, defence:59, midfield:59, home:68, form:57, tier:"mid" },
  "mainz":             { elo:1530, attack:59, defence:59, midfield:58, home:67, form:56, tier:"mid" },
  "augsburg":          { elo:1490, attack:55, defence:56, midfield:54, home:65, form:52, tier:"mid" },
  "cologne":           { elo:1460, attack:53, defence:53, midfield:52, home:64, form:49, tier:"lower" },
  "stuttgart":         { elo:1680, attack:73, defence:70, midfield:72, home:76, form:71, tier:"strong" },
  "hertha-berlin":     { elo:1450, attack:52, defence:51, midfield:51, home:63, form:48, tier:"lower" },
  "hamburger-sv":      { elo:1470, attack:54, defence:53, midfield:53, home:64, form:50, tier:"lower" },
  "heidenheim":        { elo:1480, attack:55, defence:55, midfield:54, home:65, form:52, tier:"lower" },

  // ── Italy — Serie A ──────────────────────────────────────
  "inter-milan":       { elo:1870, attack:88, defence:87, midfield:87, home:87, form:88, tier:"elite" },
  "ac-milan":          { elo:1800, attack:83, defence:81, midfield:82, home:84, form:81, tier:"elite" },
  "juventus":          { elo:1810, attack:82, defence:83, midfield:82, home:84, form:80, tier:"elite" },
  "napoli":            { elo:1820, attack:85, defence:82, midfield:83, home:85, form:82, tier:"elite" },
  "as-roma":           { elo:1720, attack:76, defence:73, midfield:75, home:79, form:74, tier:"strong" },
  "lazio":             { elo:1700, attack:74, defence:72, midfield:73, home:78, form:72, tier:"strong" },
  "atalanta":          { elo:1760, attack:80, defence:76, midfield:79, home:81, form:79, tier:"strong" },
  "fiorentina":        { elo:1660, attack:71, defence:69, midfield:70, home:74, form:69, tier:"strong" },
  "torino":            { elo:1570, attack:62, defence:63, midfield:61, home:70, form:59, tier:"mid" },
  "udinese":           { elo:1500, attack:56, defence:57, midfield:55, home:66, form:53, tier:"mid" },
  "bologna":           { elo:1640, attack:69, defence:67, midfield:68, home:73, form:67, tier:"strong" },
  "genoa":             { elo:1480, attack:54, defence:54, midfield:53, home:64, form:50, tier:"lower" },
  "cagliari":          { elo:1470, attack:53, defence:53, midfield:52, home:63, form:49, tier:"lower" },
  "sassuolo":          { elo:1550, attack:61, defence:59, midfield:62, home:68, form:58, tier:"mid" },
  "monza":             { elo:1510, attack:57, defence:57, midfield:56, home:66, form:54, tier:"mid" },
  "hellas-verona":     { elo:1460, attack:52, defence:52, midfield:51, home:63, form:48, tier:"lower" },
  "lecce":             { elo:1440, attack:51, defence:50, midfield:50, home:62, form:47, tier:"lower" },
  "empoli":            { elo:1450, attack:52, defence:51, midfield:52, home:62, form:48, tier:"lower" },

  // ── France — Ligue 1 ─────────────────────────────────────
  "psg":               { elo:1900, attack:92, defence:85, midfield:90, home:88, form:91, tier:"elite" },
  "as-monaco":         { elo:1720, attack:76, defence:73, midfield:75, home:78, form:74, tier:"strong" },
  "olympique-lyon":    { elo:1690, attack:73, defence:70, midfield:73, home:76, form:71, tier:"strong" },
  "marseille":         { elo:1700, attack:74, defence:71, midfield:73, home:77, form:72, tier:"strong" },
  "stade-rennais":     { elo:1620, attack:67, defence:66, midfield:67, home:72, form:65, tier:"strong" },
  "lille":             { elo:1660, attack:71, defence:70, midfield:70, home:74, form:69, tier:"strong" },
  "nice":              { elo:1630, attack:68, defence:68, midfield:67, home:72, form:66, tier:"strong" },
  "lens":              { elo:1620, attack:67, defence:67, midfield:66, home:72, form:65, tier:"strong" },
  "nantes":            { elo:1510, attack:57, defence:57, midfield:56, home:66, form:53, tier:"mid" },
  "bordeaux":          { elo:1490, attack:55, defence:55, midfield:54, home:65, form:51, tier:"mid" },
  "toulouse":          { elo:1520, attack:58, defence:57, midfield:57, home:66, form:54, tier:"mid" },
  "reims":             { elo:1550, attack:60, defence:61, midfield:59, home:68, form:57, tier:"mid" },
  "strasbourg":        { elo:1490, attack:55, defence:54, midfield:54, home:65, form:51, tier:"mid" },
  "brest":             { elo:1530, attack:59, defence:58, midfield:58, home:67, form:56, tier:"mid" },

  // ── Netherlands — Eredivisie ─────────────────────────────
  "ajax":              { elo:1750, attack:80, defence:76, midfield:80, home:82, form:78, tier:"strong" },
  "psv":               { elo:1770, attack:82, defence:78, midfield:81, home:83, form:80, tier:"elite" },
  "feyenoord":         { elo:1740, attack:79, defence:75, midfield:78, home:82, form:77, tier:"strong" },
  "az-alkmaar":        { elo:1640, attack:69, defence:67, midfield:69, home:73, form:67, tier:"strong" },
  "utrecht":           { elo:1550, attack:61, defence:60, midfield:60, home:68, form:58, tier:"mid" },
  "twente":            { elo:1580, attack:63, defence:62, midfield:63, home:70, form:61, tier:"mid" },
  "groningen":         { elo:1460, attack:52, defence:52, midfield:51, home:63, form:49, tier:"lower" },
  "vitesse":           { elo:1490, attack:55, defence:54, midfield:55, home:65, form:52, tier:"mid" },
  "heerenveen":        { elo:1500, attack:56, defence:55, midfield:55, home:65, form:53, tier:"mid" },

  // ── Portugal — Primeira Liga ─────────────────────────────
  "benfica":           { elo:1810, attack:83, defence:80, midfield:82, home:84, form:82, tier:"elite" },
  "porto":             { elo:1800, attack:82, defence:81, midfield:81, home:83, form:80, tier:"elite" },
  "sporting-cp":       { elo:1790, attack:81, defence:79, midfield:81, home:83, form:79, tier:"elite" },
  "sp-braga":          { elo:1640, attack:69, defence:67, midfield:68, home:73, form:67, tier:"strong" },
  "vitoria-sc":        { elo:1510, attack:57, defence:56, midfield:56, home:66, form:53, tier:"mid" },
  "rio-ave":           { elo:1480, attack:54, defence:54, midfield:53, home:64, form:50, tier:"lower" },
  "famalicao":         { elo:1460, attack:52, defence:52, midfield:51, home:63, form:48, tier:"lower" },
  "gil-vicente":       { elo:1450, attack:51, defence:51, midfield:50, home:62, form:47, tier:"lower" },

  // ── Scotland — Scottish Premiership ─────────────────────
  "celtic":            { elo:1750, attack:79, defence:76, midfield:78, home:83, form:78, tier:"strong" },
  "rangers":           { elo:1720, attack:76, defence:74, midfield:75, home:82, form:74, tier:"strong" },
  "hearts":            { elo:1520, attack:58, defence:58, midfield:57, home:67, form:55, tier:"mid" },
  "hibernian":         { elo:1500, attack:56, defence:56, midfield:55, home:66, form:52, tier:"mid" },
  "aberdeen":          { elo:1490, attack:55, defence:55, midfield:54, home:65, form:51, tier:"mid" },
  "st-mirren":         { elo:1440, attack:50, defence:51, midfield:49, home:62, form:47, tier:"lower" },
  "motherwell":        { elo:1450, attack:51, defence:51, midfield:50, home:63, form:48, tier:"lower" },
  "kilmarnock":        { elo:1460, attack:52, defence:52, midfield:51, home:63, form:49, tier:"lower" },

  // ── Belgium — Pro League ─────────────────────────────────
  "club-brugge":       { elo:1720, attack:75, defence:73, midfield:74, home:79, form:73, tier:"strong" },
  "anderlecht":        { elo:1680, attack:72, defence:70, midfield:71, home:77, form:70, tier:"strong" },
  "gent":              { elo:1610, attack:66, defence:65, midfield:66, home:72, form:64, tier:"strong" },
  "genk":              { elo:1590, attack:64, defence:63, midfield:64, home:71, form:62, tier:"mid" },
  "standard-liege":    { elo:1550, attack:61, defence:60, midfield:60, home:69, form:58, tier:"mid" },
  "union-sg":          { elo:1620, attack:67, defence:66, midfield:66, home:73, form:65, tier:"strong" },
  "mechelen":          { elo:1510, attack:57, defence:57, midfield:56, home:66, form:53, tier:"mid" },
  "antwerp":           { elo:1580, attack:63, defence:62, midfield:62, home:70, form:61, tier:"mid" },

  // ── Turkey — Süper Lig ───────────────────────────────────
  "galatasaray":       { elo:1720, attack:76, defence:73, midfield:75, home:80, form:74, tier:"strong" },
  "fenerbahce":        { elo:1700, attack:74, defence:71, midfield:73, home:79, form:72, tier:"strong" },
  "besiktas":          { elo:1660, attack:71, defence:69, midfield:70, home:77, form:69, tier:"strong" },
  "trabzonspor":       { elo:1590, attack:64, defence:63, midfield:63, home:71, form:61, tier:"mid" },
  "basaksehir":        { elo:1580, attack:63, defence:62, midfield:63, home:70, form:60, tier:"mid" },
  "sivasspor":         { elo:1510, attack:57, defence:57, midfield:56, home:66, form:53, tier:"mid" },
  "kasimpasa":         { elo:1490, attack:55, defence:55, midfield:54, home:65, form:51, tier:"mid" },
  "konyaspor":         { elo:1480, attack:54, defence:54, midfield:53, home:64, form:50, tier:"lower" },
};

export const getRating = (teamId) =>
  TEAM_RATINGS[teamId] ?? { elo:1400, attack:55, defence:55, midfield:55, home:65, form:52, tier:"mid" };

export const TIER_LABELS = {
  elite:  { label:"Elite",  color:"#ffd700" },
  strong: { label:"Strong", color:"#60a5fa" },
  mid:    { label:"Mid",    color:"#8a9bb8" },
  lower:  { label:"Lower",  color:"#6b7694" },
};
