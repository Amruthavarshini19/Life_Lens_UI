import { useState, useEffect, useRef, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
type AppMode = "landing" | "dashboard";
type DashTab = "home" | "galaxy" | "timeline" | "chat" | "reality-gap" | "roadmap" | "profile";

interface UserProfile {
  name: string;
  age: string;
  skills: string;
  interests: string;
  goal: string;
  saved: boolean;
}

interface TimelineNode {
  year: number;
  event: string;
  salary: string;
  skills: string[];
  lifestyle: string;
  opportunity: string;
}

interface CareerPath {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  glow: string;
  borderColor: string;
  x: number;
  y: number;
  icon: string;
  nodes: TimelineNode[];
  missingSkills: string[];
  currentScore: number;
}

interface ChatMessage {
  role: "user" | "ai" | "system";
  text: string;
  timestamp: string;
}

// ─── Static Data ──────────────────────────────────────────────────────────────
const CAREER_PATHS: CareerPath[] = [
  {
    id: "ai-engineer",
    title: "AI Engineer",
    subtitle: "The Intelligence Architect",
    color: "#22d3ee",
    glow: "rgba(34,211,238,0.5)",
    borderColor: "rgba(34,211,238,0.4)",
    x: 28, y: 30,
    icon: "⚡",
    missingSkills: ["PyTorch", "LLM Fine-tuning", "MLOps", "System Design"],
    currentScore: 42,
    nodes: [
      { year: 2025, event: "Learn Python & ML Fundamentals", salary: "₹0 (Learning Phase)", skills: ["Python", "NumPy", "Scikit-learn"], lifestyle: "Studying 4–6 hours daily, building side projects", opportunity: "Open-source contributions, internship applications" },
      { year: 2026, event: "AI Internship at a Tech Startup", salary: "₹6–10 LPA", skills: ["PyTorch", "Transformers", "Data Pipelines"], lifestyle: "Remote-first, flexible hours, hackathons every month", opportunity: "Pre-placement offer, full-time conversion" },
      { year: 2027, event: "Junior AI Engineer", salary: "₹12–18 LPA", skills: ["LLM APIs", "Vector DBs", "MLOps", "AWS"], lifestyle: "Urban tech hub, collaborative team, ownership of small features", opportunity: "Lead AI modules, mentored by senior engineers" },
      { year: 2029, event: "Senior AI Engineer", salary: "₹25–40 LPA", skills: ["System Design", "Fine-tuning", "AI Safety", "Leadership"], lifestyle: "High ownership, remote options, ESOPs, conference speaking", opportunity: "International projects, principal engineer track" },
      { year: 2032, event: "AI Team Lead / Principal Engineer", salary: "₹50–80 LPA", skills: ["Team Strategy", "Research", "Product Thinking"], lifestyle: "Work from anywhere, equity stakes, thought leadership", opportunity: "VC-backed startup offers, advisory roles" },
      { year: 2035, event: "AI Startup Founder / CTO", salary: "₹1 Cr+ (equity potential)", skills: ["Vision", "Fundraising", "Culture Building"], lifestyle: "Global travel, AI summits, board member, investor", opportunity: "Exit via acquisition or IPO" },
    ],
  },
  {
    id: "mba",
    title: "MBA Leader",
    subtitle: "The Strategy Visionary",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.5)",
    borderColor: "rgba(245,158,11,0.4)",
    x: 62, y: 20,
    icon: "◆",
    missingSkills: ["CAT Preparation", "Financial Modelling", "Case Studies", "Executive Networking"],
    currentScore: 35,
    nodes: [
      { year: 2025, event: "CAT Preparation & Profile Building", salary: "₹0 (Prep Phase)", skills: ["Quant", "VARC", "Data Interpretation"], lifestyle: "Disciplined schedule, mock tests every weekend", opportunity: "Work experience adds weight to application" },
      { year: 2026, event: "IIM / Top B-School Admission", salary: "₹0 (Investment Phase)", skills: ["Finance", "Marketing", "Strategy", "Consulting"], lifestyle: "Intense case competitions, summer internships, global exposure", opportunity: "Big 4 consulting, FMCG leadership pipeline" },
      { year: 2028, event: "Management Consultant / PM", salary: "₹18–28 LPA", skills: ["Excel Modelling", "Stakeholder Mgmt", "Go-to-Market"], lifestyle: "Business travel, client-facing, high-visibility projects", opportunity: "Fast-track to senior management" },
      { year: 2031, event: "Senior Manager / Director", salary: "₹35–60 LPA", skills: ["P&L Ownership", "Team Building", "Executive Presence"], lifestyle: "Corner office track, ESOPs, global summits", opportunity: "VP or C-suite pipeline opens" },
      { year: 2035, event: "VP / C-Suite Executive", salary: "₹80 LPA – ₹2 Cr", skills: ["Vision", "M&A", "Governance", "Brand Strategy"], lifestyle: "Board responsibilities, global strategy, prestige", opportunity: "Found your own venture with an elite network" },
    ],
  },
  {
    id: "upsc",
    title: "IAS Officer",
    subtitle: "The Nation Builder",
    color: "#a78bfa",
    glow: "rgba(167,139,250,0.5)",
    borderColor: "rgba(167,139,250,0.4)",
    x: 18, y: 65,
    icon: "◉",
    missingSkills: ["GS Paper I–IV", "Optional Subject Mastery", "Essay Writing", "Personality Interview Prep"],
    currentScore: 28,
    nodes: [
      { year: 2025, event: "UPSC Prelims Preparation", salary: "₹0 (Prep Phase)", skills: ["History", "Polity", "Geography", "Current Affairs"], lifestyle: "Library culture, test series, minimal social commitments", opportunity: "State PCS as strategic backup" },
      { year: 2026, event: "Prelims Cleared, Mains Prep", salary: "₹0", skills: ["Essay Writing", "Ethics", "Optional Subject"], lifestyle: "Intensive writing practice, senior mentor guidance", opportunity: "State service interviews running parallel" },
      { year: 2027, event: "UPSC Final Selection — IAS/IPS/IFS", salary: "₹56,100/month + perks", skills: ["Administration", "Public Policy", "Constitutional Law"], lifestyle: "Government accommodation, official vehicle, community recognition", opportunity: "Posted as Assistant Collector / SDM" },
      { year: 2030, event: "Sub-Divisional Magistrate / IPS DSP", salary: "₹1.2 LPA base + allowances", skills: ["Governance", "Crisis Management", "Developmental Leadership"], lifestyle: "District-level impact, visible public service", opportunity: "Deputation to central government or UN body" },
      { year: 2035, event: "District Collector / DIG of Police", salary: "₹2 LPA + perks + legacy", skills: ["Policy Implementation", "District Development Plans"], lifestyle: "Shaping the destiny of a district, generational impact", opportunity: "Secretary to Government or international deputation" },
    ],
  },
  {
    id: "startup",
    title: "Startup Founder",
    subtitle: "The Disruption Engine",
    color: "#34d399",
    glow: "rgba(52,211,153,0.5)",
    borderColor: "rgba(52,211,153,0.4)",
    x: 68, y: 62,
    icon: "✦",
    missingSkills: ["Product Thinking", "User Research", "Fundraising Basics", "Legal & Compliance"],
    currentScore: 38,
    nodes: [
      { year: 2025, event: "Idea Validation & MVP Building", salary: "₹0 (Bootstrapped)", skills: ["No-Code Tools", "User Interviews", "Landing Pages"], lifestyle: "Founder mode: 14-hour days, co-working space energy", opportunity: "Y Combinator, Surge, angel investor outreach" },
      { year: 2026, event: "Pre-Seed — ₹50 L–₹2 Cr Raised", salary: "₹50K–₹1 L/month (founder salary)", skills: ["Pitch Deck", "Unit Economics", "Early Hiring"], lifestyle: "Small but passionate team, intense product iteration", opportunity: "Accelerator batch, first media coverage" },
      { year: 2027, event: "Seed Round — ₹5–15 Cr", salary: "₹2–4 L/month", skills: ["Growth Hacking", "B2B Sales", "Product-Market Fit"], lifestyle: "Office setup, team of 15+, investor board updates", opportunity: "Series A preparation, revenue milestones" },
      { year: 2029, event: "Series A — ₹30–80 Cr", salary: "₹5–8 L/month + equity", skills: ["Org Design", "Board Management", "Fundraising Narrative"], lifestyle: "100+ team, press coverage, industry awards", opportunity: "Acquisition talks or Series B round" },
      { year: 2032, event: "Scale-up / Market Leader", salary: "₹15–30 L/month + ₹10 Cr+ equity", skills: ["IPO Readiness", "Global Expansion", "Culture at Scale"], lifestyle: "Speaking at Nasscom, TechCrunch, Davos panels", opportunity: "Unicorn valuation trajectory" },
      { year: 2035, event: "Exit / IPO / Legacy Phase", salary: "₹50 Cr+ (exit proceeds)", skills: ["Angel Investing", "Board Advisory", "Legacy Building"], lifestyle: "Investor and mentor to the next generation of founders", opportunity: "Build the next company or retire at 35" },
    ],
  },
];

const CHAT_PRESETS: Record<string, string> = {
  "How did you become successful?": "You consistently showed up — even when it wasn't glamorous. In 2026, when everyone was chasing quick wins, you picked up the hard skill and stayed with it for 18 months. That compounding patience became your unfair advantage.",
  "What was the hardest moment?": "2027. You got rejected from three opportunities in a single week. Instead of pivoting away, you built something out of frustration that weekend. It got traction fast and became your best story in every interview after that.",
  "What would you tell me right now?": "Stop waiting for certainty before you start. Every path looks clear in hindsight — from where I stand, yours was perfectly logical. But it only became logical because you started. The first step doesn't need to be correct. It just needs to happen.",
  "Did I make the right choice?": "There are 47 alternate versions of you. The ones who hesitated are still hesitating. You — the one reading this — already made the choice just by asking. That's the version who makes it.",
  "What skills matter most?": "Learning how to learn. Seriously. Technical skills became outdated every 18 months. But your ability to absorb new domains quickly? That compounded forever. Invest in meta-skills: reading deeply, shipping fast, and asking better questions.",
};

// ─── Global Styles ────────────────────────────────────────────────────────────
const GLOBAL_STYLES = `
  @keyframes fade-rise { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse-ring { 0%,100% { opacity:0.5; transform:scale(1); } 50% { opacity:1; transform:scale(1.1); } }
  @keyframes typing-dot { 0%,80%,100% { opacity:0.2; transform:scale(0.8); } 40% { opacity:1; transform:scale(1); } }
  @keyframes slide-in-left { from { opacity:0; transform:translateX(-16px); } to { opacity:1; transform:translateX(0); } }
  @keyframes shimmer { from { background-position:-400px 0; } to { background-position:400px 0; } }
  @keyframes spin-slow { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }

  .fade-rise { animation: fade-rise 0.6s ease-out both; }
  .fade-rise-1 { animation: fade-rise 0.6s ease-out 0.1s both; }
  .fade-rise-2 { animation: fade-rise 0.6s ease-out 0.2s both; }
  .fade-rise-3 { animation: fade-rise 0.6s ease-out 0.3s both; }
  .fade-rise-4 { animation: fade-rise 0.6s ease-out 0.4s both; }
  .slide-in { animation: slide-in-left 0.4s ease-out both; }
  .typing-dot { animation: typing-dot 1.2s ease-in-out infinite; }
  .typing-dot:nth-child(2) { animation-delay: 0.2s; }
  .typing-dot:nth-child(3) { animation-delay: 0.4s; }

  .liquid-glass {
    background: rgba(255,255,255,0.01);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    box-shadow: inset 0 1px 1px rgba(255,255,255,0.1);
    position: relative; overflow: hidden;
  }
  .liquid-glass::before {
    content:''; position:absolute; inset:0; border-radius:inherit; padding:1.4px;
    background: linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.15) 20%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.15) 80%, rgba(255,255,255,0.45) 100%);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none;
  }
  .glass-panel {
    background: rgba(255,255,255,0.03);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255,255,255,0.08);
    position: relative; overflow: hidden;
  }
  .glass-card {
    background: rgba(255,255,255,0.04);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255,255,255,0.07);
  }
  .sidebar-active {
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.1);
  }
  .sidebar-item {
    transition: all 0.2s ease;
    border: 1px solid transparent;
  }
  .sidebar-item:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.06); }
  ::-webkit-scrollbar { width: 0px; }
  * { scrollbar-width: none; }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function now() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

// ─── Video Background ─────────────────────────────────────────────────────────
function VideoBackground({ dim = false }: { dim?: boolean }) {
  return (
    <div className="fixed inset-0 z-0">
      <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover">
        <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4" type="video/mp4" />
      </video>
      <div className={`absolute inset-0 transition-all duration-700 ${dim ? "bg-[hsl(201,100%,5%)]/85" : "bg-[hsl(201,100%,8%)]/55"}`} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// LANDING PAGE
// ═══════════════════════════════════════════════════════════════════════════════
function LandingPage({ onLaunch }: { onLaunch: () => void }) {
  const featuresRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative z-10">
      {/* ── Nav ─────────────────────────────────────────────────────────────── */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg,#22d3ee,#a78bfa)" }}>
            <span className="text-xs font-bold text-black">L</span>
          </div>
          <span className="text-2xl tracking-tight text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>
            LifeLens<sup className="text-xs">AI</sup>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          {["How It Works", "Future Paths", "Features"].map((l) => (
            <button key={l} onClick={() => featuresRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {l}
            </button>
          ))}
        </div>
        <button onClick={onLaunch}
          className="liquid-glass rounded-full px-6 py-2.5 text-sm text-foreground hover:scale-[1.03] transition-transform cursor-pointer">
          Open Dashboard →
        </button>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="flex flex-col items-center text-center px-6 pt-24 pb-32">
        <div className="fade-rise mb-5">
          <span className="liquid-glass rounded-full px-4 py-1.5 text-xs text-muted-foreground tracking-widest uppercase">
            AI-Powered Future Visualization Platform
          </span>
        </div>
        <h1 className="fade-rise-1 text-5xl sm:text-7xl md:text-[90px] leading-[0.92] tracking-[-2.5px] max-w-5xl font-normal text-foreground"
          style={{ fontFamily: "'Instrument Serif',serif" }}>
          See Your <em className="not-italic text-muted-foreground">Future</em> Before You{" "}
          <em className="not-italic" style={{ color: "#22d3ee" }}>Live It.</em>
        </h1>
        <p className="fade-rise-2 text-muted-foreground text-base sm:text-lg max-w-2xl mt-8 leading-relaxed">
          Stop guessing. Stop following advice built for someone else. LifeLens AI generates your personal future timelines — so you explore career paths the way you explore a galaxy: visually, interactively, and on your own terms.
        </p>
        <div className="fade-rise-3 flex flex-col sm:flex-row gap-4 mt-12">
          <button onClick={onLaunch}
            className="liquid-glass rounded-full px-14 py-5 text-base text-foreground hover:scale-[1.03] transition-transform cursor-pointer">
            Explore My Futures →
          </button>
          <button onClick={() => featuresRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="rounded-full px-8 py-5 text-base text-muted-foreground border border-white/10 hover:text-foreground hover:border-white/20 transition-all cursor-pointer">
            See How It Works ↓
          </button>
        </div>
        <div className="fade-rise-4 grid grid-cols-3 gap-4 mt-20 max-w-xl w-full">
          {[
            { v: "4", l: "Career Paths", s: "Fully modelled" },
            { v: "10+", l: "Year Forecast", s: "Per path" },
            { v: "100%", l: "AI-Personalized", s: "For you" },
          ].map((s) => (
            <div key={s.l} className="glass-card rounded-2xl p-4 text-center">
              <div className="text-2xl font-semibold text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>{s.v}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.l}</div>
              <div className="text-[10px] text-muted-foreground/40 mt-0.5">{s.s}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────────────────────────── */}
      <section ref={featuresRef} className="px-6 py-24 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs text-muted-foreground tracking-widest uppercase">The Process</span>
          <h2 className="text-4xl sm:text-5xl text-foreground mt-4" style={{ fontFamily: "'Instrument Serif',serif" }}>
            How LifeLens <em className="not-italic" style={{ color: "#22d3ee" }}>works.</em>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { step: "01", icon: "👤", title: "Build Your Profile", desc: "Enter your age, current skills, interests, and where you want to go. The more honest, the more accurate your universe." },
            { step: "02", icon: "🔭", title: "AI Analysis", desc: "Our AI scans thousands of career trajectories to map your unique potential across multiple future timelines." },
            { step: "03", icon: "✨", title: "Explore Your Galaxy", desc: "Each career path becomes a glowing star. Zoom in. Explore year-by-year. Click milestones to see your full future picture." },
            { step: "04", icon: "🗺", title: "Get Your Roadmap", desc: "Convert the future you choose into a concrete, week-by-week action plan. Save your journey. Start today." },
          ].map((s) => (
            <div key={s.step} className="glass-card rounded-2xl p-6 relative overflow-hidden">
              <div className="text-[80px] font-bold leading-none text-white/[0.03] absolute -top-2 -right-2 select-none pointer-events-none"
                style={{ fontFamily: "'Instrument Serif',serif" }}>
                {s.step}
              </div>
              <div className="text-2xl mb-4">{s.icon}</div>
              <div className="text-xs text-muted-foreground tracking-widest uppercase mb-2">{s.step}</div>
              <div className="text-base font-medium text-foreground mb-2">{s.title}</div>
              <div className="text-sm text-muted-foreground leading-relaxed">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Career Paths ────────────────────────────────────────────────────── */}
      <section className="px-6 py-24 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs text-muted-foreground tracking-widest uppercase">Future Paths</span>
          <h2 className="text-4xl sm:text-5xl text-foreground mt-4" style={{ fontFamily: "'Instrument Serif',serif" }}>
            Every star is a version of <em className="not-italic text-muted-foreground">you.</em>
          </h2>
          <p className="text-muted-foreground text-sm mt-4 max-w-xl mx-auto">
            Four fully modelled career universes — each with salary projections, skill maps, lifestyle snapshots, and milestone events across 10 years.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CAREER_PATHS.map((p) => (
            <div key={p.id} className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform duration-300 cursor-pointer group">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl mb-4 transition-all duration-300 group-hover:scale-110"
                style={{ background: `${p.color}15`, border: `1px solid ${p.borderColor}`, boxShadow: `0 0 20px ${p.glow}` }}>
                {p.icon}
              </div>
              <div className="text-base font-medium text-foreground mb-1">{p.title}</div>
              <div className="text-xs text-muted-foreground mb-4">{p.subtitle}</div>
              <div className="space-y-1.5">
                {p.nodes.slice(0, 3).map((n) => (
                  <div key={n.year} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: p.color }} />
                    <span className="font-medium" style={{ color: p.color }}>{n.year}</span>
                    <span className="truncate">{n.event}</span>
                  </div>
                ))}
                <div className="text-xs text-muted-foreground/40">+{p.nodes.length - 3} more milestones</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────────────────── */}
      <section className="px-6 py-24 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs text-muted-foreground tracking-widest uppercase">Why LifeLens AI</span>
          <h2 className="text-4xl sm:text-5xl text-foreground mt-4" style={{ fontFamily: "'Instrument Serif',serif" }}>
            Built for the decisions that <em className="not-italic" style={{ color: "#22d3ee" }}>actually matter.</em>
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: "🌌", title: "Future Galaxy", desc: "Every career path is a star in your personal universe. Zoom in, explore, and feel the magnitude of your options before committing." },
            { icon: "🔮", title: "Future Self Chat", desc: "Have a real conversation with the AI version of you in 2035. Ask anything. Receive context from the life you could build." },
            { icon: "⚡", title: "Reality Gap Analysis", desc: "See exactly what stands between you and your future self — skills to acquire, habits to build, milestones to hit." },
            { icon: "🗓", title: "Personalized Roadmap", desc: "Convert your chosen future into a structured 18-month action plan with weekly milestones and accountability checkpoints." },
            { icon: "📊", title: "Salary & Growth Forecast", desc: "Every timeline includes realistic salary projections, equity potential, and income trajectory based on real industry data." },
            { icon: "🔄", title: "Compare Paths", desc: "Run parallel timelines side by side. See how different choices compound differently over 10 years — then decide from clarity." },
          ].map((f) => (
            <div key={f.title} className="glass-card rounded-2xl p-6">
              <div className="text-2xl mb-4">{f.icon}</div>
              <div className="text-base font-medium text-foreground mb-2">{f.title}</div>
              <div className="text-sm text-muted-foreground leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────────────────── */}
      <section className="px-6 py-24 max-w-4xl mx-auto text-center">
        <div className="glass-panel rounded-3xl p-12">
          <div className="text-4xl sm:text-6xl text-foreground mb-4" style={{ fontFamily: "'Instrument Serif',serif" }}>
            Your future won't wait.<br />
            <em className="not-italic" style={{ color: "#22d3ee" }}>Neither should you.</em>
          </div>
          <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto mt-4 mb-8 leading-relaxed">
            Join thousands of students and career changers who stopped guessing and started seeing — with LifeLens AI.
          </p>
          <button onClick={onLaunch}
            className="liquid-glass rounded-full px-14 py-5 text-base text-foreground hover:scale-[1.03] transition-transform cursor-pointer">
            Launch Your Future Dashboard →
          </button>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 px-8 py-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg,#22d3ee,#a78bfa)" }}>
            <span className="text-[9px] font-bold text-black">L</span>
          </div>
          <span className="text-sm text-muted-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>LifeLens AI</span>
        </div>
        <p className="text-xs text-muted-foreground/50">
          "See Your Future Before You Live It." · Built for students, freshers &amp; career changers.
        </p>
        <div className="flex gap-4">
          {["Privacy", "Terms", "Contact"].map((l) => (
            <span key={l} className="text-xs text-muted-foreground/40 hover:text-muted-foreground cursor-pointer transition-colors">{l}</span>
          ))}
        </div>
      </footer>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const TABS: { id: DashTab; icon: string; label: string }[] = [
  { id: "home",        icon: "⌂",  label: "Home" },
  { id: "profile",     icon: "👤", label: "My Profile" },
  { id: "galaxy",      icon: "✨", label: "Future Galaxy" },
  { id: "timeline",    icon: "⟶", label: "Timeline" },
  { id: "chat",        icon: "🔮", label: "Future Self" },
  { id: "reality-gap", icon: "⚡", label: "Reality Gap" },
  { id: "roadmap",     icon: "🗺", label: "Roadmap" },
];

function Sidebar({
  active,
  onTab,
  onHome,
  profile,
  selectedPath,
}: {
  active: DashTab;
  onTab: (t: DashTab) => void;
  onHome: () => void;
  profile: UserProfile;
  selectedPath: CareerPath | null;
}) {
  return (
    <aside className="hidden md:flex flex-col w-56 h-screen sticky top-0 glass-panel border-r border-white/5 rounded-none z-30">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/5">
        <button onClick={onHome} className="flex items-center gap-2 group">
          <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#22d3ee,#a78bfa)" }}>
            <span className="text-[10px] font-bold text-black">L</span>
          </div>
          <span className="text-lg tracking-tight text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>
            LifeLens<sup className="text-[9px]">AI</sup>
          </span>
        </button>
      </div>

      {/* User badge */}
      {profile.saved && (
        <div className="mx-3 mt-3 rounded-xl p-3 flex items-center gap-2.5"
          style={{ background: "rgba(34,211,238,0.06)", border: "1px solid rgba(34,211,238,0.15)" }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#22d3ee22,#a78bfa22)", border: "1px solid rgba(255,255,255,0.15)" }}>
            {profile.name ? profile.name[0].toUpperCase() : "?"}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-foreground truncate">{profile.name}</div>
            <div className="text-[10px] text-muted-foreground truncate">Age {profile.age}</div>
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        <div className="text-[10px] text-muted-foreground/40 tracking-widest uppercase px-2 mb-2">Navigation</div>
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          const locked = (tab.id === "timeline" || tab.id === "reality-gap" || tab.id === "roadmap") && !selectedPath;
          return (
            <button key={tab.id} onClick={() => !locked && onTab(tab.id)}
              disabled={locked}
              className={`sidebar-item w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all ${
                isActive ? "sidebar-active text-foreground" : locked ? "opacity-30 cursor-not-allowed" : "text-muted-foreground hover:text-foreground cursor-pointer"
              }`}>
              <span className="text-base w-5 text-center flex-shrink-0">{tab.icon}</span>
              <span className="text-sm">{tab.label}</span>
              {isActive && (
                <div className="ml-auto w-1 h-1 rounded-full" style={{ background: "#22d3ee" }} />
              )}
              {locked && <span className="ml-auto text-[9px] text-muted-foreground/40">pick path first</span>}
            </button>
          );
        })}
      </nav>

      {/* Selected path indicator */}
      {selectedPath && (
        <div className="mx-3 mb-3 rounded-xl p-3"
          style={{ background: `${selectedPath.color}08`, border: `1px solid ${selectedPath.borderColor}` }}>
          <div className="text-[10px] text-muted-foreground tracking-widest uppercase mb-1">Active Path</div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm">{selectedPath.icon}</span>
            <span className="text-xs font-medium" style={{ color: selectedPath.color }}>{selectedPath.title}</span>
          </div>
        </div>
      )}

      {/* Back to landing */}
      <div className="border-t border-white/5 p-3">
        <button onClick={onHome}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer sidebar-item">
          <span>←</span> Back to Landing
        </button>
      </div>
    </aside>
  );
}

// ─── Mobile Tab Bar ───────────────────────────────────────────────────────────
function MobileTabBar({ active, onTab, selectedPath }: { active: DashTab; onTab: (t: DashTab) => void; selectedPath: CareerPath | null }) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-white/5">
      <div className="flex overflow-x-auto">
        {TABS.map((tab) => {
          const locked = (tab.id === "timeline" || tab.id === "reality-gap" || tab.id === "roadmap") && !selectedPath;
          return (
            <button key={tab.id} onClick={() => !locked && onTab(tab.id)}
              disabled={locked}
              className={`flex-shrink-0 flex flex-col items-center gap-0.5 px-4 py-3 transition-colors ${
                active === tab.id ? "text-foreground" : locked ? "text-muted-foreground/30" : "text-muted-foreground"
              }`}>
              <span className="text-base">{tab.icon}</span>
              <span className="text-[9px]">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Tab: Home ────────────────────────────────────────────────────────────────
function HomeTab({
  profile,
  selectedPath,
  chatMessages,
  onTab,
}: {
  profile: UserProfile;
  selectedPath: CareerPath | null;
  chatMessages: ChatMessage[];
  onTab: (t: DashTab) => void;
}) {
  const readiness = selectedPath ? selectedPath.currentScore : 0;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Greeting */}
      <div className="fade-rise">
        <h1 className="text-3xl sm:text-4xl text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>
          {greeting}{profile.name ? `, ${profile.name}` : ""}.
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {profile.saved
            ? "Your future universe is ready to explore."
            : "Complete your profile to unlock your future timelines."}
        </p>
      </div>

      {/* Quick actions */}
      {!profile.saved && (
        <div className="fade-rise-1 glass-panel rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex-1">
            <div className="text-base font-medium text-foreground mb-1">Start by building your profile</div>
            <div className="text-sm text-muted-foreground">Tell LifeLens AI who you are so it can generate your personal future galaxy.</div>
          </div>
          <button onClick={() => onTab("profile")}
            className="liquid-glass rounded-full px-6 py-3 text-sm text-foreground hover:scale-[1.02] transition-transform cursor-pointer flex-shrink-0">
            Build Profile →
          </button>
        </div>
      )}

      {/* Stats row */}
      <div className="fade-rise-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Future Paths", value: "4", sub: "available", color: "#22d3ee" },
          { label: "Active Path", value: selectedPath ? selectedPath.icon : "—", sub: selectedPath?.title || "None selected", color: selectedPath?.color || "#666" },
          { label: "Chat Messages", value: String(chatMessages.filter(m => m.role !== "system").length), sub: "with Future You", color: "#a78bfa" },
          { label: "Readiness", value: `${readiness}%`, sub: "toward your future", color: "#34d399" },
        ].map((s) => (
          <div key={s.label} className="glass-card rounded-2xl p-4">
            <div className="text-xs text-muted-foreground mb-1">{s.label}</div>
            <div className="text-2xl font-semibold" style={{ fontFamily: "'Instrument Serif',serif", color: s.color }}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Two columns */}
      <div className="fade-rise-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Path progress */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium text-foreground">Career Paths</div>
            <button onClick={() => onTab("galaxy")} className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              Explore →
            </button>
          </div>
          <div className="space-y-3">
            {CAREER_PATHS.map((p) => (
              <button key={p.id} onClick={() => onTab("galaxy")}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer text-left ${selectedPath?.id === p.id ? "bg-white/5" : "hover:bg-white/[0.02]"}`}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                  style={{ background: `${p.color}15`, border: `1px solid ${p.borderColor}` }}>
                  {p.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-foreground">{p.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{p.subtitle}</div>
                </div>
                {selectedPath?.id === p.id && (
                  <div className="text-[10px] rounded-full px-2 py-0.5 flex-shrink-0"
                    style={{ background: `${p.color}15`, color: p.color }}>
                    Active
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Recent chat */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium text-foreground">Future Self Chat</div>
            <button onClick={() => onTab("chat")} className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              Open Chat →
            </button>
          </div>
          {chatMessages.filter(m => m.role !== "system").length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 gap-2">
              <div className="text-2xl">🔮</div>
              <div className="text-xs text-muted-foreground text-center">No messages yet.<br />Start a conversation with Future You.</div>
              <button onClick={() => onTab("chat")} className="mt-2 text-xs rounded-full px-3 py-1.5 cursor-pointer transition-colors text-muted-foreground hover:text-foreground"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                Start Chat →
              </button>
            </div>
          ) : (
            <div className="space-y-2 overflow-hidden" style={{ maxHeight: "180px" }}>
              {chatMessages.filter(m => m.role !== "system").slice(-4).map((m, i) => (
                <div key={i} className={`text-xs px-3 py-2 rounded-xl ${m.role === "user" ? "ml-4 text-foreground/80" : "mr-4"}`}
                  style={m.role === "user"
                    ? { background: "rgba(255,255,255,0.07)" }
                    : { background: "rgba(167,139,250,0.1)", color: "#c4b5fd" }}>
                  <div className="text-[10px] text-muted-foreground/50 mb-0.5">{m.role === "user" ? "You" : "Future You"} · {m.timestamp}</div>
                  <div className="line-clamp-2">{m.text}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick nav */}
      <div className="fade-rise-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { tab: "galaxy" as DashTab, icon: "✨", label: "Explore Galaxy", desc: "See all future paths" },
          { tab: "chat" as DashTab, icon: "🔮", label: "Chat with Future You", desc: "Ask anything about 2035" },
          { tab: "reality-gap" as DashTab, icon: "⚡", label: "Reality Gap", desc: "Skills you need to bridge", locked: !selectedPath },
          { tab: "roadmap" as DashTab, icon: "🗺", label: "My Roadmap", desc: "18-month action plan", locked: !selectedPath },
          { tab: "timeline" as DashTab, icon: "⟶", label: "Timeline", desc: "Year-by-year milestones", locked: !selectedPath },
          { tab: "profile" as DashTab, icon: "👤", label: "My Profile", desc: "Edit your details" },
        ].map((item) => (
          <button key={item.tab} onClick={() => !item.locked && onTab(item.tab)}
            disabled={item.locked}
            className={`glass-card rounded-2xl p-4 text-left transition-all duration-200 ${item.locked ? "opacity-40 cursor-not-allowed" : "hover:bg-white/[0.06] cursor-pointer hover:scale-[1.01]"}`}>
            <div className="text-xl mb-2">{item.icon}</div>
            <div className="text-sm font-medium text-foreground">{item.label}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{item.locked ? "Select a path first" : item.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Profile ─────────────────────────────────────────────────────────────
function ProfileTab({ profile, onSave }: { profile: UserProfile; onSave: (p: UserProfile) => void }) {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [saved, setSaved] = useState(false);

  useEffect(() => { setDraft(profile); }, [profile]);

  const handleSave = () => {
    onSave({ ...draft, saved: true });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const goals = ["AI Engineer", "MBA & Management", "UPSC / Civil Services", "Startup Founder", "Not sure yet"];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="fade-rise mb-8">
        <h2 className="text-3xl text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>
          My Profile
        </h2>
        <p className="text-muted-foreground text-sm mt-1">Your profile powers the AI. The more accurate, the better your future universe.</p>
      </div>

      <div className="space-y-4">
        {[
          { key: "name", label: "Full Name", placeholder: "e.g. Arjun Mehta", type: "text" },
          { key: "age", label: "Current Age", placeholder: "e.g. 21", type: "number" },
          { key: "skills", label: "Current Skills", placeholder: "e.g. Python basics, Excel, Content Writing" },
          { key: "interests", label: "Interests & Passions", placeholder: "e.g. Technology, Social Impact, Finance" },
        ].map(({ key, label, placeholder, type }) => (
          <div key={key} className="fade-rise-1 glass-card rounded-2xl p-4">
            <label className="text-xs text-muted-foreground tracking-widest uppercase block mb-2">{label}</label>
            <input type={type || "text"} value={(draft as any)[key]}
              onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
              placeholder={placeholder}
              className="w-full bg-transparent text-foreground text-sm placeholder:text-muted-foreground/30 outline-none" />
          </div>
        ))}

        <div className="fade-rise-2 glass-card rounded-2xl p-4">
          <label className="text-xs text-muted-foreground tracking-widest uppercase block mb-3">Primary Direction</label>
          <div className="grid grid-cols-2 gap-2">
            {goals.map((g) => (
              <button key={g} onClick={() => setDraft({ ...draft, goal: g })}
                className="rounded-xl px-3 py-2.5 text-sm text-left transition-all cursor-pointer"
                style={draft.goal === g
                  ? { background: "rgba(34,211,238,0.12)", border: "1px solid rgba(34,211,238,0.35)", color: "#e2feff" }
                  : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", color: "#8a8a9a" }}>
                {g}
              </button>
            ))}
          </div>
        </div>

        {profile.saved && (
          <div className="fade-rise-3 glass-card rounded-2xl p-4">
            <div className="text-xs text-muted-foreground tracking-widest uppercase mb-3">Profile Summary</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { l: "Name", v: profile.name },
                { l: "Age", v: profile.age },
                { l: "Goal", v: profile.goal || "Not set" },
                { l: "Skills", v: profile.skills || "Not set" },
              ].map(({ l, v }) => (
                <div key={l} className="rounded-lg p-2.5" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <div className="text-muted-foreground/60 mb-0.5">{l}</div>
                  <div className="text-foreground truncate">{v}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button onClick={handleSave}
          className="w-full liquid-glass rounded-full py-4 text-sm text-foreground hover:scale-[1.01] transition-transform cursor-pointer"
          style={saved ? { background: "rgba(34,211,238,0.15)", border: "1px solid rgba(34,211,238,0.3)" } : {}}>
          {saved ? "✓ Profile Saved!" : profile.saved ? "Update Profile" : "Save Profile & Generate Universe →"}
        </button>
      </div>
    </div>
  );
}

// ─── Tab: Galaxy ──────────────────────────────────────────────────────────────
function GalaxyTab({ profile, selectedPath, onSelectPath, onTab }: {
  profile: UserProfile;
  selectedPath: CareerPath | null;
  onSelectPath: (p: CareerPath) => void;
  onTab: (t: DashTab) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="fade-rise">
        <h2 className="text-3xl text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>
          Your Future <em className="not-italic" style={{ color: "#22d3ee" }}>Galaxy</em>
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          {profile.name ? `${profile.name}'s` : "Your"} possible universes — each star is a fully modelled career timeline. Click any to explore.
        </p>
      </div>

      {/* Galaxy canvas */}
      <div className="fade-rise-1 glass-panel rounded-3xl relative overflow-hidden" style={{ height: "480px" }}>
        {/* Starfield */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 100 }).map((_, i) => (
            <div key={i} className="absolute rounded-full bg-white"
              style={{
                width: i % 12 === 0 ? "2px" : "1px",
                height: i % 12 === 0 ? "2px" : "1px",
                top: `${(i * 73 + 11) % 100}%`,
                left: `${(i * 47 + 23) % 100}%`,
                opacity: 0.08 + (i % 5) * 0.05,
              }} />
          ))}
        </div>

        {/* SVG lines */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {CAREER_PATHS.map((p) => (
            <line key={p.id} x1="46" y1="47" x2={p.x} y2={p.y}
              stroke={p.color} strokeWidth="0.25" strokeOpacity={hovered === p.id ? 0.7 : 0.2}
              strokeDasharray="2 1.5" style={{ transition: "stroke-opacity 0.3s" }} />
          ))}
        </svg>

        {/* Center "You" */}
        <div className="absolute z-10 flex flex-col items-center" style={{ top: "47%", left: "46%", transform: "translate(-50%,-50%)" }}>
          <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-semibold text-white"
            style={{
              background: "radial-gradient(circle,rgba(255,255,255,0.15),rgba(255,255,255,0.03))",
              border: "1px solid rgba(255,255,255,0.25)",
              boxShadow: "0 0 30px rgba(255,255,255,0.12)",
            }}>
            {profile.name ? profile.name[0].toUpperCase() : "?"}
          </div>
          <span className="text-[10px] text-muted-foreground mt-1.5 tracking-widest uppercase">You · Now</span>
        </div>

        {/* Career stars */}
        {CAREER_PATHS.map((p) => (
          <button key={p.id}
            className="absolute flex flex-col items-center cursor-pointer"
            style={{ top: `${p.y}%`, left: `${p.x}%`, transform: "translate(-50%,-50%)", zIndex: hovered === p.id ? 20 : 10 }}
            onMouseEnter={() => setHovered(p.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => { onSelectPath(p); onTab("timeline"); }}>
            <div className="rounded-full flex items-center justify-center text-xl transition-all duration-300"
              style={{
                width: hovered === p.id ? "72px" : "60px",
                height: hovered === p.id ? "72px" : "60px",
                background: `radial-gradient(circle,${p.color}25,${p.color}08)`,
                border: `1px solid ${p.borderColor}`,
                boxShadow: hovered === p.id ? `0 0 40px ${p.glow},0 0 80px ${p.glow}40` : `0 0 20px ${p.glow}50`,
              }}>
              {p.icon}
            </div>
            <div className="mt-1.5 text-center">
              <div className="text-xs font-medium" style={{ color: p.color }}>{p.title}</div>
              {hovered === p.id && (
                <div className="text-[10px] text-muted-foreground mt-0.5">{p.nodes.length} milestones · Click to explore</div>
              )}
            </div>
            {selectedPath?.id === p.id && (
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full" style={{ background: p.color, boxShadow: `0 0 8px ${p.glow}` }} />
            )}
          </button>
        ))}
      </div>

      {/* Path cards */}
      <div className="fade-rise-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {CAREER_PATHS.map((p) => (
          <button key={p.id} onClick={() => { onSelectPath(p); onTab("timeline"); }}
            className="glass-card rounded-2xl p-4 text-left cursor-pointer hover:scale-[1.02] transition-transform duration-200 relative overflow-hidden"
            style={selectedPath?.id === p.id ? { border: `1px solid ${p.borderColor}` } : {}}>
            {selectedPath?.id === p.id && (
              <div className="absolute top-2 right-2 text-[9px] rounded-full px-1.5 py-0.5"
                style={{ background: `${p.color}20`, color: p.color }}>Active</div>
            )}
            <div className="text-xl mb-2">{p.icon}</div>
            <div className="text-sm font-medium text-foreground">{p.title}</div>
            <div className="text-xs text-muted-foreground mt-0.5 mb-3">{p.subtitle}</div>
            <div className="text-xs rounded-full px-2 py-0.5 inline-block"
              style={{ background: `${p.color}12`, color: p.color }}>
              {p.nodes.length} milestones
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Tab: Timeline ────────────────────────────────────────────────────────────
function TimelineTab({ profile, selectedPath, onSelectPath, onTab }: {
  profile: UserProfile;
  selectedPath: CareerPath | null;
  onSelectPath: (p: CareerPath) => void;
  onTab: (t: DashTab) => void;
}) {
  const [expandedNode, setExpandedNode] = useState<number | null>(null);
  const [activePath, setActivePath] = useState<CareerPath>(selectedPath || CAREER_PATHS[0]);

  useEffect(() => { if (selectedPath) setActivePath(selectedPath); }, [selectedPath]);

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="fade-rise flex items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>
            Timeline
          </h2>
          <p className="text-muted-foreground text-sm mt-1">Click any milestone to reveal your full life picture at that moment.</p>
        </div>
        {/* Path switcher */}
        <div className="flex gap-1.5 flex-wrap justify-end">
          {CAREER_PATHS.map((p) => (
            <button key={p.id} onClick={() => { setActivePath(p); onSelectPath(p); setExpandedNode(null); }}
              className="rounded-full px-3 py-1 text-xs transition-all cursor-pointer"
              style={activePath.id === p.id
                ? { background: `${p.color}20`, color: p.color, border: `1px solid ${p.borderColor}` }
                : { background: "rgba(255,255,255,0.04)", color: "#666", border: "1px solid transparent" }}>
              {p.icon} {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* Path header */}
      <div className="fade-rise-1 glass-card rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
          style={{ background: `${activePath.color}15`, border: `1px solid ${activePath.borderColor}`, boxShadow: `0 0 16px ${activePath.glow}` }}>
          {activePath.icon}
        </div>
        <div>
          <div className="text-sm font-medium text-foreground">{activePath.title}</div>
          <div className="text-xs text-muted-foreground">{activePath.subtitle} · {activePath.nodes.length} milestones</div>
        </div>
        <div className="ml-auto flex gap-2">
          <button onClick={() => onTab("chat")} className="text-xs rounded-full px-3 py-1.5 cursor-pointer transition-colors text-muted-foreground hover:text-foreground"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            🔮 Chat Future You
          </button>
          <button onClick={() => onTab("reality-gap")} className="text-xs rounded-full px-3 py-1.5 cursor-pointer transition-colors text-muted-foreground hover:text-foreground"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            ⚡ Reality Gap
          </button>
        </div>
      </div>

      {/* Timeline nodes */}
      <div className="fade-rise-2 relative pl-6">
        <div className="absolute left-2.5 top-0 bottom-0 w-px"
          style={{ background: `linear-gradient(to bottom,${activePath.color}70,transparent)` }} />
        {activePath.nodes.map((node, i) => (
          <div key={i} className="relative mb-4">
            <div className="absolute -left-4 top-4 w-3.5 h-3.5 rounded-full cursor-pointer flex items-center justify-center transition-all duration-200"
              style={{
                background: expandedNode === i ? activePath.color : `${activePath.color}25`,
                border: `1.5px solid ${activePath.color}`,
                boxShadow: expandedNode === i ? `0 0 10px ${activePath.glow}` : "none",
                transform: expandedNode === i ? "scale(1.25)" : "scale(1)",
              }}
              onClick={() => setExpandedNode(expandedNode === i ? null : i)} />
            <div className="glass-card rounded-2xl p-4 cursor-pointer transition-all duration-200 hover:bg-white/[0.05]"
              style={{ border: expandedNode === i ? `1px solid ${activePath.borderColor}` : "1px solid rgba(255,255,255,0.06)" }}
              onClick={() => setExpandedNode(expandedNode === i ? null : i)}>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium tracking-widest" style={{ color: activePath.color }}>{node.year}</span>
                  <div className="text-sm font-medium text-foreground mt-0.5">{node.event}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{node.salary}</div>
                </div>
                <div className="text-muted-foreground text-sm transition-transform duration-200"
                  style={{ transform: expandedNode === i ? "rotate(90deg)" : "none" }}>→</div>
              </div>
              {expandedNode === i && (
                <div className="mt-4 pt-4 border-t border-white/5 space-y-3 slide-in">
                  <div>
                    <div className="text-[10px] text-muted-foreground tracking-widest uppercase mb-1.5">Skills Acquired</div>
                    <div className="flex flex-wrap gap-1.5">
                      {node.skills.map((s) => (
                        <span key={s} className="text-xs rounded-full px-2.5 py-0.5"
                          style={{ background: `${activePath.color}12`, color: activePath.color }}>{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground tracking-widest uppercase mb-1">Lifestyle</div>
                    <div className="text-xs text-foreground/75">{node.lifestyle}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground tracking-widest uppercase mb-1">Opportunity Unlocked</div>
                    <div className="text-xs text-foreground/75">{node.opportunity}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="fade-rise-3">
        <button onClick={() => onTab("roadmap")}
          className="w-full liquid-glass rounded-full py-4 text-sm text-foreground hover:scale-[1.01] transition-transform cursor-pointer">
          Generate 18-Month Roadmap from This Path →
        </button>
      </div>
    </div>
  );
}

// ─── Tab: Chat ────────────────────────────────────────────────────────────────
function ChatTab({ profile, selectedPath, messages, onAddMessage }: {
  profile: UserProfile;
  selectedPath: CareerPath | null;
  messages: ChatMessage[];
  onAddMessage: (m: ChatMessage) => void;
}) {
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const activeColor = selectedPath?.color || "#a78bfa";

  const send = useCallback((text: string) => {
    if (!text.trim() || typing) return;
    onAddMessage({ role: "user", text, timestamp: now() });
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const reply = CHAT_PRESETS[text] ||
        "Every question you ask from here shapes the version of you that arrives in 2035. Keep asking — I'll keep answering. Your curiosity is already the signal.";
      onAddMessage({ role: "ai", text: reply, timestamp: now() });
      setTyping(false);
    }, 1800 + Math.random() * 600);
  }, [typing, onAddMessage]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const suggestions = Object.keys(CHAT_PRESETS);

  return (
    <div className="p-6 max-w-2xl mx-auto flex flex-col" style={{ height: "calc(100vh - 80px)" }}>
      {/* Header */}
      <div className="fade-rise glass-card rounded-2xl p-4 mb-4 flex items-center gap-3 flex-shrink-0">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
          style={{
            background: `radial-gradient(circle,${activeColor}25,${activeColor}08)`,
            border: `1px solid ${activeColor}50`,
            boxShadow: `0 0 20px ${activeColor}30`,
          }}>
          🔮
        </div>
        <div>
          <div className="text-sm font-medium text-foreground">
            Future {profile.name || "You"} — 2035
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-muted-foreground">Connected across time</span>
          </div>
        </div>
        {selectedPath && (
          <div className="ml-auto text-xs rounded-full px-2.5 py-1 flex-shrink-0"
            style={{ background: `${activeColor}12`, color: activeColor }}>
            {selectedPath.title} Timeline
          </div>
        )}
        <div className="text-xs text-muted-foreground/40 flex-shrink-0">
          {messages.filter(m => m.role !== "system").length} messages
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pb-4 min-h-0">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : m.role === "system" ? "justify-center" : "justify-start"}`}>
            {m.role === "system" ? (
              <span className="text-[10px] text-muted-foreground/40 tracking-widest">{m.text}</span>
            ) : (
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed`}
                style={m.role === "user"
                  ? { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.9)" }
                  : { background: `${activeColor}10`, border: `1px solid ${activeColor}20`, color: "rgba(255,255,255,0.85)" }}>
                <div className="text-[10px] text-muted-foreground/40 mb-1">
                  {m.role === "user" ? "You" : "Future You"} · {m.timestamp}
                </div>
                {m.text}
              </div>
            )}
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-3 flex gap-1.5 items-center"
              style={{ background: `${activeColor}10`, border: `1px solid ${activeColor}20` }}>
              <div className="typing-dot w-1.5 h-1.5 bg-white/50 rounded-full" />
              <div className="typing-dot w-1.5 h-1.5 bg-white/50 rounded-full" />
              <div className="typing-dot w-1.5 h-1.5 bg-white/50 rounded-full" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.filter(m => m.role === "user").length === 0 && (
        <div className="flex-shrink-0 flex flex-wrap gap-2 mb-3">
          {suggestions.map((s) => (
            <button key={s} onClick={() => send(s)}
              className="text-xs rounded-full px-3 py-1.5 cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="flex-shrink-0 glass-card rounded-2xl flex items-center gap-3 px-4 py-3">
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send(input)}
          placeholder="Ask your future self anything…"
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/30 outline-none" />
        <button onClick={() => send(input)} disabled={!input.trim() || typing}
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all disabled:opacity-30 cursor-pointer flex-shrink-0"
          style={{ background: activeColor, color: "black" }}>
          →
        </button>
      </div>
    </div>
  );
}

// ─── Tab: Reality Gap ─────────────────────────────────────────────────────────
function RealityGapTab({ profile, selectedPath, onTab }: {
  profile: UserProfile;
  selectedPath: CareerPath | null;
  onTab: (t: DashTab) => void;
}) {
  const [activePath, setActivePath] = useState<CareerPath>(selectedPath || CAREER_PATHS[0]);
  useEffect(() => { if (selectedPath) setActivePath(selectedPath); }, [selectedPath]);

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="fade-rise flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-3xl text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>
            Reality <em className="not-italic" style={{ color: "#22d3ee" }}>Gap</em>
          </h2>
          <p className="text-muted-foreground text-sm mt-1">The distance between who you are and who you could become.</p>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {CAREER_PATHS.map((p) => (
            <button key={p.id} onClick={() => setActivePath(p)}
              className="rounded-full px-3 py-1 text-xs transition-all cursor-pointer"
              style={activePath.id === p.id
                ? { background: `${p.color}20`, color: p.color, border: `1px solid ${p.borderColor}` }
                : { background: "rgba(255,255,255,0.04)", color: "#666", border: "1px solid transparent" }}>
              {p.icon} {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* Three columns */}
      <div className="fade-rise-1 grid grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-5 text-center">
          <div className="text-2xl mb-3">👤</div>
          <div className="text-xs text-muted-foreground tracking-widest uppercase mb-2">Current You</div>
          <div className="text-sm font-medium text-foreground mb-1" style={{ fontFamily: "'Instrument Serif',serif" }}>
            {profile.name || "You"}{profile.age ? `, ${profile.age}` : ""}
          </div>
          <div className="text-xs text-muted-foreground leading-relaxed mb-4">{profile.skills || "Skills building phase"}</div>
          <div className="text-xs text-muted-foreground mb-1">Readiness</div>
          <div className="w-full bg-white/5 rounded-full h-1.5 mb-1">
            <div className="h-1.5 rounded-full bg-white/25" style={{ width: `${activePath.currentScore}%` }} />
          </div>
          <div className="text-xs text-muted-foreground">{activePath.currentScore}%</div>
        </div>

        <div className="flex flex-col items-center justify-center gap-2.5 py-4">
          <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: `${activePath.color}12`, border: `1px solid ${activePath.borderColor}` }}>
            ⚡
          </div>
          <div className="text-xs text-muted-foreground text-center">Skills to bridge</div>
          <div className="w-full space-y-1.5">
            {activePath.missingSkills.map((s) => (
              <div key={s} className="text-xs rounded-lg px-2 py-1.5 text-center"
                style={{ background: `${activePath.color}08`, color: activePath.color, border: `1px solid ${activePath.color}15` }}>
                {s}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 text-center">
          <div className="text-2xl mb-3" style={{ filter: `drop-shadow(0 0 8px ${activePath.color})` }}>{activePath.icon}</div>
          <div className="text-xs text-muted-foreground tracking-widest uppercase mb-2">Future You</div>
          <div className="text-sm font-medium text-foreground mb-1" style={{ fontFamily: "'Instrument Serif',serif" }}>
            {profile.name || "You"} · 2035
          </div>
          <div className="text-xs leading-relaxed mb-4" style={{ color: activePath.color }}>
            {activePath.nodes[activePath.nodes.length - 1]?.event}
          </div>
          <div className="text-xs text-muted-foreground mb-1">Readiness</div>
          <div className="w-full bg-white/5 rounded-full h-1.5 mb-1">
            <div className="h-1.5 rounded-full" style={{ width: "100%", background: activePath.color }} />
          </div>
          <div className="text-xs" style={{ color: activePath.color }}>100%</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="fade-rise-2 glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground tracking-widest uppercase">Journey Completion</span>
          <span className="text-xs" style={{ color: activePath.color }}>{activePath.currentScore}% of {100}%</span>
        </div>
        <div className="relative w-full bg-white/5 rounded-full h-3 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${activePath.currentScore}%`, background: `linear-gradient(90deg,${activePath.color}80,${activePath.color})`, boxShadow: `0 0 10px ${activePath.glow}` }} />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-muted-foreground">Today</span>
          <span className="text-xs text-muted-foreground">{100 - activePath.currentScore}% gap remaining</span>
        </div>
      </div>

      {/* Salary trajectory */}
      <div className="fade-rise-3 glass-card rounded-2xl p-5">
        <div className="text-xs text-muted-foreground tracking-widest uppercase mb-4">Salary Trajectory</div>
        <div className="space-y-2">
          {activePath.nodes.map((n, i) => {
            const salaryNum = n.salary.match(/[\d,]+/)?.[0]?.replace(/,/g, "") || "0";
            const maxSal = 100;
            const pct = Math.min(parseInt(salaryNum) / 50 + i * 15, 95);
            return (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs w-10 text-muted-foreground flex-shrink-0">{n.year}</span>
                <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: activePath.color, opacity: 0.4 + i * 0.1 }} />
                </div>
                <span className="text-xs text-muted-foreground truncate" style={{ maxWidth: "120px", fontSize: "10px" }}>{n.salary}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="fade-rise-4">
        <button onClick={() => onTab("roadmap")}
          className="w-full liquid-glass rounded-full py-4 text-sm text-foreground hover:scale-[1.01] transition-transform cursor-pointer">
          Build My Roadmap to Close This Gap →
        </button>
      </div>
    </div>
  );
}

// ─── Tab: Roadmap ─────────────────────────────────────────────────────────────
function RoadmapTab({ profile, selectedPath, onTab }: {
  profile: UserProfile;
  selectedPath: CareerPath | null;
  onTab: (t: DashTab) => void;
}) {
  const [savedMsg, setSavedMsg] = useState(false);
  const activePath = selectedPath || CAREER_PATHS[0];

  const phases = [
    {
      phase: "Phase 1 · Foundation",
      duration: "Months 1–3",
      color: activePath.color,
      tasks: [
        `Deep-dive into ${activePath.missingSkills[0] || "core fundamentals"} — 2 hours daily minimum`,
        "Complete 2 structured mini-projects and push to GitHub",
        "Join 1 relevant online community or Discord server",
        "Document your learning publicly (Twitter / LinkedIn)",
      ],
    },
    {
      phase: "Phase 2 · Application",
      duration: "Months 4–8",
      color: activePath.color,
      tasks: [
        `Build a portfolio project using ${activePath.missingSkills[1] || "advanced skills"}`,
        "Apply for 3 internships or freelance projects",
        "Attend 2 industry events, meetups, or conferences",
        "Get your first professional reference or testimonial",
      ],
    },
    {
      phase: "Phase 3 · Acceleration",
      duration: "Months 9–18",
      color: activePath.color,
      tasks: [
        "Land your first professional role or meaningful contract",
        `Master ${activePath.missingSkills[2] || "system-level skills"} to unlock senior opportunities`,
        "Mentor one junior learner — teach to compound your own learning",
        "Set a concrete 3-year income target and reverse-plan every milestone",
      ],
    },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="fade-rise flex items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>
            My <em className="not-italic" style={{ color: activePath.color }}>Roadmap</em>
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            {profile.name ? `${profile.name}'s` : "Your"} 18-month action plan toward {activePath.title}.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-base"
            style={{ background: `${activePath.color}15`, border: `1px solid ${activePath.borderColor}` }}>
            {activePath.icon}
          </div>
          <div>
            <div className="text-xs font-medium text-foreground">{activePath.title}</div>
            <div className="text-[10px] text-muted-foreground">{activePath.subtitle}</div>
          </div>
        </div>
      </div>

      {/* KPI row */}
      <div className="fade-rise-1 grid grid-cols-3 gap-3">
        {[
          { label: "First milestone", value: "3 months" },
          { label: "Income boost projection", value: "3–5×" },
          { label: "Confidence level", value: "High" },
        ].map((s) => (
          <div key={s.label} className="glass-card rounded-xl p-3 text-center">
            <div className="text-xl font-medium" style={{ fontFamily: "'Instrument Serif',serif", color: activePath.color }}>{s.value}</div>
            <div className="text-[10px] text-muted-foreground mt-1 leading-tight">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Phases */}
      <div className="fade-rise-2 space-y-4">
        {phases.map((p, i) => (
          <div key={i} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm font-medium" style={{ color: p.color }}>{p.phase}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{p.duration}</div>
              </div>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium"
                style={{ background: `${p.color}15`, color: p.color, border: `1px solid ${p.color}25` }}>
                {i + 1}
              </div>
            </div>
            <ul className="space-y-2.5">
              {p.tasks.map((task, j) => (
                <li key={j} className="flex items-start gap-2.5 text-sm text-foreground/75">
                  <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: p.color }} />
                  {task}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Final nodes peek */}
      <div className="fade-rise-3 glass-card rounded-2xl p-5">
        <div className="text-xs text-muted-foreground tracking-widest uppercase mb-4">Final Destination · 2035</div>
        <div className="flex items-start gap-3">
          <div className="text-2xl" style={{ filter: `drop-shadow(0 0 8px ${activePath.color})` }}>{activePath.icon}</div>
          <div>
            <div className="text-sm font-medium text-foreground">{activePath.nodes[activePath.nodes.length - 1]?.event}</div>
            <div className="text-xs text-muted-foreground mt-1">{activePath.nodes[activePath.nodes.length - 1]?.salary}</div>
            <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{activePath.nodes[activePath.nodes.length - 1]?.lifestyle}</div>
          </div>
        </div>
      </div>

      <div className="fade-rise-4 flex flex-col sm:flex-row gap-3">
        <button onClick={() => { setSavedMsg(true); setTimeout(() => setSavedMsg(false), 2500); }}
          className="flex-1 py-4 rounded-full text-sm font-medium transition-all hover:scale-[1.02] cursor-pointer"
          style={savedMsg ? { background: "rgba(34,211,238,0.15)", color: "#22d3ee", border: "1px solid rgba(34,211,238,0.3)" }
            : { background: activePath.color, color: "black" }}>
          {savedMsg ? "✓ Journey Saved!" : "↓ Save This Journey"}
        </button>
        <button onClick={() => onTab("galaxy")}
          className="flex-1 rounded-full py-4 text-sm text-muted-foreground border border-white/10 hover:text-foreground hover:border-white/20 transition-all cursor-pointer">
          Explore Another Path →
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DASHBOARD SHELL
// ═══════════════════════════════════════════════════════════════════════════════
function Dashboard({
  profile,
  onUpdateProfile,
  onBackToLanding,
}: {
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  onBackToLanding: () => void;
}) {
  const [activeTab, setActiveTab] = useState<DashTab>("home");
  const [selectedPath, setSelectedPath] = useState<CareerPath | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "system", text: "You are now connected to Future You — 2035.", timestamp: now() },
    { role: "ai", text: "Hello. It's strange, looking back at where you are now. I remember the uncertainty you're feeling. I'm here. Ask me anything.", timestamp: now() },
  ]);

  const addMessage = useCallback((m: ChatMessage) => {
    setChatMessages((prev) => [...prev, m]);
  }, []);

  const handleSelectPath = useCallback((p: CareerPath) => {
    setSelectedPath(p);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        active={activeTab}
        onTab={setActiveTab}
        onHome={onBackToLanding}
        profile={profile}
        selectedPath={selectedPath}
      />

      {/* Main content area */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        {/* Dashboard top bar */}
        <div className="sticky top-0 z-20 glass-panel border-b border-white/5 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              {TABS.find(t => t.id === activeTab)?.icon}{" "}
              {TABS.find(t => t.id === activeTab)?.label}
            </span>
            {selectedPath && (activeTab === "timeline" || activeTab === "reality-gap" || activeTab === "roadmap") && (
              <span className="text-xs rounded-full px-2 py-0.5 text-muted-foreground"
                style={{ background: `${selectedPath.color}12`, color: selectedPath.color }}>
                {selectedPath.title}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* Mobile logo */}
            <div className="md:hidden flex items-center gap-1.5 mr-2">
              <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg,#22d3ee,#a78bfa)" }}>
                <span className="text-[9px] font-bold text-black">L</span>
              </div>
              <span className="text-sm tracking-tight text-foreground" style={{ fontFamily: "'Instrument Serif',serif" }}>LifeLens<sup className="text-[9px]">AI</sup></span>
            </div>
            <button onClick={onBackToLanding}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer hidden md:block">
              ← Landing
            </button>
            {profile.saved && (
              <div className="flex items-center gap-1.5 liquid-glass rounded-full px-3 py-1.5">
                <div className="w-4 h-4 rounded-full flex items-center justify-center text-[9px]"
                  style={{ background: "linear-gradient(135deg,#22d3ee22,#a78bfa22)", border: "1px solid rgba(255,255,255,0.15)" }}>
                  {profile.name[0].toUpperCase()}
                </div>
                <span className="text-xs text-foreground">{profile.name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tab content — all mounted, visibility toggled */}
        <div style={{ display: activeTab === "home" ? "block" : "none" }}>
          <HomeTab profile={profile} selectedPath={selectedPath} chatMessages={chatMessages} onTab={setActiveTab} />
        </div>
        <div style={{ display: activeTab === "profile" ? "block" : "none" }}>
          <ProfileTab profile={profile} onSave={onUpdateProfile} />
        </div>
        <div style={{ display: activeTab === "galaxy" ? "block" : "none" }}>
          <GalaxyTab profile={profile} selectedPath={selectedPath} onSelectPath={handleSelectPath} onTab={setActiveTab} />
        </div>
        <div style={{ display: activeTab === "timeline" ? "block" : "none" }}>
          <TimelineTab profile={profile} selectedPath={selectedPath} onSelectPath={handleSelectPath} onTab={setActiveTab} />
        </div>
        <div style={{ display: activeTab === "chat" ? "block" : "none" }}>
          <ChatTab profile={profile} selectedPath={selectedPath} messages={chatMessages} onAddMessage={addMessage} />
        </div>
        <div style={{ display: activeTab === "reality-gap" ? "block" : "none" }}>
          <RealityGapTab profile={profile} selectedPath={selectedPath} onTab={setActiveTab} />
        </div>
        <div style={{ display: activeTab === "roadmap" ? "block" : "none" }}>
          <RoadmapTab profile={profile} selectedPath={selectedPath} onTab={setActiveTab} />
        </div>
      </main>

      <MobileTabBar active={activeTab} onTab={setActiveTab} selectedPath={selectedPath} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [mode, setMode] = useState<AppMode>("landing");
  const [profile, setProfile] = useState<UserProfile>({
    name: "", age: "", skills: "", interests: "", goal: "", saved: false,
  });

  return (
    <>
      <style>{GLOBAL_STYLES}</style>
      <div className="relative min-h-screen bg-background overflow-x-hidden">
        <VideoBackground dim={mode === "dashboard"} />
        {mode === "landing" ? (
          <div className="relative z-10 overflow-y-auto">
            <LandingPage onLaunch={() => setMode("dashboard")} />
          </div>
        ) : (
          <div className="relative z-10 h-screen overflow-hidden">
            <Dashboard
              profile={profile}
              onUpdateProfile={(p) => setProfile(p)}
              onBackToLanding={() => setMode("landing")}
            />
          </div>
        )}
      </div>
    </>
  );
}
