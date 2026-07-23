import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, LineChart, Line, CartesianGrid,
} from "recharts";

// ─── v1.2.0 Intelligence Edition imports ─────────────────────
import { useLocalStorage }          from "./hooks/useLocalStorage";
import { getLottery, lotteryToFormat } from "./data/lotteries";
import { loadDatabaseDraws, mergeDraws } from "./utils/autoDrawImport";
import { exportAnalysisPDF }        from "./utils/exportPDF";
import { exportAnalysisExcel }      from "./utils/exportExcel";
import LotterySelector              from "./components/LotterySelector";
import PerformanceTracker           from "./components/PerformanceTracker";
import { generateIntelligenceReport } from "./utils/intelligenceEngine";
import IntelligenceReport           from "./components/IntelligenceReport";

// ─── Formats ──────────────────────────────────────────────────
const FORMATS = {
  "6/49": {
    label: "6/49 (Standard)",
    max: 49,
    pick: 6
  },

  "6/52": {
    label: "SA Lotto",
    max: 52,
    pick: 6
  },

  "5/36": {
    label: "SA Daily Lotto",
    max: 36,
    pick: 5
  },

  "5/39": {
    label: "5/39",
    max: 39,
    pick: 5
  },

  "6/45": {
    label: "6/45",
    max: 45,
    pick: 6
  },

  "5/50": {
    label: "EuroMillions (5/50)",
    max: 50,
    pick: 5
  },

  "5/69": {
    label: "Powerball (5/69)",
    max: 69,
    pick: 5
  },

  "5/70": {
    label: "Mega Millions (5/70)",
    max: 70,
    pick: 5
  }
};
// ─── Theme ────────────────────────────────────────────────────
function getTheme(dark) {
  return dark ? {
    bg:"#0b0d1a", surface:"#0f1226",
    card:"rgba(255,255,255,0.028)", cardBorder:"rgba(255,255,255,0.08)",
    text:"#f0f4ff", textMuted:"#6b7694", textDim:"#8a9bb8",
    accent:"#e8b84b", accentBg:"rgba(232,184,75,0.13)", accentBorder:"rgba(232,184,75,0.4)",
    inputBg:"rgba(255,255,255,0.07)", inputBorder:"rgba(255,255,255,0.13)",
    gridStroke:"rgba(255,255,255,0.05)", tooltipBg:"#161b30",
    cursorFill:"rgba(255,255,255,0.04)",
    cellEmpty:"rgba(255,255,255,0.03)", cellDiag:"rgba(255,255,255,0.06)",
    fadedBall:"rgba(255,255,255,0.05)", fadedBorder:"rgba(255,255,255,0.1)",
    trackBg:"rgba(255,255,255,0.06)", rowBorder:"rgba(255,255,255,0.05)",
    selRow:"rgba(232,184,75,0.08)", selRowBorder:"rgba(232,184,75,0.25)",
    heatFn:(i)=>`rgba(232,184,75,${(0.07+i*0.88).toFixed(2)})`,
    scoreBar:"#e8b84b",
  } : {
    bg:"#eef0f8", surface:"#ffffff",
    card:"#ffffff", cardBorder:"rgba(0,0,0,0.09)",
    text:"#1a1d2e", textMuted:"#64748b", textDim:"#475569",
    accent:"#a07200", accentBg:"rgba(160,114,0,0.1)", accentBorder:"rgba(160,114,0,0.4)",
    inputBg:"#ffffff", inputBorder:"rgba(0,0,0,0.15)",
    gridStroke:"rgba(0,0,0,0.06)", tooltipBg:"#ffffff",
    cursorFill:"rgba(0,0,0,0.04)",
    cellEmpty:"rgba(0,0,0,0.04)", cellDiag:"rgba(0,0,0,0.08)",
    fadedBall:"rgba(0,0,0,0.06)", fadedBorder:"rgba(0,0,0,0.12)",
    trackBg:"rgba(0,0,0,0.07)", rowBorder:"rgba(0,0,0,0.06)",
    selRow:"rgba(160,114,0,0.07)", selRowBorder:"rgba(160,114,0,0.25)",
    heatFn:(i)=>`rgba(160,114,0,${(0.1+i*0.8).toFixed(2)})`,
    scoreBar:"#a07200",
  };
}

function getBallColor(n) {
  if (n<=9)  return "#e63946";
  if (n<=19) return "#1d7fc4";
  if (n<=29) return "#2d9e51";
  if (n<=39) return "#d97b00";
  if (n<=49) return "#8e44ad";
  if (n<=59) return "#0891b2";
  return "#be185d";
}

const ALL_RANGE_KEY = [
  ["#e63946","1–9"],["#1d7fc4","10–19"],["#2d9e51","20–29"],
  ["#d97b00","30–39"],["#8e44ad","40–49"],["#0891b2","50–59"],["#be185d","60–70"],
];

const DEFAULT_DRAWS = [
  [4,8,11,19,27,33],[2,7,15,19,25,30],[1,5,10,15,20,25],
  [3,12,18,22,31,45],[6,9,14,23,35,41],[7,13,17,28,36,44],
  [2,8,16,24,32,40],[5,11,20,26,38,47],[1,9,18,27,36,45],
  [4,10,19,28,37,46],[8,14,21,29,38,48],[3,9,17,26,35,43],
  [6,11,20,27,34,42],[5,12,18,25,33,41],[4,13,22,29,36,44],
  [1,7,16,24,33,47],[9,15,23,31,39,49],[2,11,19,27,35,43],
  [5,14,22,30,38,46],[3,10,21,28,37,45],
];

const RECENT_WINDOW = 10;
const TREND_COLORS = ["#e8b84b","#ef4444","#60a5fa","#4ade80","#c084fc"];

// ─── Helpers ──────────────────────────────────────────────────
function parseDrawInput(raw, max, pick) {
  const nums = raw.split(/[,\s]+/).map(s=>s.trim()).filter(Boolean).map(Number);
  const errs = [];
  if (nums.some(isNaN))                   errs.push("All values must be numbers.");
  if (nums.length !== pick)               errs.push(`Enter exactly ${pick} numbers.`);
  if (new Set(nums).size !== nums.length) errs.push("No duplicates allowed.");
  if (nums.some(n=>n<1||n>max))           errs.push(`Numbers must be 1–${max}.`);
  return { nums:[...nums].sort((a,b)=>a-b), errs };
}

function parseCSV(text, max) {
  const lines = text.trim().split(/\r?\n/).filter(l=>l.trim());
  const draws=[], errs=[];
  lines.forEach((line,i)=>{
    const parts = line.split(/[,\s\t]+/).map(p=>p.trim()).filter(Boolean);
    const skip  = /^\d{4}-\d{2}-\d{2}$/.test(parts[0]) ? 1 : 0;
    const nums  = parts.slice(skip).map(Number).filter(n=>!isNaN(n)&&n>=1&&n<=max);
    const u     = [...new Set(nums)];
    if (u.length>=2) draws.push(u.sort((a,b)=>a-b));
    else errs.push(`Line ${i+1}: invalid.`);
  });
  return {draws,errs};
}

// Recursive combination generator
function combinations(arr, k) {
  if (k===0) return [[]];
  if (arr.length<k) return [];
  const [h,...t]=arr;
  return [...combinations(t,k-1).map(c=>[h,...c]),...combinations(t,k)];
}

// Greedy pair-covering abbreviated wheel
function abbreviatedWheel(pool, k) {
  const cap = 15;
  if (pool.length > cap) return [];           // safety guard
  const allCombos = combinations(pool, k);
  const allPairs  = new Set();
  for (let i=0;i<pool.length;i++)
    for (let j=i+1;j<pool.length;j++)
      allPairs.add(`${pool[i]},${pool[j]}`);
  const uncovered = new Set(allPairs);
  const lines=[]; const used=new Set();
  while (uncovered.size>0 && lines.length<40) {
    let best=null, bestScore=-1;
    for (const c of allCombos) {
      const key=c.join(",");
      if (used.has(key)) continue;
      let score=0;
      for (let i=0;i<c.length;i++)
        for (let j=i+1;j<c.length;j++)
          if (uncovered.has(`${c[i]},${c[j]}`)) score++;
      if (score>bestScore){bestScore=score;best=c;}
    }
    if (!best||bestScore===0) break;
    lines.push(best);
    used.add(best.join(","));
    for (let i=0;i<best.length;i++)
      for (let j=i+1;j<best.length;j++)
        uncovered.delete(`${best[i]},${best[j]}`);
  }
  return lines;
}

// ─── Ball ─────────────────────────────────────────────────────
function Ball({n,size=36,faded=false,badge=null,t,onClick,highlight=false}) {
  const bg    = faded?(t?.fadedBall??"rgba(255,255,255,0.05)"):getBallColor(n);
  const color = faded?(t?.textMuted??"#6b7694"):"#fff";
  const bdr   = faded?`1px solid ${t?.fadedBorder??"rgba(255,255,255,0.1)"}`:"none";
  return (
    <div onClick={onClick}
      onMouseEnter={e=>{if(onClick)e.currentTarget.style.transform="scale(1.12)";}}
      onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";}}
      style={{
        position:"relative",width:size,height:size,borderRadius:"50%",
        background:highlight?(t?.accent??"#e8b84b"):bg,
        color:highlight?"#000":color, border:highlight?"none":bdr,
        display:"flex",alignItems:"center",justifyContent:"center",
        fontSize:Math.round(size*0.38),fontWeight:700,fontFamily:"monospace",
        flexShrink:0,userSelect:"none",cursor:onClick?"pointer":"default",
        outline:highlight?`2px solid ${t?.accent??"#e8b84b"}`:"none",
        outlineOffset:2,transition:"transform 0.1s",
      }}>
      {n}
      {badge!=null&&(
        <span style={{position:"absolute",top:-5,right:-5,zIndex:1,background:"#e8b84b",color:"#0c0e1a",borderRadius:99,fontSize:10,padding:"1px 4px",fontWeight:800,lineHeight:"15px"}}>{badge}</span>
      )}
    </div>
  );
}

// ─── SectionCard ──────────────────────────────────────────────
function SectionCard({title,accentRgb,children,t,style:extra={}}) {
  return (
    <div style={{background:accentRgb?`rgba(${accentRgb},0.05)`:t.card,border:`1px solid ${accentRgb?`rgba(${accentRgb},0.22)`:t.cardBorder}`,borderRadius:14,padding:"18px 20px",...extra}}>
      {title&&<h2 style={{margin:"0 0 14px",fontSize:15,fontWeight:600,color:t.textDim}}>{title}</h2>}
      {children}
    </div>
  );
}

// ─── NumberPickerGrid ─────────────────────────────────────────
function NumberPickerGrid({max,pick,selected,onToggle,onClear,t}) {
  const cols=max<=50?7:10, ballSz=cols<=7?34:28;
  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:`repeat(${cols},${ballSz}px)`,gap:5,overflowX:"auto"}}>
        {Array.from({length:max},(_,i)=>i+1).map(n=>{
          const isSel=selected.includes(n), dis=!isSel&&selected.length>=pick;
          return <div key={n} onClick={()=>!dis&&onToggle(n)} style={{cursor:dis?"default":"pointer",opacity:dis?0.22:1,transform:isSel?"scale(1.13)":"scale(1)",transition:"transform 0.1s,opacity 0.1s"}}><Ball n={n} size={ballSz} faded={!isSel} t={t}/></div>;
        })}
      </div>
      <div style={{marginTop:10,display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
        <span style={{fontSize:13,color:t.textMuted}}>{selected.length}/{pick} selected</span>
        {selected.length===pick&&<span style={{fontSize:12,color:"#4ade80",fontWeight:600}}>Ready — click Add Draw</span>}
        {selected.length>0&&<button onClick={onClear} style={{marginLeft:"auto",background:"none",border:`1px solid ${t.cardBorder}`,borderRadius:6,color:t.textMuted,fontSize:12,padding:"3px 10px",cursor:"pointer"}}>Clear</button>}
      </div>
    </div>
  );
}

// ─── MiniPickerGrid (compact, for wheel/matcher) ──────────────
function MiniPickerGrid({max,selected,onToggle,t,cap=null}) {
  const cols=max<=50?10:14, ballSz=28;
  return (
    <div style={{display:"grid",gridTemplateColumns:`repeat(${cols},${ballSz}px)`,gap:3,overflowX:"auto"}}>
      {Array.from({length:max},(_,i)=>i+1).map(n=>{
        const isSel=selected.includes(n), dis=!isSel&&cap!=null&&selected.length>=cap;
        return <div key={n} onClick={()=>!dis&&onToggle(n)} style={{cursor:dis?"default":"pointer",opacity:dis?0.2:1,transform:isSel?"scale(1.1)":"scale(1)",transition:"transform 0.1s"}}><Ball n={n} size={ballSz} faded={!isSel} t={t}/></div>;
      })}
    </div>
  );
}

// ─── PairHeatmap ──────────────────────────────────────────────
function PairHeatmap({nums,pairMap,t}) {
  const CELL=22,LABEL=28;
  const maxC=Math.max(...Object.values(pairMap).filter(v=>v>0),1);
  return (
    <div style={{overflowX:"auto",paddingBottom:4}}>
      <div style={{display:"inline-flex",flexDirection:"column",gap:1}}>
        <div style={{display:"flex",gap:1,marginLeft:LABEL+2}}>
          {nums.map(n=><div key={n} style={{width:CELL,textAlign:"center",fontSize:9,color:t.textMuted}}>{n}</div>)}
        </div>
        {nums.map(rn=>(
          <div key={rn} style={{display:"flex",gap:1,alignItems:"center"}}>
            <div style={{width:LABEL,fontSize:9,color:t.textMuted,textAlign:"right",paddingRight:5,flexShrink:0}}>{rn}</div>
            {nums.map(cn=>{
              if(rn===cn) return <div key={cn} style={{width:CELL,height:CELL,borderRadius:3,background:t.cellDiag}}/>;
              const key=rn<cn?`${rn}|${cn}`:`${cn}|${rn}`;
              const count=pairMap[key]||0;
              return <div key={cn} title={`#${rn}+#${cn}: ${count}×`} style={{width:CELL,height:CELL,borderRadius:3,background:count===0?t.cellEmpty:t.heatFn(count/maxC),cursor:count>0?"help":"default"}}/>;
            })}
          </div>
        ))}
      </div>
      <div style={{marginTop:10,display:"flex",alignItems:"center",gap:6}}>
        <span style={{fontSize:11,color:t.textMuted}}>Never</span>
        {[0,0.2,0.4,0.6,0.8,1].map(v=><div key={v} style={{width:16,height:10,borderRadius:2,background:v===0?t.cellEmpty:t.heatFn(v)}}/>)}
        <span style={{fontSize:11,color:t.textMuted}}>Always</span>
      </div>
    </div>
  );
}

// ─── NumberDetailPanel ────────────────────────────────────────
function NumberDetailPanel({n,draws,frequency,streaks,t,onClose}) {
  const apps=draws.map((d,i)=>({draw:d,idx:i})).filter(({draw})=>draw.includes(n)).reverse();
  const count=frequency[n]??0, pct=draws.length>0?((count/draws.length)*100).toFixed(1):"0.0";
  const streak=streaks[n];
  const sinceStr=streak===Infinity?"Never drawn":streak===0?"Drawn last draw":`${streak} draw${streak!==1?"s":""} ago`;
  return (
    <div style={{background:t.surface,border:`1px solid ${t.accentBorder}`,borderRadius:14,padding:"18px 20px"}}>
      <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
        <Ball n={n} size={52} t={t}/>
        <div>
          <div style={{fontSize:18,fontWeight:700,color:t.text}}>Number {n}</div>
          <div style={{fontSize:13,color:t.textMuted,marginTop:3}}>{count} appearance{count!==1?"s":""} · {pct}% of draws · {sinceStr}</div>
        </div>
        <button onClick={onClose} style={{marginLeft:"auto",background:"none",border:`1px solid ${t.cardBorder}`,borderRadius:7,color:t.textMuted,fontSize:18,padding:"2px 10px",cursor:"pointer",lineHeight:1}}>×</button>
      </div>
      {apps.length===0
        ?<p style={{color:t.textMuted,fontSize:13,margin:0}}>This number has never been drawn.</p>
        :<>
          <div style={{fontSize:13,fontWeight:600,color:t.textDim,marginBottom:8}}>Draws containing #{n} — most recent first</div>
          <div style={{display:"flex",flexDirection:"column",gap:5,maxHeight:200,overflowY:"auto"}}>
            {apps.map(({draw,idx})=>(
              <div key={idx} style={{display:"flex",alignItems:"center",gap:8,padding:"4px 0",borderBottom:`1px solid ${t.rowBorder}`}}>
                <span style={{fontSize:12,color:t.textMuted,minWidth:62,flexShrink:0}}>Draw {idx+1}</span>
                <div style={{display:"flex",gap:4}}>{draw.map(num=><Ball key={num} n={num} size={26} t={t} highlight={num===n}/>)}</div>
              </div>
            ))}
          </div>
        </>}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────
export default function LotteryDashboard({ isDark = true, navigate, lotteryId: extLotteryId, setLotteryId: extSetLotteryId }) {
  // ── v1.1.0-beta: Lottery selector + persisted draws ─────
  const [lotteryId, setLotteryIdLocal] = useLocalStorage("blv-active-lottery", "sa-lotto");
  const activeLotteryId = extLotteryId ?? lotteryId;
  const setActiveLotteryId = extSetLotteryId ?? setLotteryIdLocal;
  const lottery = getLottery(activeLotteryId);
  const fmt = lotteryToFormat(lottery);

  // Draws persisted per lottery
  const [draws, setDraws] = useLocalStorage(`blv-draws-${activeLotteryId}`, DEFAULT_DRAWS);

  // Derive formatKey from active lottery for backward compat
  const formatKey = Object.keys(FORMATS).find(
    (k) => FORMATS[k].max === fmt.max && FORMATS[k].pick === fmt.pick
  ) ?? "6/49";
  const setFormatKey = () => {}; // no-op — format driven by lottery selector

  // v1.1.0-beta modal states
  const [showLotterySelector,  setShowLotterySelector]  = useState(false);
  const [exportLoading,        setExportLoading]        = useState("");
  const [showDBImport,         setShowDBImport]         = useState(false);
  const [dbImportMsg,          setDbImportMsg]          = useState("");

  // Subset analysis
  const [selIdxs,setSelIdxs]       = useState(new Set());
  const [subsetMode,setSubsetMode] = useState(false);

  // Input
  const [pickedNums,setPickedNums] = useState([]);
  const [inputMode,setInputMode]   = useState("picker");
  const [newDraw,setNewDraw]       = useState("");
  const [drawError,setDrawError]   = useState("");
  const [showCSV,setShowCSV]       = useState(false);
  const [csvText,setCsvText]       = useState("");
  const [csvError,setCsvError]     = useState("");

  // Suggestions
  const [strategy,setStrategy]     = useState("hot-pick");
  const [suggestions,setSugg]      = useState([]);
  const [shuffleSeed,setShuffle]   = useState(0);
  const [clipCopied,setClipCopied] = useState(false);
  // Favourites — persisted per lottery
  const [favourites,setFavourites] = useLocalStorage(`blv-favs-\${activeLotteryId}`,[]);
  const [showFavInput,setShowFavInput] = useState(false);
  const [favName,setFavName]       = useState("");

  // Inspector
  const [selNum,setSelNum]         = useState(null);
  const [activeTab,setActiveTab]   = useState("frequency");

  // Wheel generator
  const [wheelPool,setWheelPool]   = useState([]);
  const [wheelType,setWheelType]   = useState("key");
  const [wheelKey,setWheelKey]     = useState(null);
  const [wheelLines,setWheelLines] = useState([]);
  const [wheelMsg,setWheelMsg]     = useState("");

  // Historical matcher
  const [matchPool,setMatchPool]   = useState([]);
  const [matchResults,setMatchResults] = useState(null);

  // 🧠 Intelligence Engine (replaces Claude AI — no external API)
  const [intelReport,setIntelReport]   = useState(null);
  const [intelLoading,setIntelLoading] = useState(false);

  const t      = useMemo(()=>getTheme(isDark),[isDark]);
  const format = FORMATS[formatKey];

  // ── Analysis draws (full or subset) ──────────────────────
  const analysisDraws = useMemo(()=>{
    if (subsetMode&&selIdxs.size>0) return draws.filter((_,i)=>selIdxs.has(i));
    return draws;
  },[draws,subsetMode,selIdxs]);

  // ── Core frequency ────────────────────────────────────────
  const frequency = useMemo(()=>{
    const f={};
    for(let i=1;i<=format.max;i++) f[i]=0;
    analysisDraws.forEach(d=>d.forEach(n=>{if(n<=format.max)f[n]++;}));
    return f;
  },[analysisDraws,format]);

  const freqChart = useMemo(()=>Array.from({length:format.max},(_,i)=>({number:i+1,count:frequency[i+1]})),[frequency,format]);
  const freqSorted= useMemo(()=>[...freqChart].sort((a,b)=>b.count-a.count),[freqChart]);

  // ── Streaks (always from full draw list) ──────────────────
  const streaks = useMemo(()=>{
    const s={};
    for(let i=1;i<=format.max;i++) s[i]=Infinity;
    draws.forEach((d,di)=>{
      const ago=draws.length-1-di;
      d.forEach(n=>{if(s[n]===Infinity||ago<s[n])s[n]=ago;});
    });
    return s;
  },[draws,format]);

  // ── Hot / Cold ────────────────────────────────────────────
  const {hotNumbers,coldNumbers,recentFreqMap} = useMemo(()=>{
    const rf={};
    analysisDraws.slice(-RECENT_WINDOW).forEach(d=>d.forEach(n=>{rf[n]=(rf[n]||0)+1;}));
    const hot=Object.entries(rf).map(([n,c])=>({number:+n,count:c})).sort((a,b)=>b.count-a.count).slice(0,8);
    const cold=Array.from({length:format.max},(_,i)=>i+1)
      .filter(n=>!rf[n])
      .map(n=>({number:n,total:frequency[n],streak:streaks[n]}))
      .sort((a,b)=>b.streak-a.streak).slice(0,12);
    return {hotNumbers:hot,coldNumbers:cold,recentFreqMap:rf};
  },[analysisDraws,frequency,format,streaks]);

  // ── Pairs ─────────────────────────────────────────────────
  const {topPairs,pairMap} = useMemo(()=>{
    const pc={};
    analysisDraws.forEach(d=>{
      for(let i=0;i<d.length;i++)
        for(let j=i+1;j<d.length;j++){
          const k=`${d[i]}|${d[j]}`; pc[k]=(pc[k]||0)+1;
        }
    });
    const sorted=Object.entries(pc).map(([k,c])=>{const[a,b]=k.split("|").map(Number);return{a,b,count:c};}).sort((a,b)=>b.count-a.count);
    return {topPairs:sorted.slice(0,15),pairMap:pc};
  },[analysisDraws]);

  const heatmapNums = useMemo(()=>freqSorted.filter(x=>x.count>0).slice(0,18).map(x=>x.number).sort((a,b)=>a-b),[freqSorted]);
  const top5Nums    = useMemo(()=>freqSorted.slice(0,5).map(x=>x.number),[freqSorted]);

  // ── Trend data ────────────────────────────────────────────
  const trendData = useMemo(()=>{
    const sz=Math.max(4,Math.ceil(analysisDraws.length/8));
    const res=[];
    for(let i=0;i<analysisDraws.length;i+=sz){
      const chunk=analysisDraws.slice(i,i+sz);
      const cf={};chunk.forEach(d=>d.forEach(n=>{cf[n]=(cf[n]||0)+1;}));
      const row={label:`${i+1}–${Math.min(i+sz,analysisDraws.length)}`};
      top5Nums.forEach(n=>{row[`n${n}`]=cf[n]||0;});
      res.push(row);
    }
    return res;
  },[analysisDraws,top5Nums]);

  // ── Draw stats ────────────────────────────────────────────
  const drawStats = useMemo(()=>{
    if(!analysisDraws.length) return null;
    const sums=analysisDraws.map(d=>d.reduce((a,b)=>a+b,0));
    const avg=Math.round(sums.reduce((a,b)=>a+b,0)/sums.length);
    const minS=Math.min(...sums), maxS=Math.max(...sums);
    const NUM_B=8,bSize=Math.max(1,Math.ceil((maxS-minS+1)/NUM_B));
    const sumBuckets=Array.from({length:NUM_B},(_,i)=>{const lo=minS+i*bSize,hi=lo+bSize-1;return{label:`${lo}`,count:sums.filter(s=>s>=lo&&s<=hi).length};}).filter(b=>b.count>0);
    const oddDist={};
    for(let i=0;i<=format.pick;i++) oddDist[i]=0;
    analysisDraws.forEach(d=>{oddDist[d.filter(n=>n%2!==0).length]++;});
    const oddData=Object.entries(oddDist).map(([o,c])=>({label:`${o}O/${format.pick-+o}E`,count:c}));
    const consecMap={};
    analysisDraws.forEach(d=>{for(let i=0;i<d.length-1;i++)if(d[i+1]-d[i]===1){const k=`${d[i]}-${d[i+1]}`;consecMap[k]=(consecMap[k]||0)+1;}});
    const topConsec=Object.entries(consecMap).map(([k,c])=>{const[a,b]=k.split("-").map(Number);return{a,b,count:c};}).sort((a,b)=>b.count-a.count).slice(0,8);
    const withConsec=analysisDraws.filter(d=>d.some((n,i)=>i>0&&n-d[i-1]===1)).length;
    return{avg,minS,maxS,sumBuckets,oddData,topConsec,withConsec};
  },[analysisDraws,format]);

  // ── Gap analysis (full draws for real-world timing) ───────
  const gapAnalysis = useMemo(()=>{
    const res={};
    for(let n=1;n<=format.max;n++){
      const idx=[];
      draws.forEach((d,i)=>{if(d.includes(n))idx.push(i);});
      const gapList=[];
      for(let i=1;i<idx.length;i++) gapList.push(idx[i]-idx[i-1]);
      const currentGap=idx.length>0?draws.length-1-idx[idx.length-1]:draws.length;
      const avgGap=gapList.length>0?gapList.reduce((a,b)=>a+b,0)/gapList.length:null;
      const maxGap=gapList.length>0?Math.max(...gapList):null;
      res[n]={count:idx.length,avgGap:avgGap?Math.round(avgGap*10)/10:null,maxGap,currentGap,gapList};
    }
    return res;
  },[draws,format]);

  // ── Position frequency heatmap ────────────────────────────
  const posFreq = useMemo(()=>{
    const pf=Array.from({length:format.pick},()=>({}));
    analysisDraws.forEach((d) => {
  [...d]
    .sort((a, b) => a - b)
    .forEach((n, pos) => {
      if (pos >= pf.length) return;

      pf[pos][n] = (pf[pos][n] || 0) + 1;
    });
});
    return pf.map(pos=>Object.entries(pos).map(([n,c])=>({n:+n,c})).sort((a,b)=>b.c-a.c).slice(0,5));
  },[analysisDraws,format]);

  // ── Probability scores ────────────────────────────────────
  const probScores = useMemo(()=>{
    const scores={};
    const total=analysisDraws.length;
    if(!total) return scores;
    const maxF=Math.max(...Object.values(frequency),1);
    const rw=Math.min(RECENT_WINDOW,total);
    for(let n=1;n<=format.max;n++){
      const freq=frequency[n]||0, recent=recentFreqMap[n]||0;
      const gap=gapAnalysis[n];
      const freqScore=(freq/maxF)*100;
      const recencyScore=Math.min(100,(recent/Math.max(rw,1))*100*format.pick);
      let dueScore=50;
      if(gap.count===0) dueScore=85;
      else if(gap.avgGap) dueScore=Math.min(100,Math.max(0,(gap.currentGap/gap.avgGap)*50));
      const pairScore=Math.min(100,topPairs.filter(p=>p.a===n||p.b===n).length*(100/Math.max(topPairs.length,1)));
      const total_score=Math.round(freqScore*0.3+recencyScore*0.25+dueScore*0.25+pairScore*0.2);
      scores[n]={total:total_score,freq:Math.round(freqScore),recency:Math.round(recencyScore),due:Math.round(dueScore),pair:Math.round(pairScore)};
    }
    return scores;
  },[frequency,recentFreqMap,gapAnalysis,topPairs,analysisDraws,format]);

  const scoresSorted = useMemo(()=>Object.entries(probScores).map(([n,s])=>({n:+n,...s})).sort((a,b)=>b.total-a.total),[probScores]);

  // ── Handlers ──────────────────────────────────────────────
  const toggleNum  = (n)=>setSelNum(prev=>prev===n?null:n);

  const togglePick = (n)=>setPickedNums(prev=>prev.includes(n)?prev.filter(x=>x!==n):[...prev,n]);

  const addPickerDraw = ()=>{
    if(pickedNums.length!==format.pick){setDrawError(`Select exactly ${format.pick} numbers.`);return;}
    setDraws(prev=>[...prev,[...pickedNums].sort((a,b)=>a-b)]);
    setPickedNums([]);setDrawError("");
  };

  const addTextDraw = ()=>{
    const{nums,errs}=parseDrawInput(newDraw,format.max,format.pick);
    if(errs.length){setDrawError(errs.join(" "));return;}
    setDraws(prev=>[...prev,nums]);setNewDraw("");setDrawError("");
  };

  const removeDraw = (i)=>{
    setDraws(prev=>prev.filter((_,idx)=>idx!==i));
    setSelIdxs(prev=>{
      const next=new Set();
      for(const idx of prev){if(idx<i)next.add(idx);else if(idx>i)next.add(idx-1);}
      return next;
    });
  };

  const toggleSel = (i)=>setSelIdxs(prev=>{const n=new Set(prev);n.has(i)?n.delete(i):n.add(i);return n;});
  const selectAll = ()=>setSelIdxs(new Set(draws.map((_,i)=>i)));
  const clearSel  = ()=>{setSelIdxs(new Set());setSubsetMode(false);};
  const activateSub=()=>{if(selIdxs.size>0){setSubsetMode(true);setSugg([]);setActiveTab("frequency");}};
  const exitSub   =()=>{setSubsetMode(false);setSelIdxs(new Set());setSugg([]);};

  const applyCSV = ()=>{
    const{draws:p,errs}=parseCSV(csvText,format.max);
    if(!p.length){setCsvError("No valid draws. "+errs.join(" "));return;}
    setDraws(p);setCsvText("");setCsvError("");setShowCSV(false);clearSel();
  };

  const handleFormatChange=(key)=>{
    const f=FORMATS[key]; setFormatKey(key);
    setDraws(prev=>prev.filter(d=>d.length===f.pick&&d.every(n=>n<=f.max)));
    setPickedNums([]);setSugg([]);clearSel();
  };

  // Seeded LCG for "Lucky Feel" random picks
  const lcg=(s)=>{let x=(s>>>0)||1;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};

  const generateSugg=(seed=shuffleSeed)=>{
    let res=[];
    const pick=format.pick, max=format.max;

    if(strategy==="hot-pick"){
      // All hot numbers first, pad with high-frequency
      const hot=hotNumbers.map(x=>x.number);
      const pad=freqSorted.filter(x=>!hot.includes(x.number)).map(x=>x.number);
      res=[...hot,...pad].slice(0,pick);

    } else if(strategy==="cold-pick"){
      // Truly cold (absent recently) first, then least-frequent
      const cold=coldNumbers.map(x=>x.number);
      const pad=[...freqSorted].reverse().filter(x=>!cold.includes(x.number)).map(x=>x.number);
      res=[...cold,...pad].slice(0,pick);

    } else if(strategy==="balanced"){
      // Hot + cold blend with score fill
      const pool=new Set([
        ...hotNumbers.slice(0,Math.ceil(pick/2)).map(x=>x.number),
        ...coldNumbers.slice(0,Math.floor(pick/2)).map(x=>x.number),
      ]);
      const rem=freqSorted.filter(x=>!pool.has(x.number));
      const off=seed%Math.max(1,rem.length);
      [...rem.slice(off),...rem.slice(0,off)].forEach(x=>{if(pool.size<pick)pool.add(x.number);});
      res=[...pool];

    } else if(strategy==="lucky-feel"){
      // Seeded random with mild frequency weighting
      const rng=lcg(seed===0?Date.now():seed*0x9e3779b9);
      const pool=new Set();
      const weighted=freqSorted.flatMap(x=>Array(Math.max(1,Math.ceil((x.count||1)/2))).fill(x.number));
      let attempts=0;
      while(pool.size<pick&&attempts<500){
        pool.add(weighted[Math.floor(rng()*weighted.length)]);
        attempts++;
      }
      // top-up if weighted pool exhausted
      while(pool.size<pick){
        const n=Math.floor(rng()*max)+1;
        pool.add(n);
      }
      res=[...pool];

    } else if(strategy==="system-wheel"){
      // Take top (pick+2) by score, then wheel-select pick via round-robin offset
      const base=scoresSorted.slice(0,pick+2).map(x=>x.n);
      const off=seed%Math.max(1,base.length);
      const rotated=[...base.slice(off),...base.slice(0,off)];
      res=rotated.slice(0,pick);

    } else if(strategy==="favourite"){
      // Use the most recently saved favourite set, or fall back to score-based
      if(favourites.length>0){
        const last=favourites[favourites.length-1];
        res=last.numbers.slice(0,pick);
      } else {
        res=scoresSorted.slice(0,pick).map(x=>x.n);
      }
    }

    // Legacy strategies kept for saved-prediction compatibility
    else if(strategy==="most-frequent")  res=freqSorted.slice(0,pick).map(x=>x.number);
    else if(strategy==="least-frequent") res=[...freqSorted].reverse().slice(0,pick).map(x=>x.number);
    else if(strategy==="score-based")    res=scoresSorted.slice(0,pick).map(x=>x.n);

    setSugg(res.sort((a,b)=>a-b));
  };

  // Save current suggestion as a named favourite
  const saveFavourite=()=>{
    if(!suggestions.length) return;
    const name=favName.trim()||`Pick ${favourites.length+1}`;
    setFavourites(prev=>[...prev,{id:Date.now(),name,numbers:suggestions,strategy,savedAt:new Date().toISOString()}]);
    setFavName(""); setShowFavInput(false);
  };
  const deleteFavourite=(id)=>setFavourites(prev=>prev.filter(f=>f.id!==id));
  const loadFavourite=(fav)=>{setSugg(fav.numbers);setStrategy("favourite");};

  const reroll=()=>{const s=shuffleSeed+1;setShuffle(s);generateSugg(s);};

  const copyToClipboard=()=>{
    if(!suggestions.length)return;
    const txt=suggestions.join(", ");
    navigator.clipboard.writeText(txt).catch(()=>{const el=document.createElement("textarea");el.value=txt;document.body.appendChild(el);el.select();document.execCommand("copy");document.body.removeChild(el);});
    setClipCopied(true);setTimeout(()=>setClipCopied(false),2000);
  };

  const exportCSV=()=>{
    const h=`draw,${Array.from({length:format.pick},(_,i)=>`n${i+1}`).join(",")}`;
    const r=draws.map((d,i)=>`${i+1},${d.join(",")}`).join("\n");
    const b=new Blob([h+"\n"+r],{type:"text/csv"});
    const u=URL.createObjectURL(b);const a=document.createElement("a");
    a.href=u;a.download="lottery-draws.csv";a.click();URL.revokeObjectURL(u);
  };

  // ── 🧠 Bokamoso Intelligence Engine ─────────────────────────
  // Fully local — no API, no internet required.
  const generateIntelligence=()=>{
    setIntelLoading(true);
    setIntelReport(null);
    // Run synchronously but defer to next tick so UI updates first
    setTimeout(()=>{
      try {
        const report = generateIntelligenceReport({
          lottery,
          draws:           analysisDraws,
          frequency,
          freqSorted,
          hotNumbers,
          coldNumbers,
          topPairs,
          gapAnalysis,
          drawStats,
          scoresSorted,
          streaks,
          recentWindow:    RECENT_WINDOW,
        });
        setIntelReport(report);
      } catch(e) {
        console.error("Intelligence Engine error:", e);
      } finally {
        setIntelLoading(false);
      }
    }, 60);
  };

  // ── Wheel generator ───────────────────────────────────────
  const generateWheel=()=>{
    if(wheelPool.length<format.pick){setWheelMsg(`Select at least ${format.pick} numbers.`);return;}
    setWheelMsg(""); const sorted=[...wheelPool].sort((a,b)=>a-b);
    try {
      let lines;
      if(wheelType==="full"){
        if(wheelPool.length>12){setWheelMsg("Full wheel: reduce pool to ≤12 numbers to avoid too many lines.");return;}
        lines=combinations(sorted,format.pick);
        if(lines.length>100){setWheelMsg(`Full wheel has ${lines.length} lines — showing first 100.`);lines=lines.slice(0,100);}
      } else if(wheelType==="key"){
        if(!wheelKey||!sorted.includes(wheelKey)){setWheelMsg("Select a key number from your pool.");return;}
        const rest=sorted.filter(n=>n!==wheelKey);
        lines=combinations(rest,format.pick-1).map(c=>[wheelKey,...c].sort((a,b)=>a-b));
        if(lines.length>100){setWheelMsg(`Key wheel has ${lines.length} lines — showing first 100.`);lines=lines.slice(0,100);}
      } else {
        if(wheelPool.length>15){setWheelMsg("Abbreviated wheel: reduce pool to ≤15 numbers.");return;}
        lines=abbreviatedWheel(sorted,format.pick);
        setWheelMsg(`Abbreviated wheel: ${lines.length} lines cover all pairs in your pool.`);
      }
      setWheelLines(lines);
    } catch { setWheelMsg("Error generating wheel. Try fewer numbers."); setWheelLines([]); }
  };

  // ── Historical matcher ────────────────────────────────────
  const runMatcher=()=>{
    if(matchPool.length<2)return;
    const res=draws.map((draw,idx)=>{
      const matched=matchPool.filter(n=>draw.includes(n));
      return{draw,idx,matched:matched.length,matchedSet:new Set(matched)};
    }).filter(r=>r.matched>=Math.min(2,matchPool.length)).sort((a,b)=>b.matched-a.matched);
    setMatchResults(res);
  };

  // ── v1.1.0-beta handlers ─────────────────────────────────

  // Switch lottery — load database draws or keep current
  const handleLotteryChange = (newLottery) => {
    setActiveLotteryId(newLottery.id);
    setSugg([]); setPickedNums([]); clearSel();
    setShowLotterySelector(false);
  };

  // Save current suggestion as a prediction to localStorage
  const savePrediction = () => {
    if (!suggestions.length) return;
    const key = `blv-predictions-${activeLotteryId}`;
    try {
      const existing = JSON.parse(localStorage.getItem(key) ?? "[]");
      const pred = {
        id:          Date.now(),
        savedAt:     new Date().toISOString(),
        lotteryId:   activeLotteryId,
        lotteryName: `${lottery.flag} ${lottery.name}`,
        numbers:     suggestions,
        strategy,
        tags:        [],
        note:        "",
      };
      localStorage.setItem(key, JSON.stringify([...existing, pred]));
      setClipCopied(true); setTimeout(() => setClipCopied(false), 2500);
    } catch (e) { console.warn("Could not save prediction", e); }
  };

  // Load historical draws from the built-in database
  const loadFromDatabase = () => {
    const result = loadDatabaseDraws(activeLotteryId);
    if (result.draws.length === 0) {
      setDbImportMsg(result.errors[0] ?? "No database draws found for this lottery.");
    } else {
      setDraws((prev) => mergeDraws(prev, result.draws));
      setDbImportMsg(`Loaded ${result.draws.length} draws from ${result.source}. Duplicates removed automatically.`);
    }
  };

  // PDF export
  const handleExportPDF = async () => {
    setExportLoading("pdf");
    try {
      await exportAnalysisPDF({ lottery, draws, frequency, freqSorted, hotNumbers, coldNumbers, topPairs, suggestions, strategy, drawStats, scoresSorted });
    } catch (e) { console.error("PDF export failed:", e); }
    finally { setExportLoading(""); }
  };

  // Excel export
  const handleExportExcel = async () => {
    setExportLoading("excel");
    try {
      await exportAnalysisExcel({ lottery, draws, frequency, freqSorted, hotNumbers, coldNumbers, topPairs, suggestions, strategy, drawStats, scoresSorted, gapAnalysis });
    } catch (e) { console.error("Excel export failed:", e); }
    finally { setExportLoading(""); }
  };

  // ── Style shortcuts ───────────────────────────────────────
  const tabSt=(id)=>({padding:"7px 15px",borderRadius:7,cursor:"pointer",fontSize:13,whiteSpace:"nowrap",fontWeight:activeTab===id?600:400,background:activeTab===id?t.accentBg:"transparent",color:activeTab===id?t.accent:t.textMuted,border:`1px solid ${activeTab===id?t.accentBorder:"transparent"}`});
  const modeSt=(id)=>({padding:"7px 13px",borderRadius:7,cursor:"pointer",fontSize:13,background:inputMode===id?t.accentBg:t.card,color:inputMode===id?t.accent:t.textMuted,border:`1px solid ${inputMode===id?t.accentBorder:t.cardBorder}`});
  const stratSt=(id)=>({flex:"1 1 130px",padding:"10px 12px",borderRadius:9,cursor:"pointer",textAlign:"left",background:strategy===id?t.accentBg:t.card,color:strategy===id?t.accent:t.textDim,border:`1px solid ${strategy===id?t.accentBorder:t.cardBorder}`});
  const inputSt={background:t.inputBg,border:`1px solid ${t.inputBorder}`,borderRadius:8,color:t.text,outline:"none",fontSize:13,padding:"9px 13px"};
  const btnG  ={padding:"9px 16px",borderRadius:8,cursor:"pointer",fontSize:13,fontWeight:600,background:t.accentBg,border:`1px solid ${t.accentBorder}`,color:t.accent};
  const btnGh ={padding:"8px 13px",borderRadius:8,cursor:"pointer",fontSize:13,background:t.card,border:`1px solid ${t.cardBorder}`,color:t.textDim};
  const twoCol={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14};
  const metricCard=(label,val,sub)=>(
    <div key={label} style={{background:isDark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)",border:`1px solid ${t.cardBorder}`,borderRadius:10,padding:"13px 15px"}}>
      <div style={{fontSize:11,color:t.textMuted,letterSpacing:"0.05em",textTransform:"uppercase",marginBottom:4}}>{label}</div>
      <div style={{fontSize:22,fontWeight:700,color:t.text,lineHeight:1}}>{val}</div>
      {sub&&<div style={{fontSize:12,color:t.textMuted,marginTop:4}}>{sub}</div>}
    </div>
  );

  const rangeKey=ALL_RANGE_KEY.filter(([,l])=>parseInt(l.split("–")[0])<format.max);
  const ChartTip=({active,payload,label})=>{
    if(!active||!payload?.length)return null;
    return <div style={{background:t.tooltipBg,border:`1px solid ${t.cardBorder}`,borderRadius:8,padding:"8px 12px",fontSize:13,boxShadow:"0 4px 16px rgba(0,0,0,0.25)"}}><div style={{color:t.accent,fontWeight:600,marginBottom:4}}>{label}</div>{payload.map((p,i)=><div key={i} style={{color:t.textMuted}}>{p.name}: <span style={{color:t.text,fontWeight:600}}>{p.value}</span></div>)}</div>;
  };

  const TABS=[
    ["frequency","Frequency"],["hotcold","Hot & Cold"],["pairs","Pairs"],
    ["trends","Trends"],["stats","Stats"],["heatmap","Heatmap"],
    ["gaps","Gap Analysis"],["scores","Score Engine"],["intelligence","🧠 Intelligence"],
    ["wheel","Wheel Gen"],["matcher","Matcher"],["history","History"],
  ];

  // ── Render ────────────────────────────────────────────────
  return (
    <div style={{minHeight:"100vh",background:t.bg,color:t.text,fontFamily:"system-ui,-apple-system,sans-serif",paddingBottom:64}}>

      {/* ── v1.1.0 Sub-header: lottery selector + export + nav ── */}
      <div style={{background:t.surface,borderBottom:`1px solid ${t.cardBorder}`,padding:"10px 22px"}}>
        <div style={{maxWidth:1020,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
          {/* Left: lottery + status */}
          <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
            <button onClick={()=>setShowLotterySelector(true)}
              style={{display:"flex",alignItems:"center",gap:8,padding:"6px 12px",borderRadius:8,border:`1px solid ${t.accentBorder}`,background:t.accentBg,cursor:"pointer",color:t.accent,fontSize:13,fontWeight:600}}>
              <span style={{width:8,height:8,borderRadius:"50%",background:lottery.color,display:"inline-block"}}/>
              {lottery.flag} {lottery.name}
              <span style={{fontSize:11,opacity:0.7}}>▾</span>
            </button>
            <p style={{margin:0,fontSize:13,color:t.textMuted}}>
              {draws.length} draws · Pick {format.pick} from 1–{format.max}
              {subsetMode&&<span style={{color:t.accent,marginLeft:8,fontWeight:600}}>· Subset: {analysisDraws.length}</span>}
            </p>
          </div>
          {/* Right: actions */}
          <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
            <button onClick={loadFromDatabase} style={{...btnGh,fontSize:12,padding:"6px 11px"}} title="Load historical draws from built-in database">
              Load DB
            </button>
            <button onClick={handleExportPDF}
              disabled={exportLoading==="pdf"}
              style={{...btnGh,fontSize:12,padding:"6px 11px",opacity:exportLoading==="pdf"?0.6:1}}>
              {exportLoading==="pdf"?"Exporting…":"PDF"}
            </button>
            <button onClick={handleExportExcel}
              disabled={exportLoading==="excel"}
              style={{...btnGh,fontSize:12,padding:"6px 11px",opacity:exportLoading==="excel"?0.6:1}}>
              {exportLoading==="excel"?"Exporting…":"Excel"}
            </button>
            <button onClick={()=>{setDraws(DEFAULT_DRAWS);setSugg([]);setPickedNums([]);clearSel();}} style={{...btnGh,fontSize:12,padding:"6px 11px"}}>Reset</button>
            {navigate&&<button onClick={()=>navigate("predictions")} style={{...btnG,fontSize:12,padding:"6px 11px"}}>My Predictions</button>}
          </div>
        </div>
        {dbImportMsg&&(
          <div style={{maxWidth:1020,margin:"6px auto 0",fontSize:12,color:t.accent,padding:"6px 10px",borderRadius:6,background:t.accentBg,border:`1px solid ${t.accentBorder}`}}>
            {dbImportMsg} <button onClick={()=>setDbImportMsg("")} style={{background:"none",border:"none",color:t.accent,cursor:"pointer",fontSize:14,marginLeft:8,lineHeight:1}}>×</button>
          </div>
        )}
      </div>
      {/* Lottery selector modal */}
      {showLotterySelector&&<LotterySelector current={lottery} onSelect={handleLotteryChange} onClose={()=>setShowLotterySelector(false)} isDark={isDark}/>}

      <div style={{maxWidth:1020,margin:"0 auto",padding:"20px 16px 0",display:"flex",flexDirection:"column",gap:16}}>

        {/* Subset banner */}
        {subsetMode&&(
          <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",padding:"12px 16px",borderRadius:10,background:t.accentBg,border:`1px solid ${t.accentBorder}`}}>
            <div>
              <div style={{fontSize:13,color:t.accent,fontWeight:700,marginBottom:2}}>Subset Analysis Mode</div>
              <div style={{fontSize:13,color:t.textMuted}}>All charts reflect <strong style={{color:t.text}}>{analysisDraws.length} selected draws</strong> out of {draws.length} total. Go to History to adjust.</div>
            </div>
            <button onClick={exitSub} style={{...btnG,marginLeft:"auto",padding:"7px 14px",fontSize:12,whiteSpace:"nowrap"}}>Exit subset mode</button>
          </div>
        )}

        {/* Add Draw */}
        <SectionCard title="Add New Draw" t={t}>
          <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>
            <button style={modeSt("picker")} onClick={()=>{setInputMode("picker");setDrawError("");}}>Ball Picker</button>
            <button style={modeSt("text")}   onClick={()=>{setInputMode("text");setDrawError("");}}>Type Numbers</button>
            <button style={{...btnGh,marginLeft:"auto"}} onClick={()=>{setShowCSV(v=>!v);setDrawError("");}}>
              {showCSV?"Hide CSV":"Paste CSV"}
            </button>
          </div>
          {inputMode==="picker"
            ?<>
              <NumberPickerGrid max={format.max} pick={format.pick} selected={pickedNums} onToggle={togglePick} onClear={()=>setPickedNums([])} t={t}/>
              <div style={{marginTop:12}}>
                <button onClick={addPickerDraw} disabled={pickedNums.length!==format.pick}
                  style={{...btnG,opacity:pickedNums.length!==format.pick?0.45:1,cursor:pickedNums.length!==format.pick?"not-allowed":"pointer"}}>
                  Add Draw ({pickedNums.length}/{format.pick})
                </button>
              </div>
            </>
            :<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              <input value={newDraw} onChange={e=>{setNewDraw(e.target.value);setDrawError("");}} onKeyDown={e=>e.key==="Enter"&&addTextDraw()}
                placeholder={`${format.pick} numbers 1–${format.max}, comma or space separated`} style={{...inputSt,flex:"1 1 260px"}}/>
              <button onClick={addTextDraw} style={btnG}>Add Draw</button>
            </div>
          }
          {drawError&&<div style={{marginTop:8,fontSize:12,color:"#f87171",padding:"6px 10px",background:"rgba(248,113,113,0.08)",borderRadius:6}}>{drawError}</div>}
          {showCSV&&(
            <div style={{marginTop:14,display:"flex",flexDirection:"column",gap:8}}>
              <textarea value={csvText} onChange={e=>{setCsvText(e.target.value);setCsvError("");}}
                placeholder={"One draw per line:\n4,8,11,19,27,33\n2024-01-15, 2,7,15,19,25,30"}
                style={{...inputSt,width:"100%",minHeight:80,resize:"vertical",boxSizing:"border-box"}}/>
              {csvError&&<div style={{fontSize:12,color:"#f87171",padding:"6px 10px",background:"rgba(248,113,113,0.08)",borderRadius:6}}>{csvError}</div>}
              <div style={{display:"flex",gap:8}}>
                <button onClick={applyCSV} style={btnG}>Apply CSV</button>
                <button onClick={()=>{setShowCSV(false);setCsvText("");setCsvError("");}} style={btnGh}>Cancel</button>
              </div>
            </div>
          )}
        </SectionCard>

        {/* ── Number Suggestions ── */}
        <SectionCard title="Number Suggestions" t={t}>

          {/* Pick tab row */}
          {(()=>{
            const PICK_TABS=[
              ["hot-pick",     "🔥 Hot Pick",      "#ef4444", "Numbers hot in recent draws"],
              ["cold-pick",    "❄️ Cold Pick",     "#60a5fa", "Numbers absent recently"],
              ["balanced",     "⚖️ Balanced",      "#4ade80", "Hot + cold blend"],
              ["lucky-feel",   "🍀 Lucky Feel",    "#c084fc", "Seeded random with frequency weight"],
              ["system-wheel", "🎡 System Wheel",  "#e8b84b", "Top-scored rotation wheel"],
              ["favourite",    "⭐ Favourite",     "#fb923c", "Load from your saved favourites"],
            ];
            return (
              <div style={{display:"flex",gap:0,overflowX:"auto",scrollbarWidth:"none",borderBottom:`1px solid ${t.cardBorder}`,marginBottom:14}}>
                {PICK_TABS.map(([id,lbl,color,desc])=>{
                  const active=strategy===id;
                  return (
                    <button key={id}
                      onClick={()=>{setStrategy(id);setSugg([]);setShuffle(0);}}
                      title={desc}
                      style={{
                        display:"flex",flexDirection:"column",alignItems:"center",gap:3,
                        padding:"10px 14px",border:"none",cursor:"pointer",
                        background:active?`${color}18`:"transparent",
                        borderBottom:`2px solid ${active?color:"transparent"}`,
                        color:active?color:t.textMuted,
                        fontWeight:active?700:400,fontSize:13,whiteSpace:"nowrap",
                        transition:"all 0.12s",minWidth:0,flexShrink:0,
                      }}>
                      <span style={{fontSize:14}}>{lbl.split(" ")[0]}</span>
                      <span style={{fontSize:11}}>{lbl.split(" ").slice(1).join(" ")}</span>
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {/* Strategy description */}
          {(()=>{
            const DESCS={
              "hot-pick":     ["🔥","Hot Pick","#ef4444",`Selects the ${format.pick} numbers with the most appearances in recent draws. Best when a cluster of numbers is clearly dominating the window.`],
              "cold-pick":    ["❄️","Cold Pick","#60a5fa",`Selects numbers absent from recent draws, sorted by longest current gap. A contrarian approach — statistically neutral but popular with players.`],
              "balanced":     ["⚖️","Balanced","#4ade80",`Combines hot and cold numbers for a natural spread. Top half from the hot list, bottom half from cold, with score-based fill-in. Re-roll to rotate the fill-in choices.`],
              "lucky-feel":   ["🍀","Lucky Feel","#c084fc",`Seeded random pick weighted by historical frequency. Each Re-roll produces a new deterministic set. A fun, chance-driven option grounded in the data.`],
              "system-wheel": ["🎡","System Wheel","#e8b84b",`Takes the top ${format.pick+2} numbers by composite probability score and rotates through them. Re-roll shifts the rotation offset for a systematic sweep.`],
              "favourite":    ["⭐","Favourite","#fb923c",`Loads your most recently saved favourite set. Save any suggestion as a favourite using the ⭐ button below, then return to it here anytime.`],
            };
            const [icon,name,color,text]=DESCS[strategy]??["🎯",strategy,t.accent,""];
            return (
              <div style={{display:"flex",gap:10,alignItems:"flex-start",padding:"10px 13px",borderRadius:9,background:`${color}0e`,border:`1px solid ${color}28`,marginBottom:14}}>
                <span style={{fontSize:20,flexShrink:0}}>{icon}</span>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color,marginBottom:3}}>{name}</div>
                  <div style={{fontSize:12,color:t.textMuted,lineHeight:1.6}}>{text}</div>
                </div>
              </div>
            );
          })()}

          {/* Favourite selector — shown when Favourite tab active */}
          {strategy==="favourite"&&(
            <div style={{marginBottom:14}}>
              {favourites.length===0?(
                <div style={{fontSize:13,color:t.textMuted,padding:"10px 0"}}>
                  No favourites saved yet. Generate a pick below and click <strong style={{color:t.accent}}>⭐ Save as Favourite</strong>.
                </div>
              ):(
                <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:180,overflowY:"auto"}}>
                  {[...favourites].reverse().map(fav=>(
                    <div key={fav.id} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",borderRadius:8,background:t.card,border:`1px solid ${t.cardBorder}`}}>
                      <span style={{fontSize:12,color:t.accent,fontWeight:700,minWidth:90,flexShrink:0}}>{fav.name}</span>
                      <div style={{display:"flex",gap:3,flex:1,flexWrap:"wrap"}}>
                        {fav.numbers.map(n=>(
                          <div key={n} style={{width:22,height:22,borderRadius:"50%",background:"#e8b84b",color:"#0f1226",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,fontFamily:"monospace"}}>{n}</div>
                        ))}
                      </div>
                      <button onClick={()=>loadFavourite(fav)} style={{...btnG,fontSize:11,padding:"4px 10px",whiteSpace:"nowrap"}}>Load</button>
                      <button onClick={()=>deleteFavourite(fav.id)} style={{background:"none",border:"none",color:t.textMuted,cursor:"pointer",fontSize:16,padding:"0 3px",opacity:0.5}}
                        onMouseEnter={e=>{e.currentTarget.style.opacity="1";e.currentTarget.style.color="#f87171";}}
                        onMouseLeave={e=>{e.currentTarget.style.opacity="0.5";e.currentTarget.style.color=t.textMuted;}}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginBottom:14}}>
            <button onClick={()=>generateSugg()} style={{...btnG,whiteSpace:"nowrap"}}>
              Generate Pick
            </button>
            {["balanced","lucky-feel","system-wheel"].includes(strategy)&&suggestions.length>0&&(
              <button onClick={reroll} style={btnGh} title="Generate a different variation">🔄 Re-roll</button>
            )}
            {suggestions.length>0&&(
              <button onClick={copyToClipboard} style={{...btnGh,color:clipCopied?"#4ade80":t.textDim}}>
                {clipCopied?"✓ Copied":"Copy"}
              </button>
            )}
            {suggestions.length>0&&(
              <button onClick={savePrediction} style={{...btnGh,fontSize:12}} title="Save to My Predictions">
                💾 Save Prediction
              </button>
            )}
            {suggestions.length>0&&(
              showFavInput?(
                <div style={{display:"flex",gap:6,flex:1,minWidth:200}}>
                  <input value={favName} onChange={e=>setFavName(e.target.value)}
                    onKeyDown={e=>e.key==="Enter"&&saveFavourite()}
                    placeholder="Name this favourite…" autoFocus
                    style={{flex:1,padding:"6px 11px",borderRadius:7,border:`1px solid ${t.inputBorder??t.accentBorder}`,background:t.inputBg??t.accentBg,color:t.text,fontSize:12,outline:"none"}}/>
                  <button onClick={saveFavourite} style={{...btnG,fontSize:12,padding:"6px 12px"}}>Save</button>
                  <button onClick={()=>{setShowFavInput(false);setFavName("");}} style={{...btnGh,fontSize:12,padding:"6px 10px"}}>✕</button>
                </div>
              ):(
                <button onClick={()=>setShowFavInput(true)} style={{...btnGh,color:"#fb923c",borderColor:"rgba(251,146,60,0.4)",fontSize:12}} title="Save as favourite">
                  ⭐ Save as Favourite
                </button>
              )
            )}
            {subsetMode&&<span style={{fontSize:12,color:t.accent,fontStyle:"italic",marginLeft:"auto"}}>Subset: {analysisDraws.length} draws</span>}
          </div>

          {/* Ball display */}
          {suggestions.length>0
            ?<>
              <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",padding:"18px 0 14px"}}>
                {suggestions.map(n=>{
                  const isHot=hotNumbers.some(h=>h.number===n);
                  const isCold=coldNumbers.some(c=>c.number===n);
                  const score=probScores[n]?.total??0;
                  const [tag,tc]=isHot?["Hot","#ef4444"]:isCold?["Cold","#60a5fa"]:["Neutral",t.textMuted];
                  return (
                    <div key={n} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                      <Ball n={n} size={54} t={t} onClick={()=>toggleNum(n)} highlight={selNum===n}/>
                      <span style={{fontSize:10,color:t.textMuted}}>{frequency[n]}×</span>
                      <span style={{fontSize:10,color:tc,fontWeight:600}}>{tag}</span>
                      <span style={{fontSize:9,color:t.textMuted}}>score {score}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{padding:"10px 13px",borderRadius:8,background:isDark?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.04)",border:`1px solid ${t.cardBorder}`}}>
                <span style={{fontSize:12,color:t.textMuted,lineHeight:1.6}}>
                  <strong style={{color:t.textDim}}>Disclaimer: </strong>
                  Statistical observations only. Lottery draws are independent random events — past results have no influence over future draws. Play responsibly.
                </span>
              </div>
            </>
            :(
              <div style={{textAlign:"center",padding:"24px 0",color:t.textMuted,fontSize:13}}>
                <div style={{fontSize:32,marginBottom:10}}>
                  {strategy==="hot-pick"?"🔥":strategy==="cold-pick"?"❄️":strategy==="balanced"?"⚖️":strategy==="lucky-feel"?"🍀":strategy==="system-wheel"?"🎡":"⭐"}
                </div>
                Click <strong style={{color:t.accent}}>Generate Pick</strong> to get your {strategy.replace("-"," ")} numbers.
              </div>
            )
          }
        </SectionCard>

        {/* ── v1.1.0: Performance Tracker panel ── */}
        <PerformanceTracker isDark={isDark} lotteryId={activeLotteryId} suggestions={suggestions} t={t}/>

        {/* Tab nav */}
        <div style={{display:"flex",gap:4,overflowX:"auto",paddingBottom:2,scrollbarWidth:"none"}}>
          {TABS.map(([id,l])=><button key={id} onClick={()=>{setActiveTab(id);setSelNum(null);}} style={tabSt(id)}>{l}</button>)}
        </div>

        {/* Inspector */}
        {selNum!==null
          ?<NumberDetailPanel n={selNum} draws={draws} frequency={frequency} streaks={streaks} t={t} onClose={()=>setSelNum(null)}/>
          :<p style={{margin:0,fontSize:12,color:t.textMuted,textAlign:"center"}}>Click any numbered ball to inspect its full draw history.</p>
        }

        {/* ══ Frequency ══ */}
        {activeTab==="frequency"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <SectionCard title={`All numbers — frequency across ${analysisDraws.length} draws`} t={t}>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={freqChart} margin={{top:4,right:4,left:-22,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false}/>
                  <XAxis dataKey="number" tick={{fill:t.textMuted,fontSize:10}} interval={Math.floor(format.max/10)} tickLine={false} axisLine={false}/>
                  <YAxis tick={{fill:t.textMuted,fontSize:11}} tickLine={false} axisLine={false} allowDecimals={false}/>
                  <Tooltip content={<ChartTip/>} cursor={{fill:t.cursorFill}}/>
                  <Bar dataKey="count" name="Times drawn" radius={[2,2,0,0]}>{freqChart.map((e,i)=><Cell key={i} fill={getBallColor(e.number)} fillOpacity={0.82}/>)}</Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{display:"flex",gap:14,flexWrap:"wrap",marginTop:10,justifyContent:"center"}}>
                {rangeKey.map(([c,l])=><span key={l} style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:t.textMuted}}><span style={{width:10,height:10,borderRadius:2,background:c,display:"inline-block"}}/>{l}</span>)}
              </div>
            </SectionCard>
            <div style={twoCol}>
              <SectionCard title="Most drawn" accentRgb="239,68,68" t={t}>
                <p style={{margin:"0 0 10px",fontSize:12,color:t.textMuted}}>Click any ball to inspect its history.</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                  {freqSorted.slice(0,10).map(({number,count})=>(
                    <div key={number} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                      <Ball n={number} badge={count} t={t} onClick={()=>toggleNum(number)} highlight={selNum===number}/>
                      <span style={{fontSize:10,color:t.textMuted}}>{analysisDraws.length?((count/analysisDraws.length)*100).toFixed(0):0}%</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
              <SectionCard title="Least drawn" accentRgb="96,165,250" t={t}>
                <p style={{margin:"0 0 10px",fontSize:12,color:t.textMuted}}>Click any ball to inspect its history.</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                  {[...freqSorted].reverse().slice(0,10).map(({number,count})=>(
                    <div key={number} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                      <Ball n={number} badge={count} faded={count===0} t={t} onClick={()=>toggleNum(number)} highlight={selNum===number}/>
                      <span style={{fontSize:10,color:t.textMuted}}>{analysisDraws.length?((count/analysisDraws.length)*100).toFixed(0):0}%</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {/* ══ Hot & Cold ══ */}
        {activeTab==="hotcold"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={twoCol}>
              <SectionCard title={`Hot — last ${Math.min(RECENT_WINDOW,analysisDraws.length)} draws`} accentRgb="239,68,68" t={t}>
                {!hotNumbers.length?<p style={{margin:0,color:t.textMuted,fontSize:13}}>Not enough data.</p>
                  :<div style={{display:"flex",flexWrap:"wrap",gap:8}}>{hotNumbers.map(({number,count})=><Ball key={number} n={number} badge={`${count}×`} t={t} onClick={()=>toggleNum(number)} highlight={selNum===number}/>)}</div>}
              </SectionCard>
              <SectionCard title={`Cold — absent from last ${Math.min(RECENT_WINDOW,analysisDraws.length)} draws`} accentRgb="96,165,250" t={t}>
                {!coldNumbers.length?<p style={{margin:0,color:t.textMuted,fontSize:13}}>All numbers appeared recently.</p>
                  :<div style={{display:"flex",flexWrap:"wrap",gap:8}}>{coldNumbers.map(({number,total,streak})=>(
                    <div key={number} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                      <Ball n={number} faded badge={total} t={t} onClick={()=>toggleNum(number)} highlight={selNum===number}/>
                      <span style={{fontSize:10,color:t.textMuted}}>{streak===Infinity?"never":streak===0?"last":`−${streak}`}</span>
                    </div>))}</div>}
              </SectionCard>
            </div>
            <SectionCard title={`Appearance count in last ${Math.min(RECENT_WINDOW,analysisDraws.length)} draws`} t={t}>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={Array.from({length:format.max},(_,i)=>({number:i+1,count:recentFreqMap[i+1]||0}))} margin={{top:4,right:4,left:-22,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false}/>
                  <XAxis dataKey="number" tick={{fill:t.textMuted,fontSize:10}} interval={Math.floor(format.max/10)} tickLine={false} axisLine={false}/>
                  <YAxis tick={{fill:t.textMuted,fontSize:11}} tickLine={false} axisLine={false} allowDecimals={false}/>
                  <Tooltip content={<ChartTip/>} cursor={{fill:t.cursorFill}}/>
                  <Bar dataKey="count" name="Recent appearances" radius={[2,2,0,0]}>
                    {Array.from({length:format.max},(_,i)=>i+1).map((n,i)=><Cell key={i} fill={(recentFreqMap[n]||0)===0?"#60a5fa":hotNumbers.some(h=>h.number===n)?"#ef4444":"#e8b84b"} fillOpacity={0.75}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div style={{display:"flex",gap:14,marginTop:8,flexWrap:"wrap"}}>
                {[["#ef4444","Hot"],["#e8b84b","Appeared"],["#60a5fa","Cold (absent)"]].map(([c,l])=><span key={l} style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:t.textMuted}}><span style={{width:10,height:10,borderRadius:2,background:c,display:"inline-block"}}/>{l}</span>)}
              </div>
            </SectionCard>
          </div>
        )}

        {/* ══ Pairs ══ */}
        {activeTab==="pairs"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <SectionCard title={`Top co-occurring pairs across ${analysisDraws.length} draws`} t={t}>
              {!topPairs.length?<p style={{color:t.textMuted,fontSize:13,margin:0}}>Add more draws to see pair analysis.</p>
                :<div style={{display:"flex",flexDirection:"column",gap:9}}>
                  {topPairs.map(({a,b,count},i)=>(
                    <div key={`${a}-${b}`} style={{display:"flex",alignItems:"center",gap:10}}>
                      <span style={{fontSize:12,color:t.textMuted,width:22,textAlign:"right",flexShrink:0}}>#{i+1}</span>
                      <Ball n={a} size={30} t={t} onClick={()=>toggleNum(a)} highlight={selNum===a}/>
                      <Ball n={b} size={30} t={t} onClick={()=>toggleNum(b)} highlight={selNum===b}/>
                      <div style={{flex:1,height:6,background:t.trackBg,borderRadius:4,overflow:"hidden"}}>
                        <div style={{height:"100%",borderRadius:4,background:i<3?t.accent:`${t.accent}66`,width:`${Math.round((count/topPairs[0].count)*100)}%`}}/>
                      </div>
                      <span style={{fontSize:13,fontWeight:600,color:i<3?t.accent:t.textDim,minWidth:32,textAlign:"right"}}>{count}×</span>
                    </div>
                  ))}
                </div>}
            </SectionCard>
            {heatmapNums.length>=4&&(
              <SectionCard title={`Pair heatmap — top ${heatmapNums.length} most frequent numbers`} t={t}>
                <p style={{margin:"0 0 14px",fontSize:13,color:t.textMuted}}>Color intensity shows how often each pair appeared together. Hover for count.</p>
                <PairHeatmap nums={heatmapNums} pairMap={pairMap} t={t}/>
              </SectionCard>
            )}
          </div>
        )}

        {/* ══ Trends ══ */}
        {activeTab==="trends"&&(
          <SectionCard title="Top 5 numbers — frequency over time" t={t}>
            <div style={{display:"flex",flexWrap:"wrap",gap:10,marginBottom:14}}>
              {top5Nums.map((n,i)=>(
                <span key={n} style={{display:"flex",alignItems:"center",gap:5,fontSize:13,color:t.textDim}}>
                  <span style={{width:10,height:10,borderRadius:2,background:TREND_COLORS[i],display:"inline-block"}}/>#{n} ({frequency[n]}× total)
                </span>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trendData} margin={{top:4,right:16,left:-22,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke}/>
                <XAxis dataKey="label" tick={{fill:t.textMuted,fontSize:11}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fill:t.textMuted,fontSize:11}} tickLine={false} axisLine={false} allowDecimals={false}/>
                <Tooltip content={<ChartTip/>}/>
                {top5Nums.map((n,i)=><Line key={n} type="monotone" dataKey={`n${n}`} name={`#${n}`} stroke={TREND_COLORS[i]} strokeWidth={2} dot={{r:3,fill:TREND_COLORS[i],strokeWidth:0}} activeDot={{r:5}}/>)}
              </LineChart>
            </ResponsiveContainer>
          </SectionCard>
        )}

        {/* ══ Stats ══ */}
        {activeTab==="stats"&&(
          drawStats?(
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10}}>
                {metricCard("Avg Draw Sum",drawStats.avg)}
                {metricCard("Min Sum",drawStats.minS)}
                {metricCard("Max Sum",drawStats.maxS)}
                {metricCard("With Consecutive",`${drawStats.withConsec}`,`of ${analysisDraws.length} draws`)}
              </div>
              <div style={twoCol}>
                <SectionCard title="Draw sum distribution" t={t}>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={drawStats.sumBuckets} margin={{top:4,right:4,left:-22,bottom:0}}>
                      <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false}/>
                      <XAxis dataKey="label" tick={{fill:t.textMuted,fontSize:10}} tickLine={false} axisLine={false}/>
                      <YAxis tick={{fill:t.textMuted,fontSize:11}} tickLine={false} axisLine={false} allowDecimals={false}/>
                      <Tooltip content={<ChartTip/>} cursor={{fill:t.cursorFill}}/>
                      <Bar dataKey="count" name="Draws" fill={t.accent} fillOpacity={0.78} radius={[3,3,0,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                  <p style={{margin:"8px 0 0",fontSize:12,color:t.textMuted}}>Avg: {drawStats.avg} · Range: {drawStats.minS}–{drawStats.maxS}</p>
                </SectionCard>
                <SectionCard title="Odd / Even split per draw" t={t}>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={drawStats.oddData} margin={{top:4,right:4,left:-22,bottom:0}}>
                      <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false}/>
                      <XAxis dataKey="label" tick={{fill:t.textMuted,fontSize:10}} tickLine={false} axisLine={false}/>
                      <YAxis tick={{fill:t.textMuted,fontSize:11}} tickLine={false} axisLine={false} allowDecimals={false}/>
                      <Tooltip content={<ChartTip/>} cursor={{fill:t.cursorFill}}/>
                      <Bar dataKey="count" name="Draws" fill="#60a5fa" fillOpacity={0.78} radius={[3,3,0,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                  <p style={{margin:"8px 0 0",fontSize:12,color:t.textMuted}}>O=odd, E=even numbers per draw</p>
                </SectionCard>
              </div>
              {drawStats.topConsec.length>0&&(
                <SectionCard title="Most common consecutive pairs" t={t}>
                  <p style={{margin:"0 0 12px",fontSize:13,color:t.textMuted}}>Pairs that appear in the same draw exactly 1 apart.</p>
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    {drawStats.topConsec.map(({a,b,count},i)=>(
                      <div key={`${a}-${b}`} style={{display:"flex",alignItems:"center",gap:10}}>
                        <span style={{fontSize:12,color:t.textMuted,width:22,textAlign:"right",flexShrink:0}}>#{i+1}</span>
                        <Ball n={a} size={28} t={t} onClick={()=>toggleNum(a)} highlight={selNum===a}/>
                        <Ball n={b} size={28} t={t} onClick={()=>toggleNum(b)} highlight={selNum===b}/>
                        <div style={{flex:1,height:5,background:t.trackBg,borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",borderRadius:3,background:"#4ade80",width:`${Math.round((count/drawStats.topConsec[0].count)*100)}%`}}/></div>
                        <span style={{fontSize:13,fontWeight:600,color:t.textDim,minWidth:32,textAlign:"right"}}>{count}×</span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              )}
            </div>
          ):<SectionCard t={t}><p style={{margin:0,color:t.textMuted}}>No draws loaded.</p></SectionCard>
        )}

        {/* ══ Heatmap ══ */}
        {activeTab==="heatmap"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <SectionCard title="Number Frequency Grid" t={t}>
              <p style={{margin:"0 0 14px",fontSize:13,color:t.textMuted}}>Each cell shows a number colored by draw frequency. Darker = more frequent. Click to inspect.</p>
              {(()=>{
                const maxF=Math.max(...Object.values(frequency),1);
                const cols=format.max<=49?7:10;
                return (
                  <div style={{display:"grid",gridTemplateColumns:`repeat(${cols},1fr)`,gap:5}}>
                    {Array.from({length:format.max},(_,i)=>i+1).map(n=>{
                      const cnt=frequency[n], intensity=cnt/maxF;
                      const bg=cnt===0?(isDark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.05)"):t.heatFn(intensity);
                      const textCol=intensity>0.55?"#000":t.text;
                      return (
                        <div key={n} onClick={()=>toggleNum(n)} style={{background:bg,border:`1px solid ${selNum===n?t.accentBorder:isDark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.07)"}`,borderRadius:8,padding:"6px 4px",textAlign:"center",cursor:"pointer",outline:selNum===n?`2px solid ${t.accent}`:"none",outlineOffset:1}}>
                          <div style={{fontSize:13,fontWeight:700,color:textCol,lineHeight:1}}>{n}</div>
                          <div style={{fontSize:10,color:intensity>0.55?"rgba(0,0,0,0.65)":t.textMuted,marginTop:2}}>{cnt}×</div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
              <div style={{marginTop:12,display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:11,color:t.textMuted}}>None</span>
                {[0.05,0.2,0.4,0.6,0.8,1].map(v=><div key={v} style={{width:20,height:12,borderRadius:2,background:v===0.05?(isDark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.05)"):t.heatFn(v)}}/>)}
                <span style={{fontSize:11,color:t.textMuted}}>Most frequent</span>
              </div>
            </SectionCard>
            <SectionCard title="Position frequency — which numbers tend to land in each sorted position" t={t}>
              <p style={{margin:"0 0 14px",fontSize:13,color:t.textMuted}}>Each column shows the top 5 numbers for that position when a draw is sorted ascending.</p>
              {analysisDraws.length===0?<p style={{color:t.textMuted,margin:0,fontSize:13}}>No draws loaded.</p>:(
                <div style={{display:"flex",gap:10,overflowX:"auto"}}>
                  {posFreq.map((top,pos)=>(
                    <div key={pos} style={{minWidth:70,flex:1}}>
                      <div style={{fontSize:11,fontWeight:700,color:t.accent,marginBottom:8,textAlign:"center"}}>Pos {pos+1}</div>
                      {top.map(({n,c})=>(
                        <div key={n} style={{display:"flex",alignItems:"center",gap:5,marginBottom:5}}>
                          <Ball n={n} size={24} t={t} onClick={()=>toggleNum(n)} highlight={selNum===n}/>
                          <div style={{flex:1,height:5,background:t.trackBg,borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",background:getBallColor(n),borderRadius:2,width:`${(c/(top[0]?.c||1))*100}%`,opacity:0.8}}/></div>
                          <span style={{fontSize:10,color:t.textMuted,minWidth:20}}>{c}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
        )}

        {/* ══ Gap Analysis ══ */}
        {activeTab==="gaps"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <SectionCard title="Gap Analysis — draws between each number's appearances" t={t}>
              <p style={{margin:"0 0 14px",fontSize:13,color:t.textMuted}}>
                "Current gap" = draws since this number last appeared. A high ratio of current/average gap suggests the number may be overdue (statistically).
              </p>
              <div style={{display:"flex",flexDirection:"column",gap:0,maxHeight:460,overflowY:"auto"}}>
                <div style={{display:"grid",gridTemplateColumns:"40px 1fr 70px 70px 70px 80px",gap:8,padding:"8px 10px",background:isDark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)",borderRadius:8,fontSize:11,fontWeight:600,color:t.textMuted,marginBottom:4,position:"sticky",top:0}}>
                  <div>#</div><div>Overdue bar</div><div>Seen</div><div>Avg gap</div><div>Max gap</div><div>Current gap</div>
                </div>
                {(()=>{
                  const maxRatio=Math.max(...Array.from({length:format.max},(_,i)=>{const g=gapAnalysis[i+1];return g.avgGap?g.currentGap/g.avgGap:g.count===0?3:0;}),1);
                  return Array.from({length:format.max},(_,i)=>i+1).map(n=>{
                    const g=gapAnalysis[n];
                    const ratio=g.avgGap?g.currentGap/g.avgGap:g.count===0?3:0;
                    const barW=Math.min(100,(ratio/Math.max(maxRatio,1))*100);
                    const barCol=ratio>=2?"#ef4444":ratio>=1?"#e8b84b":"#60a5fa";
                    const overdueLbl=ratio>=2?"Overdue":ratio>=1?"Neutral":"Recent";
                    return (
                      <div key={n} style={{display:"grid",gridTemplateColumns:"40px 1fr 70px 70px 70px 80px",gap:8,padding:"6px 10px",borderBottom:`1px solid ${t.rowBorder}`,alignItems:"center"}}>
                        <Ball n={n} size={26} t={t} onClick={()=>toggleNum(n)} highlight={selNum===n}/>
                        <div>
                          <div style={{display:"flex",alignItems:"center",gap:6}}>
                            <div style={{flex:1,height:6,background:t.trackBg,borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",borderRadius:3,background:barCol,width:`${barW}%`,opacity:0.8}}/></div>
                            <span style={{fontSize:10,color:barCol,fontWeight:600,minWidth:46}}>{overdueLbl}</span>
                          </div>
                        </div>
                        <span style={{fontSize:12,color:t.textDim}}>{g.count}×</span>
                        <span style={{fontSize:12,color:t.textDim}}>{g.avgGap??"-"}</span>
                        <span style={{fontSize:12,color:t.textDim}}>{g.maxGap??"-"}</span>
                        <span style={{fontSize:12,fontWeight:600,color:ratio>=2?"#ef4444":ratio>=1?t.accent:"#60a5fa"}}>{g.currentGap}</span>
                      </div>
                    );
                  });
                })()}
              </div>
              <div style={{display:"flex",gap:14,marginTop:10,flexWrap:"wrap"}}>
                {[["#ef4444","Overdue (current > 2× avg)"],["#e8b84b","Neutral (1–2× avg)"],["#60a5fa","Recent (< avg)"]].map(([c,l])=><span key={l} style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:t.textMuted}}><span style={{width:10,height:10,borderRadius:2,background:c,display:"inline-block"}}/>{l}</span>)}
              </div>
            </SectionCard>
          </div>
        )}

        {/* ══ Score Engine ══ */}
        {activeTab==="scores"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <SectionCard title="Probability Score Engine" t={t}>
              <p style={{margin:"0 0 4px",fontSize:13,color:t.textMuted}}>Composite score (0–100) combining four weighted signals:</p>
              <div style={{display:"flex",gap:16,flexWrap:"wrap",marginBottom:16,fontSize:12,color:t.textMuted}}>
                <span><span style={{color:t.accent,fontWeight:600}}>30%</span> Overall frequency</span>
                <span><span style={{color:"#60a5fa",fontWeight:600}}>25%</span> Recent activity</span>
                <span><span style={{color:"#ef4444",fontWeight:600}}>25%</span> Gap / due factor</span>
                <span><span style={{color:"#4ade80",fontWeight:600}}>20%</span> Pair affinity</span>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:480,overflowY:"auto"}}>
                {scoresSorted.slice(0,format.max).map(({n,total,freq,recency,due,pair},rank)=>(
                  <div key={n} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 8px",borderRadius:8,background:rank<format.pick?(isDark?"rgba(232,184,75,0.07)":"rgba(160,114,0,0.06)"):"transparent",border:`1px solid ${rank<format.pick?t.accentBorder:"transparent"}`}}>
                    <span style={{fontSize:12,color:rank<format.pick?t.accent:t.textMuted,width:22,textAlign:"right",flexShrink:0,fontWeight:rank<format.pick?700:400}}>#{rank+1}</span>
                    <Ball n={n} size={30} t={t} onClick={()=>toggleNum(n)} highlight={selNum===n}/>
                    <div style={{flex:1}}>
                      <div style={{display:"flex",gap:2,marginBottom:3}}>
                        {[{v:freq,c:t.accent},{v:recency,c:"#60a5fa"},{v:due,c:"#ef4444"},{v:pair,c:"#4ade80"}].map(({v,c},i)=>(
                          <div key={i} style={{height:5,borderRadius:2,background:c,width:`${v}%`,opacity:0.75,flex:"none",maxWidth:`${v}%`,transition:"width 0.3s"}}/>
                        ))}
                      </div>
                      <div style={{height:5,background:t.trackBg,borderRadius:2,overflow:"hidden",marginTop:2}}>
                        <div style={{height:"100%",background:rank<format.pick?t.accent:t.textMuted,borderRadius:2,width:`${total}%`,opacity:0.9}}/>
                      </div>
                    </div>
                    <span style={{fontSize:14,fontWeight:700,color:rank<format.pick?t.accent:t.textDim,minWidth:34,textAlign:"right"}}>{total}</span>
                  </div>
                ))}
              </div>
              <p style={{margin:"12px 0 0",fontSize:12,color:t.textMuted}}>Gold rows = top {format.pick} numbers by score (suggested pick). Score bars: <span style={{color:t.accent}}>frequency</span> · <span style={{color:"#60a5fa"}}>recency</span> · <span style={{color:"#ef4444"}}>due factor</span> · <span style={{color:"#4ade80"}}>pair affinity</span></p>
            </SectionCard>

            <SectionCard title="Score distribution — all numbers" t={t}>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={scoresSorted.map(s=>({number:s.n,score:s.total}))} margin={{top:4,right:4,left:-22,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.gridStroke} vertical={false}/>
                  <XAxis dataKey="number" tick={{fill:t.textMuted,fontSize:10}} interval={Math.floor(format.max/10)} tickLine={false} axisLine={false}/>
                  <YAxis tick={{fill:t.textMuted,fontSize:11}} tickLine={false} axisLine={false} allowDecimals={false} domain={[0,100]}/>
                  <Tooltip content={<ChartTip/>} cursor={{fill:t.cursorFill}}/>
                  <Bar dataKey="score" name="Score" radius={[2,2,0,0]}>
                    {scoresSorted.map((s,i)=><Cell key={i} fill={i<format.pick?t.scoreBar:getBallColor(s.n)} fillOpacity={i<format.pick?0.9:0.5}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </SectionCard>
          </div>
        )}

        {/* ══ 🧠 Bokamoso Intelligence ══ */}
        {activeTab==="intelligence"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <SectionCard title="🧠 Bokamoso Intelligence" t={t}>
              <p style={{margin:"0 0 4px",fontSize:13,color:t.textMuted,lineHeight:1.6}}>
                A fully local intelligence engine — no internet connection or external API required.
                Analyses your draw data across 8 statistical dimensions and generates a structured report with a confidence index, pattern insights, and a strategy recommendation.
              </p>
              {subsetMode&&(
                <div style={{margin:"8px 0",fontSize:12,color:t.accent,padding:"5px 10px",borderRadius:6,background:t.accentBg,border:`1px solid ${t.accentBorder}`,display:"inline-block"}}>
                  Subset mode active — report will analyse {analysisDraws.length} selected draws
                </div>
              )}
              <div style={{display:"flex",gap:8,margin:"14px 0",flexWrap:"wrap",alignItems:"center"}}>
                <button
                  onClick={generateIntelligence}
                  disabled={intelLoading||analysisDraws.length<3}
                  style={{...btnG,opacity:(intelLoading||analysisDraws.length<3)?0.6:1,cursor:(intelLoading||analysisDraws.length<3)?"not-allowed":"pointer",fontWeight:700}}
                >
                  {intelLoading?"Generating report…":"Generate Intelligence Report"}
                </button>
                {intelReport&&!intelLoading&&(
                  <button onClick={()=>setIntelReport(null)} style={btnGh}>Clear Report</button>
                )}
                {analysisDraws.length<3&&(
                  <span style={{fontSize:12,color:"#f87171"}}>Need at least 3 draws to generate a report.</span>
                )}
              </div>
              {intelLoading&&(
                <div style={{display:"flex",alignItems:"center",gap:10,color:t.textMuted,fontSize:13,padding:"12px 0"}}>
                  <div style={{width:16,height:16,border:`2px solid ${t.accentBorder}`,borderTopColor:t.accent,borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>
                  <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                  Analysing {analysisDraws.length} draws across 8 dimensions…
                </div>
              )}
              {!intelReport&&!intelLoading&&(
                <div style={{padding:"28px",textAlign:"center",color:t.textMuted,fontSize:13,borderRadius:10,border:`1px dashed ${t.cardBorder}`}}>
                  <div style={{fontSize:32,marginBottom:10}}>🧠</div>
                  <div style={{fontWeight:600,color:t.textDim,marginBottom:6}}>Local Intelligence Engine</div>
                  <div>Click <strong style={{color:t.accent}}>Generate Intelligence Report</strong> to analyse your {analysisDraws.length} draws.</div>
                  <div style={{marginTop:4,fontSize:12}}>No internet connection required. All analysis runs in your browser.</div>
                </div>
              )}
            </SectionCard>
            {intelReport&&!intelLoading&&(
              <IntelligenceReport report={intelReport} t={t} onClose={()=>setIntelReport(null)}/>
            )}
          </div>
        )}

        {/* ══ Wheel Generator ══ */}
        {activeTab==="wheel"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <SectionCard title="Lottery Wheel Generator" t={t}>
              <p style={{margin:"0 0 14px",fontSize:13,color:t.textMuted}}>
                Select a pool of numbers, choose a wheel type, and generate combinations that provide systematic coverage.
              </p>
              <div style={{marginBottom:12}}>
                <div style={{fontSize:13,fontWeight:600,color:t.textDim,marginBottom:8}}>1. Select your pool ({wheelPool.length} selected — min {format.pick}, max 15)</div>
                <MiniPickerGrid max={format.max} selected={wheelPool} onToggle={n=>setWheelPool(prev=>prev.includes(n)?prev.filter(x=>x!==n):[...prev,n])} t={t} cap={15}/>
                {wheelPool.length>0&&<button onClick={()=>{setWheelPool([]);setWheelLines([]);setWheelKey(null);}} style={{...btnGh,marginTop:8,fontSize:12,padding:"5px 10px"}}>Clear pool</button>}
              </div>
              <div style={{marginBottom:12}}>
                <div style={{fontSize:13,fontWeight:600,color:t.textDim,marginBottom:8}}>2. Choose wheel type</div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {[["full","Full Wheel","Every possible combination from your pool"],["key","Key Number","One number appears in every line"],["abbreviated","Abbreviated","Minimum lines to cover all pairs"]].map(([id,lbl,desc])=>(
                    <button key={id} onClick={()=>{setWheelType(id);setWheelLines([]);setWheelMsg("");}} style={{...stratSt(id),flex:"1 1 160px"}}>
                      <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>{lbl}</div>
                      <div style={{fontSize:11,color:wheelType===id?`${t.accent}99`:t.textMuted}}>{desc}</div>
                    </button>
                  ))}
                </div>
              </div>
              {wheelType==="key"&&wheelPool.length>0&&(
                <div style={{marginBottom:12}}>
                  <div style={{fontSize:13,fontWeight:600,color:t.textDim,marginBottom:8}}>3. Pick your key number</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                    {wheelPool.sort((a,b)=>a-b).map(n=>(
                      <div key={n} onClick={()=>setWheelKey(prev=>prev===n?null:n)} style={{cursor:"pointer"}}>
                        <Ball n={n} size={34} t={t} highlight={wheelKey===n}/>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={generateWheel} style={{...btnG,marginBottom:12}}>Generate Wheel</button>
              {wheelMsg&&<div style={{marginBottom:10,fontSize:12,padding:"6px 10px",borderRadius:6,background:wheelMsg.includes("Error")||wheelMsg.includes("reduce")?"rgba(248,113,113,0.08)":t.accentBg,color:wheelMsg.includes("Error")||wheelMsg.includes("reduce")?"#f87171":t.accent,border:`1px solid ${wheelMsg.includes("Error")||wheelMsg.includes("reduce")?"rgba(248,113,113,0.3)":t.accentBorder}`}}>{wheelMsg}</div>}
              {wheelLines.length>0&&(
                <>
                  <div style={{fontSize:13,fontWeight:600,color:t.textDim,marginBottom:8}}>{wheelLines.length} line{wheelLines.length!==1?"s":""} generated</div>
                  <div style={{display:"flex",flexDirection:"column",gap:5,maxHeight:380,overflowY:"auto"}}>
                    {wheelLines.map((line,i)=>(
                      <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",borderRadius:8,border:`1px solid ${t.rowBorder}`}}>
                        <span style={{fontSize:11,color:t.textMuted,minWidth:28,flexShrink:0}}>#{i+1}</span>
                        <div style={{display:"flex",gap:4}}>{line.map(n=><Ball key={n} n={n} size={28} t={t} onClick={()=>toggleNum(n)} highlight={selNum===n}/>)}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </SectionCard>
          </div>
        )}

        {/* ══ Historical Matcher ══ */}
        {activeTab==="matcher"&&(
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <SectionCard title="Historical Match Checker" t={t}>
              <p style={{margin:"0 0 14px",fontSize:13,color:t.textMuted}}>
                Enter any set of numbers to see how many of your historical draws they would have partially matched.
              </p>
              <div style={{marginBottom:12}}>
                <div style={{fontSize:13,fontWeight:600,color:t.textDim,marginBottom:8}}>Select numbers to check ({matchPool.length} selected)</div>
                <MiniPickerGrid max={format.max} selected={matchPool} onToggle={n=>setMatchPool(prev=>prev.includes(n)?prev.filter(x=>x!==n):[...prev,n])} t={t}/>
              </div>
              <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                <button onClick={runMatcher} disabled={matchPool.length<2} style={{...btnG,opacity:matchPool.length<2?0.45:1,cursor:matchPool.length<2?"not-allowed":"pointer"}}>Check Matches</button>
                <button onClick={()=>{setMatchPool([]);setMatchResults(null);}} style={btnGh}>Clear</button>
              </div>
              {matchPool.length>0&&(
                <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:12}}>
                  {[...matchPool].sort((a,b)=>a-b).map(n=><Ball key={n} n={n} size={32} t={t} onClick={()=>setMatchPool(prev=>prev.filter(x=>x!==n))}/>)}
                  <span style={{fontSize:12,color:t.textMuted,alignSelf:"center",marginLeft:4}}>Click a ball to remove it</span>
                </div>
              )}
              {matchResults!==null&&(
                matchResults.length===0
                  ?<p style={{color:t.textMuted,fontSize:13}}>No draws matched 2 or more of your numbers.</p>
                  :<>
                    <div style={{display:"flex",gap:16,flexWrap:"wrap",marginBottom:12}}>
                      {[format.pick,format.pick-1,format.pick-2,3,2].filter(m=>m>=2&&m<=format.pick).map(m=>{
                        const cnt=matchResults.filter(r=>r.matched===m).length;
                        if(!cnt)return null;
                        return <div key={m} style={{textAlign:"center"}}><div style={{fontSize:20,fontWeight:700,color:m===format.pick?"#ffd700":m>=format.pick-1?"#ef4444":m>=format.pick-2?"#60a5fa":t.textDim}}>{cnt}</div><div style={{fontSize:11,color:t.textMuted}}>{m} match{m!==1?"es":""}</div></div>;
                      })}
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:400,overflowY:"auto"}}>
                      {matchResults.map(({draw,idx,matched,matchedSet})=>(
                        <div key={idx} style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",padding:"8px 10px",borderRadius:8,background:matched===format.pick?"rgba(255,215,0,0.08)":matched>=format.pick-1?"rgba(239,68,68,0.06)":"rgba(255,255,255,0.03)",border:`1px solid ${matched===format.pick?"rgba(255,215,0,0.3)":matched>=format.pick-1?"rgba(239,68,68,0.2)":t.rowBorder}`}}>
                          <span style={{fontSize:12,color:t.textMuted,minWidth:58,flexShrink:0}}>Draw {idx+1}</span>
                          <div style={{display:"flex",gap:4}}>{draw.map(n=><Ball key={n} n={n} size={26} t={t} highlight={matchedSet.has(n)} onClick={()=>toggleNum(n)}/>)}</div>
                          <span style={{fontSize:12,fontWeight:700,color:matched===format.pick?"#ffd700":matched>=format.pick-1?"#ef4444":"#60a5fa",marginLeft:"auto",whiteSpace:"nowrap"}}>{matched}/{matchPool.length} match</span>
                        </div>
                      ))}
                    </div>
                  </>
              )}
            </SectionCard>
          </div>
        )}

        {/* ══ History ══ */}
        {activeTab==="history"&&(
          <SectionCard title={`Draw History (${draws.length})`} t={t}>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginBottom:14,paddingBottom:14,borderBottom:`1px solid ${t.rowBorder}`}}>
              <button onClick={selectAll} style={btnGh}>Select All</button>
              {selIdxs.size>0&&<>
                <button onClick={()=>setSelIdxs(new Set())} style={btnGh}>Deselect ({selIdxs.size})</button>
                <button onClick={activateSub} style={{...btnG,whiteSpace:"nowrap"}}>Analyse {selIdxs.size} draw{selIdxs.size!==1?"s":""}</button>
              </>}
              {subsetMode&&<button onClick={exitSub} style={{...btnGh,color:t.accent}}>Exit subset mode</button>}
              <button onClick={exportCSV} style={{...btnGh,marginLeft:"auto"}} title="Download all draws as CSV">Export CSV</button>
            </div>
            {draws.length===0
              ?<p style={{margin:0,color:t.textMuted,fontSize:13}}>No draws yet. Add some above.</p>
              :<div style={{display:"flex",flexDirection:"column",gap:4}}>
                {[...draws].reverse().map((draw,i)=>{
                  const ri=draws.length-1-i, isSel=selIdxs.has(ri);
                  return (
                    <div key={ri} style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",padding:"7px 8px",borderRadius:8,background:isSel?t.selRow:"transparent",border:`1px solid ${isSel?t.selRowBorder:"transparent"}`,transition:"background 0.12s"}}>
                      <input type="checkbox" checked={isSel} onChange={()=>toggleSel(ri)} style={{cursor:"pointer",width:15,height:15,accentColor:t.accent,flexShrink:0}}/>
                      <span style={{fontSize:12,color:t.textMuted,minWidth:54,flexShrink:0}}>Draw {ri+1}</span>
                      <div style={{display:"flex",gap:4,flex:1,flexWrap:"wrap"}}>
                        {draw.map(n=><Ball key={n} n={n} size={28} t={t} onClick={()=>toggleNum(n)} highlight={selNum===n}/>)}
                      </div>
                      {subsetMode&&isSel&&<span style={{fontSize:10,color:t.accent,fontWeight:600,whiteSpace:"nowrap"}}>In analysis</span>}
                      <button onClick={()=>removeDraw(ri)} title="Delete this draw"
                        onMouseEnter={e=>{e.currentTarget.style.opacity="1";e.currentTarget.style.color="#f87171";}}
                        onMouseLeave={e=>{e.currentTarget.style.opacity="0.4";e.currentTarget.style.color=t.textMuted;}}
                        style={{background:"none",border:"none",color:t.textMuted,cursor:"pointer",fontSize:18,padding:"0 4px",lineHeight:1,opacity:0.4,flexShrink:0,transition:"opacity 0.1s,color 0.1s"}}>×</button>
                    </div>
                  );
                })}
              </div>
            }
          </SectionCard>
        )}

      </div>
    </div>
  );
}
