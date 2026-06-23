import { useState } from "react";
import Header        from "./components/Header";
import Footer        from "./components/Footer";
import LandingPage   from "./components/LandingPage";
import AboutPage     from "./components/AboutPage";
import DisclaimerPage from "./components/DisclaimerPage";

// Lazy-load the heavy dashboard so the landing page stays fast
import LotteryDashboard from "./lottery-analyst";

export default function App() {
  const [page,   setPage]   = useState("landing");   // "landing" | "dashboard" | "about" | "disclaimer"
  const [isDark, setIsDark] = useState(true);

  const navigate = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Dashboard fills the full viewport — no Footer overlap needed
  const showFooter = page !== "dashboard";

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header page={page} navigate={navigate} isDark={isDark} setIsDark={setIsDark} />

      <main style={{ flex: 1 }}>
        {page === "landing"    && <LandingPage    navigate={navigate} isDark={isDark} />}
        {page === "dashboard"  && <LotteryDashboard isDark={isDark} setIsDark={setIsDark} navigate={navigate} />}
        {page === "about"      && <AboutPage      isDark={isDark} />}
        {page === "disclaimer" && <DisclaimerPage isDark={isDark} />}
      </main>

      {showFooter && <Footer navigate={navigate} isDark={isDark} />}
    </div>
  );
}
