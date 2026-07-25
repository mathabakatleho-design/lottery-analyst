import { useState } from "react";
import { useLocalStorage }  from "./hooks/useLocalStorage";
import { getLottery }       from "./data/lotteries";
import Header               from "./components/Header";
import Footer               from "./components/Footer";
import LandingPage          from "./components/LandingPage";
import AboutPage            from "./components/AboutPage";
import DisclaimerPage       from "./components/DisclaimerPage";
import PredictionManager    from "./components/PredictionManager";
import LotteryDashboard     from "./lottery-analyst";
import FootballAnalysis     from "./components/FootballAnalysis";

export default function App() {
  const [page,    setPage]    = useState("landing");
  const [isDark,  setIsDark]  = useState(true);

  // Active lottery persisted globally so all pages share it
  const [lotteryId, setLotteryId] = useLocalStorage("blv-active-lottery", "sa-lotto");
  const lottery = getLottery(lotteryId);

  const navigate = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Pages that do NOT show the Footer (full-screen tools)
  const noFooter = ["dashboard", "predictions", "football"];

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header
        page={page}
        navigate={navigate}
        isDark={isDark}
        setIsDark={setIsDark}
      />

      <main style={{ flex: 1 }}>
        {page === "landing" && (
          <LandingPage navigate={navigate} isDark={isDark} />
        )}

        {page === "dashboard" && (
          <LotteryDashboard
            isDark={isDark}
            setIsDark={setIsDark}
            navigate={navigate}
            lotteryId={lotteryId}
            setLotteryId={setLotteryId}
          />
        )}

        {page === "predictions" && (
          <PredictionManager
            isDark={isDark}
            lotteryId={lotteryId}
            lotteryName={`${lottery.flag} ${lottery.name}`}
            lotteryPick={lottery.pick}
          />
        )}

        {page === "football"    && <FootballAnalysis isDark={isDark} />}
        {page === "about"       && <AboutPage      isDark={isDark} />}
        {page === "disclaimer"  && <DisclaimerPage isDark={isDark} />}
      </main>

      {!noFooter.includes(page) && (
        <Footer navigate={navigate} isDark={isDark} />
      )}
    </div>
  );
}
