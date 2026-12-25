import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  ArrowUpRight,
  Github,
  Mail,
  Linkedin,
  MapPin,
  GraduationCap,
  Code2,
  GitBranch,
  Cpu,
  Trophy,
  Award,
  Dumbbell,
  Waves,
  Activity,
  Zap,
  Menu,
  X,
  Terminal,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Clock,
  Compass,
  Layers,
  Music,
  Pause,
} from "lucide-react";

/**
 * Helper hook to dynamically load external scripts (GSAP, ScrollTrigger, Lenis)
 * so this single-file React application runs cleanly out of the box.
 */
function useExternalScript(src) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.getAttribute("data-loaded") === "true") {
        setLoaded(true);
      } else {
        existing.addEventListener("load", () => setLoaded(true), { once: true });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener("load", () => {
      script.setAttribute("data-loaded", "true");
      setLoaded(true);
    });
    document.head.appendChild(script);
  }, [src]);

  return loaded;
}

/**
 * Custom magnetic button wrapper for gentle hover attraction on desktop devices.
 */
function MagneticButton({ children, className = "", onClick, href, target, rel }) {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 768) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handleMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "translate3d(0px, 0px, 0)";
  };

  const props = {
    ref,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    className: `inline-flex items-center justify-center transition-transform duration-300 ease-out will-change-transform ${className}`,
    onClick,
  };

  if (href) {
    return (
      <a {...props} href={href} target={target} rel={rel}>
        {children}
      </a>
    );
  }
  return <button {...props}>{children}</button>;
}

/**
 * Reusable 3D mouse-tilt card with subtle golden glare for non-project sections.
 */
function Tilt3DCard({ children, className = "" }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 8,
      ry: (px - 0.5) * 8,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transformStyle: "preserve-3d",
      }}
      className={`relative overflow-hidden transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(circle 180px at ${tilt.gx}% ${tilt.gy}%, rgba(251,191,36,0.18), transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * Masked section heading that splits text into words so GSAP can slide them
 * up from behind an overflow mask on scroll.
 */
function MaskedHeading({ children, className = "", as: Tag = "h2" }) {
  const text = typeof children === "string" ? children : String(children ?? "");
  const words = text.split(" ");

  return (
    <Tag className={`mask-heading ${className}`}>
      {words.map((word, idx) => (
        <span key={idx} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
          <span className="mask-word inline-block will-change-transform">{word}</span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Shattering Wall Intro Overlay (plays once per session, click to break apart)
 */
function BootIntro({ onComplete }) {
  const [shattered, setShattered] = useState(false);

  const cols = 6;
  const rows = 4;
  const pieces = useMemo(() => {
    const arr = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Deterministic spread so the wall explodes cleanly outward from the center
        const dx = (c - (cols - 1) / 2) * 140 + (((r * 7 + c * 13) % 5) - 2) * 35;
        const dy = (r - (rows - 1) / 2) * 120 + (((r * 11 + c * 5) % 5) - 2) * 40 + 180;
        const rot = (((r * 17 + c * 23) % 90) - 45) * 1.4;
        const delay = (Math.abs(c - (cols - 1) / 2) + Math.abs(r - (rows - 1) / 2)) * 90;
        arr.push({ id: `${r}-${c}`, r, c, dx, dy, rot, delay });
      }
    }
    return arr;
  }, []);

  const breakWall = () => {
    if (shattered) return;
    setShattered(true);
    try {
      sessionStorage.setItem("paras_portfolio_booted", "true");
    } catch (_) {
      // Ignore storage errors in sandboxed iframes
    }
    setTimeout(() => {
      onComplete();
    }, 1850);
  };

  return (
    <div
      onClick={breakWall}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          breakWall();
        }
      }}
      aria-label="Click the brown wall to break it slowly and enter Paras Choudhary's portfolio"
      className={`fixed inset-0 z-50 cursor-pointer select-none overflow-hidden ${
        shattered ? "pointer-events-none" : ""
      }`}
    >
      {/* Brown Wall Grid of Pieces */}
      <div
        className="grid h-full w-full"
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {pieces.map((p) => (
          <div
            key={p.id}
            style={{
              transitionDelay: shattered ? `${p.delay}ms` : "0ms",
              transform: shattered
                ? `translate3d(${p.dx}px, ${p.dy}px, 0) rotate(${p.rot}deg) scale(0.7)`
                : "translate3d(0, 0, 0) rotate(0deg) scale(1)",
              opacity: shattered ? 0 : 1,
            }}
            className="border border-[#3E2411]/40 bg-gradient-to-br from-[#8B5A2B] via-[#6F4423] to-[#4E2E16] transition-all duration-[1400ms] ease-out will-change-transform"
          />
        ))}
      </div>

      {/* Centered Prompt on the Wall */}
      <div
        className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-500 ${
          shattered ? "opacity-0" : "opacity-100"
        }`}
      >
        <h2 className="font-display text-5xl font-bold uppercase tracking-[0.18em] text-[#FFF8EB] drop-shadow-md sm:text-7xl">
          Portfolio
        </h2>
        <p className="mt-4 rounded-full border border-amber-200/40 bg-black/35 px-5 py-2 font-mono text-xs font-medium uppercase tracking-widest text-amber-50 shadow-sm backdrop-blur-sm">
          Click the wall to break in
        </p>
      </div>
    </div>
  );
}

/**
 * Animated Character Showcase for Hobbies (Gym, Swimming, Badminton, Running)
 */
function HobbyCharacter({ type }) {
  if (type === "gym") {
    return (
      <svg viewBox="0 0 140 96" className="h-24 w-full" aria-hidden="true">
        <defs>
          <linearGradient id="gymPlateGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#44403C" />
            <stop offset="50%" stopColor="#292524" />
            <stop offset="100%" stopColor="#1C1917" />
          </linearGradient>
          <linearGradient id="gymBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D6D3D1" />
            <stop offset="50%" stopColor="#A8A29E" />
            <stop offset="100%" stopColor="#57534E" />
          </linearGradient>
        </defs>
        {/* Floor mat */}
        <rect x="0" y="82" width="140" height="6" rx="2" fill="#E7E5E4" />
        {/* Standing lifter */}
        <circle cx="70" cy="30" r="8" fill="#451A03" />
        <line x1="70" y1="38" x2="70" y2="59" stroke="#451A03" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="70" y1="59" x2="58" y2="81" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />
        <line x1="70" y1="59" x2="82" y2="81" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />

        {/* Animated Olympic Barbell with Layered Weight Plates */}
        <g className="animate-hobby-lift">
          {/* Arms holding bar */}
          <line x1="70" y1="43" x2="48" y2="30" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
          <line x1="70" y1="43" x2="92" y2="30" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
          {/* Steel Bar */}
          <rect x="18" y="28" width="104" height="4" rx="2" fill="url(#gymBarGrad)" />
          {/* Left Weight Plates (Inner large + Outer medium + Collar) */}
          <rect x="26" y="13" width="6" height="34" rx="2" fill="url(#gymPlateGrad)" />
          <rect x="19" y="18" width="5.5" height="24" rx="1.5" fill="url(#gymPlateGrad)" />
          <rect x="14" y="23" width="3.5" height="14" rx="1" fill="#B45309" />
          {/* Right Weight Plates (Inner large + Outer medium + Collar) */}
          <rect x="108" y="13" width="6" height="34" rx="2" fill="url(#gymPlateGrad)" />
          <rect x="115.5" y="18" width="5.5" height="24" rx="1.5" fill="url(#gymPlateGrad)" />
          <rect x="122.5" y="23" width="3.5" height="14" rx="1" fill="#B45309" />
        </g>

        {/* Resting Hex Dumbbell on Floor */}
        <g opacity="0.9">
          <rect x="10" y="75" width="14" height="3" rx="1" fill="url(#gymBarGrad)" />
          <rect x="6" y="70" width="5" height="12" rx="1.5" fill="url(#gymPlateGrad)" />
          <rect x="23" y="70" width="5" height="12" rx="1.5" fill="url(#gymPlateGrad)" />
        </g>
      </svg>
    );
  }

  if (type === "swimming") {
    return (
      <svg viewBox="0 0 140 96" className="h-24 w-full" aria-hidden="true">
        <defs>
          <linearGradient id="waterGradBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id="waterGradFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#0369A1" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Back flowing water wave */}
        <g className="animate-water-flow-slow">
          <path
            d="M-40 60 Q-20 52 0 60 T40 60 T80 60 T120 60 T160 60 T200 60 L200 96 L-40 96 Z"
            fill="url(#waterGradBack)"
          />
        </g>

        {/* Animated Swimmer */}
        <g className="animate-hobby-swim">
          <circle cx="88" cy="49" r="7" fill="#451A03" />
          <line x1="46" y1="56" x2="82" y2="53" stroke="#451A03" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="46" y1="56" x2="26" y2="61" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
          <line x1="72" y1="51" x2="96" y2="37" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
          {/* Splash droplets */}
          <circle cx="99" cy="42" r="2" fill="#E0F2FE" />
          <circle cx="105" cy="47" r="1.4" fill="#E0F2FE" />
          <circle cx="23" cy="54" r="1.8" fill="#E0F2FE" />
        </g>

        {/* Front flowing water wave & shimmer */}
        <g className="animate-water-flow-fast">
          <path
            d="M-40 68 Q-20 61 0 68 T40 68 T80 68 T120 68 T160 68 T200 68 L200 96 L-40 96 Z"
            fill="url(#waterGradFront)"
          />
          <path
            d="M-40 68 Q-20 61 0 68 T40 68 T80 68 T120 68 T160 68 T200 68"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="1.5"
            opacity="0.75"
          />
        </g>
      </svg>
    );
  }

  if (type === "badminton") {
    return (
      <svg viewBox="0 0 120 90" className="h-24 w-full" aria-hidden="true">
        <rect x="0" y="78" width="120" height="4" rx="2" fill="#FDE68A" />
        {/* Player */}
        <circle cx="44" cy="26" r="7.5" fill="#451A03" />
        <line x1="44" y1="34" x2="44" y2="56" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />
        <line x1="44" y1="56" x2="34" y2="77" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
        <line x1="44" y1="56" x2="54" y2="77" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
        {/* Swinging Racket Arm */}
        <g className="animate-hobby-swing" style={{ transformOrigin: "44px 38px" }}>
          <line x1="44" y1="38" x2="64" y2="28" stroke="#451A03" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="64" y1="28" x2="78" y2="18" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="83" cy="14" rx="7" ry="9" transform="rotate(35 83 14)" fill="none" stroke="#B45309" strokeWidth="2" />
        </g>
        {/* Flying Shuttlecock */}
        <g className="animate-hobby-shuttle">
          <circle cx="94" cy="26" r="3.5" fill="#451A03" />
          <polygon points="94,26 104,20 104,32" fill="#F59E0B" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 90" className="h-24 w-full" aria-hidden="true">
      <rect x="0" y="78" width="120" height="4" rx="2" fill="#FDE68A" />
      <g className="animate-hobby-run">
        {/* Runner head & leaning torso */}
        <circle cx="64" cy="26" r="7.5" fill="#451A03" />
        <line x1="62" y1="34" x2="56" y2="56" stroke="#451A03" strokeWidth="5" strokeLinecap="round" />
        {/* Arms */}
        <line x1="60" y1="40" x2="76" y2="44" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="60" y1="40" x2="46" y2="48" stroke="#451A03" strokeWidth="3.5" strokeLinecap="round" />
        {/* Striding Legs */}
        <line x1="56" y1="56" x2="74" y2="76" stroke="#451A03" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="56" y1="56" x2="40" y2="74" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Interactive Journey Express (Karnal -> Technology)
 * Pure CSS 3D perspective + sleek aerodynamic Golden Bullet Train SVG.
 */
function KarnalTrain3D() {
  const [activeStop, setActiveStop] = useState(0);
  const [paused, setPaused] = useState(false);

  const stops = useMemo(
    () => [
      { id: 0, label: "Karnal", sub: "Schooling & Roots", pct: 4 },
      { id: 1, label: "Class 12", sub: "88% Marks", pct: 27 },
      { id: 2, label: "JEE Main", sub: "88.2 Percentile", pct: 50 },
      { id: 3, label: "CS & AI", sub: "Curiosity & Code", pct: 73 },
      { id: 4, label: "NST 2026", sub: "Rishihood University", pct: 96 },
    ],
    []
  );

  // Auto-advance the train along the stops when not paused
  useEffect(() => {
    if (paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      setActiveStop((prev) => (prev + 1) % stops.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [paused, stops.length]);

  const currentPct = stops[activeStop].pct;

  return (
    <div className="mt-14 overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-b from-[#FFFDF7] via-[#FFF9EA] to-[#FDF2D0] shadow-[0_24px_60px_-24px_rgba(180,120,10,0.2)]">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/70 bg-white/80 px-5 py-3.5 backdrop-blur-sm sm:px-6">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-800">
            Interactive Golden Journey Express
          </p>
          <p className="text-xs text-amber-900/70">
            Station {activeStop + 1} of {stops.length}: <span className="font-semibold text-amber-950">{stops[activeStop].label}</span> · Click any station to travel
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 font-mono text-[11px] font-medium text-amber-900 transition-colors hover:bg-amber-600 hover:text-white"
        >
          {paused ? "Resume Train" : "Pause Train"}
        </button>
      </div>

      {/* Sunlit Scenic Track Canvas */}
      <div
        className="relative h-[250px] w-full overflow-hidden sm:h-[290px]"
        aria-label="Interactive train traveling from Karnal to Newton School of Technology"
      >
        {/* Glowing Sun */}
        <div className="pointer-events-none absolute right-10 top-6 h-20 w-20 rounded-full bg-gradient-to-br from-yellow-200 via-amber-300 to-orange-300 shadow-[0_0_60px_20px_rgba(245,158,11,0.35)] sm:right-20 sm:h-24 sm:w-24" />
        <div className="pointer-events-none absolute right-6 top-2 h-28 w-28 rounded-full border border-amber-300/40 sm:right-16 sm:h-32 sm:w-32" />

        {/* Subtle Layered Golden Hills */}
        <svg
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-12 left-0 h-32 w-full opacity-75"
          aria-hidden="true"
        >
          <path d="M0,120 Q200,40 420,110 T880,95 T1200,70 L1200,180 L0,180 Z" fill="#FDE68A" opacity="0.45" />
          <path d="M0,145 Q280,75 560,130 T1200,110 L1200,180 L0,180 Z" fill="#F59E0B" opacity="0.18" />
        </svg>

        {/* Station Signposts */}
        <div className="absolute inset-x-4 bottom-12 sm:inset-x-10">
          {stops.map((stop, idx) => {
            const isActive = idx === activeStop;
            const isPassed = idx < activeStop;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => setActiveStop(idx)}
                style={{ left: `${stop.pct}%` }}
                className="group absolute bottom-0 -translate-x-1/2 flex flex-col items-center focus:outline-none"
                title={`${stop.label}: ${stop.sub}`}
              >
                <span
                  className={`mb-1.5 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold transition-all duration-300 ${
                    isActive
                      ? "bg-amber-900 text-amber-50 scale-110 shadow-sm"
                      : isPassed
                      ? "bg-amber-200/90 text-amber-900"
                      : "bg-white/80 text-amber-800/80 border border-amber-200"
                  }`}
                >
                  {stop.label}
                </span>
                <span
                  className={`h-8 w-0.5 transition-colors duration-300 ${
                    isActive
                      ? "bg-amber-700"
                      : isPassed
                      ? "bg-amber-500"
                      : "bg-amber-300/80"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Golden Track Rail */}
        <div className="absolute inset-x-4 bottom-10 h-1 rounded-full bg-amber-300/70 sm:inset-x-10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-700 transition-all duration-1000 ease-in-out"
            style={{ width: `${currentPct}%` }}
          />

          {/* Animated Sleek Golden Bullet Train */}
          <div
            className="pointer-events-none absolute -top-11 transition-all duration-1000 ease-in-out will-change-transform"
            style={{ left: `${currentPct}%`, transform: "translateX(-72%)" }}
          >
            {/* Dynamic Speed Lines trailing behind the bullet train */}
            <div className="pointer-events-none absolute -left-16 top-2.5 flex flex-col gap-1.5 opacity-70">
              <span className="h-[1.5px] w-12 rounded-full bg-gradient-to-l from-amber-500 to-transparent" />
              <span className="ml-3 h-[1.5px] w-10 rounded-full bg-gradient-to-l from-yellow-400 to-transparent" />
              <span className="h-[1.5px] w-14 rounded-full bg-gradient-to-l from-amber-600/80 to-transparent" />
            </div>
            <svg width="168" height="44" viewBox="0 0 168 44" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="bulletBody" x1="0" y1="0" x2="168" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFBEB" />
                  <stop offset="55%" stopColor="#FEF3C7" />
                  <stop offset="100%" stopColor="#FDE68A" />
                </linearGradient>
                <linearGradient id="goldStripe" x1="0" y1="0" x2="168" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#B45309" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#92400E" />
                </linearGradient>
              </defs>
              {/* Rear Bullet Coach */}
              <rect x="4" y="14" width="44" height="20" rx="5" fill="url(#bulletBody)" stroke="#B45309" strokeWidth="1.2" />
              <rect x="4" y="25" width="44" height="3" fill="url(#goldStripe)" />
              <rect x="10" y="18" width="9" height="5" rx="1.5" fill="#451A03" opacity="0.85" />
              <rect x="22" y="18" width="9" height="5" rx="1.5" fill="#451A03" opacity="0.85" />
              <rect x="34" y="18" width="9" height="5" rx="1.5" fill="#451A03" opacity="0.85" />
              {/* Sleek Gangway */}
              <rect x="48" y="16" width="5" height="16" rx="1" fill="#78350F" />
              {/* Middle Bullet Coach */}
              <rect x="53" y="14" width="46" height="20" rx="3" fill="url(#bulletBody)" stroke="#B45309" strokeWidth="1.2" />
              <rect x="53" y="25" width="46" height="3" fill="url(#goldStripe)" />
              <rect x="59" y="18" width="9" height="5" rx="1.5" fill="#451A03" opacity="0.85" />
              <rect x="71" y="18" width="9" height="5" rx="1.5" fill="#451A03" opacity="0.85" />
              <rect x="83" y="18" width="9" height="5" rx="1.5" fill="#451A03" opacity="0.85" />
              {/* Sleek Gangway */}
              <rect x="99" y="16" width="5" height="16" rx="1" fill="#78350F" />
              {/* Aerodynamic Bullet Nose Coach */}
              <path
                d="M104 14H128C144 14 156 20 164 28C166 30 164 34 158 34H104V14Z"
                fill="url(#bulletBody)"
                stroke="#B45309"
                strokeWidth="1.2"
              />
              {/* Metallic Gold Racing Stripe */}
              <path d="M104 25H159C161 25 162 27 161 28H104V25Z" fill="url(#goldStripe)" />
              {/* Curved Panoramic Cockpit Windshield */}
              <path d="M132 16C141 16 149 19 154 23H132V16Z" fill="#291804" />
              {/* Passenger Windows */}
              <rect x="110" y="18" width="9" height="5" rx="1.5" fill="#451A03" opacity="0.85" />
              <rect x="122" y="18" width="7" height="5" rx="1.5" fill="#451A03" opacity="0.85" />
              {/* Glowing LED Headlight */}
              <ellipse cx="160" cy="30" rx="3" ry="1.8" fill="#FEF08A" />
              {/* Aerodynamic Skirt / Undercarriage */}
              <rect x="12" y="34" width="28" height="3.5" rx="1.5" fill="#451A03" />
              <rect x="62" y="34" width="28" height="3.5" rx="1.5" fill="#451A03" />
              <rect x="114" y="34" width="32" height="3.5" rx="1.5" fill="#451A03" />
            </svg>
          </div>
        </div>
      </div>

      {/* Interactive Station Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/70 bg-white/90 p-3 sm:px-5">
        {stops.map((stop, idx) => (
          <button
            key={stop.id}
            type="button"
            onClick={() => setActiveStop(idx)}
            className={`flex-1 min-w-[100px] rounded-xl border px-3 py-2 text-left transition-all ${
              activeStop === idx
                ? "border-amber-600 bg-gradient-to-r from-amber-700 to-amber-600 text-white shadow-sm"
                : "border-amber-200/80 bg-[#FFFDF7] text-amber-950 hover:border-amber-500"
            }`}
          >
            <div className="font-mono text-[10px] uppercase tracking-wider opacity-80">
              0{idx + 1} · {stop.label}
            </div>
            <div className="mt-0.5 text-xs font-medium truncate">{stop.sub}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Live website snapshot with sleek browser frame, interactive 3D tilt,
 * click-to-expand preview lightbox, and graceful fallback to custom SVG/UI preview.
 */
function ProjectVisual({ type, liveUrl, title }) {
  const [imgError, setImgError] = useState(false);
  const [mode, setMode] = useState("snapshot"); // "snapshot" | "concept"
  const [expanded, setExpanded] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const screenshotUrl = liveUrl
    ? `https://api.microlink.io/?url=${encodeURIComponent(liveUrl)}&screenshot=true&meta=false&embed=screenshot.url`
    : null;

  const showSnapshot = Boolean(screenshotUrl && !imgError && mode === "snapshot");

  const handleMouseMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const renderPreviewContent = (isModal = false) => {
    if (showSnapshot) {
      return (
        <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#F3F4F6]">
          {/* Minimal browser chrome bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E5E7EB] bg-white px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
            </div>
            <div className="mx-2 flex-1 truncate rounded-md bg-[#FAFAFA] px-2.5 py-1 font-mono text-[10px] text-[#6B7280]">
              {liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </div>
            {!isModal && (
              <span className="font-mono text-[10px] text-[#9CA3AF]">LIVE</span>
            )}
          </div>

          {/* Live snapshot image */}
          <div className="relative flex-1 overflow-hidden bg-[#FAFAFA]">
            <img
              src={screenshotUrl}
              alt={`${title} live website snapshot`}
              loading="lazy"
              className={`h-full w-full object-cover object-top transition-transform duration-700 ease-out ${
                isModal ? "" : "group-hover:scale-[1.04]"
              }`}
              onError={() => setImgError(true)}
            />
          </div>
        </div>
      );
    }

    if (type === "horology") {
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F9FAFB] via-[#F3F4F6] to-[#E5E7EB] p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,17,17,0.06),transparent_65%)]" />
          <svg
            viewBox="0 0 260 260"
            className="relative h-48 w-48 sm:h-56 sm:w-56 drop-shadow-sm transition-transform duration-700 ease-out group-hover:rotate-12"
            aria-hidden="true"
          >
            <circle cx="130" cy="130" r="102" fill="#FFFFFF" stroke="#111111" strokeWidth="1.5" />
            <circle cx="130" cy="130" r="88" fill="none" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 5" />
            {[...Array(12)].map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 130 + Math.sin(angle) * 76;
              const y1 = 130 - Math.cos(angle) * 76;
              const x2 = 130 + Math.sin(angle) * (i % 3 === 0 ? 64 : 70);
              const y2 = 130 - Math.cos(angle) * (i % 3 === 0 ? 64 : 70);
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#111111"
                  strokeWidth={i % 3 === 0 ? "2" : "1"}
                />
              );
            })}
            <line x1="130" y1="130" x2="130" y2="76" stroke="#111111" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="130" y1="130" x2="168" y2="148" stroke="#4B5563" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="130" cy="130" r="4" fill="#111111" />
            <text
              x="130"
              y="102"
              textAnchor="middle"
              fontSize="8"
              letterSpacing="3"
              fill="#6B7280"
              fontFamily="monospace"
            >
              HOROLOGY 3D
            </text>
          </svg>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[#6B7280]">
            <span>Interactive Showcase</span>
            <span>React · Vite · TS</span>
          </div>
        </div>
      );
    }

    if (type === "zerohour") {
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#FAFAFA] via-[#F4F4F5] to-[#E5E7EB] p-8">
          <div className="relative w-full max-w-[260px] rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm transition-transform duration-500 ease-out group-hover:-translate-y-1">
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#111111]">
                Focus Timer
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F3F4F6] px-2 py-0.5 font-mono text-[9px] text-[#4B5563]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                Ongoing
              </span>
            </div>
            <div className="py-5 text-center">
              <div className="font-mono text-4xl font-semibold tracking-tight text-[#111111] tabular-nums">
                25:00
              </div>
              <p className="mt-1 text-[11px] text-[#6B7280]">Deep Work Session · Mission Log</p>
            </div>
            <div className="space-y-2 border-t border-[#F3F4F6] pt-3">
              <div className="flex items-center gap-2 rounded-lg bg-[#FAFAFA] px-3 py-2 text-[10px] text-[#4B5563]">
                <Sparkles className="h-3 w-3 text-[#111111]" />
                <span>AI Assistant (Groq Planned)</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-[#FAFAFA] px-3 py-2 text-[10px] text-[#4B5563]">
                <Clock className="h-3 w-3 text-[#111111]" />
                <span>Clock · Stopwatch · Countdown</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#F9FAFB] via-[#F3F4F6] to-[#E5E7EB] p-8">
        <div className="relative w-full max-w-[260px] rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition-transform duration-500 ease-out group-hover:-translate-y-1">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#6B7280]">
            <Layers className="h-3.5 w-3.5 text-[#111111]" />
            <span>Web Project</span>
          </div>
          <div className="mt-5 space-y-2.5">
            <div className="h-2.5 w-3/4 rounded-full bg-[#111111]" />
            <div className="h-2 w-full rounded-full bg-[#E5E7EB]" />
            <div className="h-2 w-5/6 rounded-full bg-[#E5E7EB]" />
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-[#F3F4F6] pt-3 font-mono text-[10px] text-[#6B7280]">
            <span>Platform</span>
            <span className="font-semibold text-[#111111]">Vercel</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div
        className="relative h-full w-full cursor-zoom-in overflow-hidden bg-[#F3F4F6]"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => setExpanded(true)}
        style={{ perspective: "900px" }}
        role="button"
        tabIndex={0}
        aria-label={`Inspect ${title} preview`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded(true);
          }
        }}
      >
        <div
          className="h-full w-full transition-transform duration-200 ease-out will-change-transform"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.01)`,
          }}
        >
          {renderPreviewContent(false)}

          {/* Subtle interactive spotlight glare following cursor */}
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(circle 220px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28), transparent 70%)`,
            }}
          />
        </div>

        {/* Floating Interactive Controls */}
        <div
          className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {screenshotUrl && !imgError && (
            <div className="inline-flex rounded-full border border-[#E5E7EB] bg-white/90 p-0.5 shadow-sm backdrop-blur-md">
              <button
                type="button"
                onClick={() => setMode("snapshot")}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                  mode === "snapshot"
                    ? "bg-[#111111] text-white"
                    : "text-[#4B5563] hover:text-[#111111]"
                }`}
              >
                Live
              </button>
              <button
                type="button"
                onClick={() => setMode("concept")}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                  mode === "concept"
                    ? "bg-[#111111] text-white"
                    : "text-[#4B5563] hover:text-[#111111]"
                }`}
              >
                Visual
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="ml-auto inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-white/90 px-3 py-1 font-mono text-[10px] font-medium text-[#111111] shadow-sm backdrop-blur-md transition-colors hover:bg-[#111111] hover:text-white"
          >
            Expand
          </button>
        </div>
      </div>

      {/* Expandable Lightbox Preview */}
      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setExpanded(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} expanded preview`}
        >
          <div
            className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="font-display text-sm font-semibold text-[#111111]">{title}</span>
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#6B7280] hover:text-[#111111]"
                  >
                    Open Live <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-[60vh] min-h-[320px] w-full bg-[#FAFAFA]">
              {renderPreviewContent(true)}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Compact floating music player for Hans Zimmer's "Time" (Inception).
 * Uses a single persistent YouTube IFrame API player starting at 60s, attempts
 * autoplay on load, and falls back to a "Tap to enable music" button when
 * browser autoplay policies block playback.
 */
function FloatingMusicPlayer() {
  const [open, setOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [apiReady, setApiReady] = useState(false);

  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<any>(null);
  const userPausedRef = useRef(false);
  const blockTimerRef = useRef<number | null>(null);

  const clearBlockTimer = () => {
    if (blockTimerRef.current !== null) {
      window.clearTimeout(blockTimerRef.current);
      blockTimerRef.current = null;
    }
  };

  // Load the official YouTube IFrame API script once
  useEffect(() => {
    const w = window as any;
    if (w.YT && typeof w.YT.Player === "function") {
      setApiReady(true);
      return;
    }

    const prevReady = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      setApiReady(true);
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }

    // Fallback if the API script is blocked or slow to load
    const fallbackTimer = window.setTimeout(() => {
      if (!(w.YT && typeof w.YT.Player === "function")) {
        setAutoplayBlocked(true);
      }
    }, 3500);

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  // Create exactly one persistent YouTube player inside playerHostRef
  useEffect(() => {
    if (!apiReady || !playerHostRef.current || playerRef.current) return;

    const w = window as any;
    if (!(w.YT && typeof w.YT.Player === "function")) return;

    let cancelled = false;
    const host = playerHostRef.current;
    host.innerHTML = "";
    const mountNode = document.createElement("div");
    mountNode.className = "h-full w-full";
    host.appendChild(mountNode);

    const playerVars: Record<string, string | number> = {
      start: 60,
      autoplay: 1,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      enablejsapi: 1,
    };
    if (typeof window !== "undefined" && window.location.origin.startsWith("http")) {
      playerVars.origin = window.location.origin;
    }

    const player = new w.YT.Player(mountNode, {
      host: "https://www.youtube-nocookie.com",
      videoId: "jgyShFzdB_Q",
      playerVars,
      events: {
        onReady: (event: any) => {
          if (cancelled) return;
          const iframe = event.target?.getIframe?.();
          if (iframe) {
            iframe.setAttribute(
              "allow",
              "autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            );
            iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
            iframe.setAttribute("title", "Time by Hans Zimmer (Inception)");
            iframe.setAttribute("allowfullscreen", "");
            iframe.className = "h-full w-full";
          }

          try {
            const currentTime = event.target.getCurrentTime?.() ?? 0;
            if (currentTime < 59) {
              event.target.seekTo?.(60, true);
            }
            event.target.playVideo?.();
          } catch (_) {
            setAutoplayBlocked(true);
            return;
          }

          // Detect whether unmuted autoplay actually started
          clearBlockTimer();
          blockTimerRef.current = window.setTimeout(() => {
            if (cancelled || userPausedRef.current) return;
            try {
              const state = event.target.getPlayerState?.();
              if (state !== 1) {
                setAutoplayBlocked(true);
              }
            } catch (_) {
              setAutoplayBlocked(true);
            }
          }, 1800);
        },
        onStateChange: (event: any) => {
          if (cancelled) return;
          const state = event.data;
          if (state === 1) {
            // PLAYING
            clearBlockTimer();
            userPausedRef.current = false;
            setIsPlaying(true);
            setAutoplayBlocked(false);
          } else if (state === 2) {
            // PAUSED
            setIsPlaying(false);
          } else if (state === 0) {
            // ENDED
            setIsPlaying(false);
          }
        },
        onError: () => {
          if (cancelled) return;
          clearBlockTimer();
          setIsPlaying(false);
          setAutoplayBlocked(true);
        },
      },
    });

    playerRef.current = player;

    return () => {
      cancelled = true;
      clearBlockTimer();
      try {
        playerRef.current?.destroy?.();
      } catch (_) {
        // Ignore teardown errors
      }
      playerRef.current = null;
      host.innerHTML = "";
    };
  }, [apiReady]);

  // Close compact panel on Escape
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Start playback synchronously inside the user gesture handler
  const handleEnableMusic = () => {
    userPausedRef.current = false;
    clearBlockTimer();
    const player = playerRef.current;
    if (!player) {
      setOpen(true);
      return;
    }
    try {
      player.unMute?.();
      const currentTime = player.getCurrentTime?.() ?? 0;
      if (currentTime < 59) {
        player.seekTo?.(60, true);
      }
      player.playVideo?.();
      setAutoplayBlocked(false);
    } catch (_) {
      setOpen(true);
    }
  };

  const handlePause = () => {
    userPausedRef.current = true;
    clearBlockTimer();
    try {
      playerRef.current?.pauseVideo?.();
    } catch (_) {
      // Ignore pause errors
    }
    setIsPlaying(false);
  };

  const handleClose = () => {
    setOpen(false);
    handlePause();
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start sm:bottom-5 sm:left-5">
      {/* Persistent player card (stays mounted off-screen when closed to avoid duplicate YT players) */}
      <div
        role="dialog"
        aria-modal="false"
        aria-hidden={!open}
        aria-label="Music player: Time by Hans Zimmer"
        style={open ? { animation: "fadeInUp 0.25s ease-out" } : undefined}
        className={
          open
            ? "w-[calc(100vw-2rem)] max-w-[340px] overflow-hidden rounded-2xl border border-amber-200/90 bg-[#FFFDF7]/95 shadow-[0_20px_50px_-16px_rgba(180,120,10,0.28)] backdrop-blur-md"
            : "pointer-events-none fixed -left-[9999px] top-0 h-[180px] w-[320px] opacity-0"
        }
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-200/70 bg-white/80 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 text-amber-800">
              <Music className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-xs font-semibold text-[#291804]">
                Time
              </p>
              <p className="truncate font-mono text-[10px] text-amber-900/70">
                Hans Zimmer · Inception
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            tabIndex={open ? 0 : -1}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-amber-200 bg-white text-amber-950 transition-colors hover:border-amber-600 hover:bg-amber-700 hover:text-white"
            aria-label="Close music player"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Single persistent YouTube IFrame API mount point */}
        <div className="relative aspect-video w-full bg-[#1C1917]">
          <div ref={playerHostRef} className="h-full w-full" />
        </div>

        {/* Subtle footer note */}
        <div className="flex items-center justify-between border-t border-amber-200/70 bg-white/70 px-3.5 py-2 font-mono text-[10px] text-amber-900/70">
          <span>Starts at 1:00</span>
          <span>{isPlaying ? "Now playing" : "Tap play to listen"}</span>
        </div>
      </div>

      {/* Floating pill when card is closed */}
      {!open &&
        (autoplayBlocked && !isPlaying ? (
          <button
            type="button"
            onClick={handleEnableMusic}
            aria-label="Tap to enable music: Time by Hans Zimmer"
            className="group inline-flex items-center gap-2 rounded-full border border-amber-300/90 bg-[#FFFDF7]/95 px-3.5 py-2 font-mono text-[11px] font-medium text-amber-950 shadow-[0_10px_30px_-10px_rgba(180,120,10,0.28)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-600 hover:bg-white sm:px-4"
          >
            <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-700 text-white transition-transform duration-200 group-hover:scale-105">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-45" />
              <Music className="relative h-3 w-3" />
            </span>
            <span>Tap to enable music</span>
          </button>
        ) : isPlaying ? (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/90 bg-[#FFFDF7]/95 py-1.5 pl-3 pr-1.5 font-mono text-[11px] font-medium text-amber-950 shadow-[0_10px_30px_-10px_rgba(180,120,10,0.28)] backdrop-blur-md sm:pl-3.5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-label="Open music player: Time by Hans Zimmer"
              className="group inline-flex items-center gap-2 transition-colors hover:text-amber-700"
            >
              <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-700 text-white transition-transform duration-200 group-hover:scale-105">
                <Music className="h-3 w-3" />
              </span>
              <span>Playing · Time</span>
            </button>
            <button
              type="button"
              onClick={handlePause}
              aria-label="Pause music"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-amber-200 bg-white text-amber-950 transition-colors hover:border-amber-600 hover:bg-amber-700 hover:text-white"
            >
              <Pause className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-label="Listen to Time by Hans Zimmer"
            className="group inline-flex items-center gap-2 rounded-full border border-amber-300/90 bg-[#FFFDF7]/95 px-3.5 py-2 font-mono text-[11px] font-medium text-amber-950 shadow-[0_10px_30px_-10px_rgba(180,120,10,0.28)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-600 hover:bg-white sm:px-4"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-700 text-white transition-transform duration-200 group-hover:scale-105">
              <Music className="h-3 w-3" />
            </span>
            <span>Listen to Time</span>
          </button>
        ))}
    </div>
  );
}

/**
 * Main Portfolio Application Component
 */
export default function App() {
  const gsapLoaded = useExternalScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js");
  const stLoaded = useExternalScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState({ num: "01", label: "Hero" });
  const [scrollPct, setScrollPct] = useState(0);
  const [photoSrc, setPhotoSrc] = useState("/profile.jpg");
  const [photoError, setPhotoError] = useState(false);
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === "undefined") return false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return false;
    try {
      return sessionStorage.getItem("paras_portfolio_booted") !== "true";
    } catch (_) {
      return true;
    }
  });

  const mainRef = useRef(null);

  // Inject Google Fonts & Custom CSS animations
  useEffect(() => {
    const fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href =
      "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap";
    document.head.appendChild(fontLink);

    const styleTag = document.createElement("style");
    styleTag.innerHTML = `
      :root {
        --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        --font-display: 'Space Grotesk', 'Inter', sans-serif;
        --font-mono: 'JetBrains Mono', monospace;
      }
      html {
        background-color: #FFFDF7;
        color: #291804;
        scroll-behavior: smooth;
      }
      body {
        font-family: var(--font-sans);
        background-color: #FFFDF7;
        color: #291804;
        overflow-x: clip;
        -webkit-font-smoothing: antialiased;
      }
      .font-display { font-family: var(--font-display); }
      .font-mono { font-family: var(--font-mono); }

      @keyframes fadeInUp {
        from { opacity: 0; transform: translate3d(0, 8px, 0); }
        to { opacity: 1; transform: translate3d(0, 0, 0); }
      }

      @keyframes marqueeLeft {
        0% { transform: translate3d(0, 0, 0); }
        100% { transform: translate3d(-50%, 0, 0); }
      }
      @keyframes marqueeRight {
        0% { transform: translate3d(-50%, 0, 0); }
        100% { transform: translate3d(0, 0, 0); }
      }
      .animate-marquee-left {
        animation: marqueeLeft 28s linear infinite;
      }
      .animate-marquee-right {
        animation: marqueeRight 30s linear infinite;
      }
      .marquee-container:hover .animate-marquee-left,
      .marquee-container:hover .animate-marquee-right {
        animation-play-state: paused;
      }

      @keyframes hobbyLift {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }
      @keyframes hobbySwim {
        0%, 100% { transform: translateX(-6px) translateY(0px); }
        50% { transform: translateX(6px) translateY(-3px); }
      }
      @keyframes hobbySwing {
        0%, 100% { transform: rotate(-18deg); }
        50% { transform: rotate(16deg); }
      }
      @keyframes hobbyShuttle {
        0%, 100% { transform: translate(-6px, 0px); }
        50% { transform: translate(6px, -10px); }
      }
      @keyframes hobbyRun {
        0%, 100% { transform: translateY(0px) translateX(-4px); }
        50% { transform: translateY(-6px) translateX(4px); }
      }
      @keyframes waterFlow {
        0% { transform: translateX(0px); }
        100% { transform: translateX(40px); }
      }
      .animate-hobby-lift { animation: hobbyLift 1.8s ease-in-out infinite; }
      .animate-hobby-swim { animation: hobbySwim 2.2s ease-in-out infinite; }
      .animate-hobby-swing { animation: hobbySwing 1.4s ease-in-out infinite; }
      .animate-hobby-shuttle { animation: hobbyShuttle 1.4s ease-in-out infinite; }
      .animate-hobby-run { animation: hobbyRun 0.65s ease-in-out infinite; }
      .animate-water-flow-slow { animation: waterFlow 3.4s linear infinite; }
      .animate-water-flow-fast { animation: waterFlow 2.2s linear infinite; }

      @media (prefers-reduced-motion: reduce) {
        .animate-marquee-left,
        .animate-marquee-right {
          animation: none !important;
        }
      }
    `;
    document.head.appendChild(styleTag);

    return () => {
      document.head.removeChild(fontLink);
      document.head.removeChild(styleTag);
    };
  }, []);

  // Native scroll listener for scroll percentage indicator (works cleanly with laptop touchpads)
  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollPct(Math.round(progress * 100));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Smooth anchor link handler using native browser scroll
  const handleAnchorClick = (e, href) => {
    if (!href || !href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    target.scrollIntoView({ behavior: "smooth" });
  };

  // Initialize GSAP + ScrollTrigger animations
  useEffect(() => {
    if (!gsapLoaded || !stLoaded || showIntro) return;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      // Hero letters rise in one by one
      gsap.from(".hero-letter", {
        yPercent: 110,
        opacity: 0,
        duration: 0.75,
        stagger: 0.032,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".hero-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        delay: 0.25,
        ease: "power2.out",
        clearProps: "transform",
      });

      // Cinematic Hero Scroll Parallax (desktop & subtle on mobile)
      gsap.to(".hero-portrait-parallax", {
        yPercent: isMobile ? 4 : 10,
        scale: isMobile ? 1.03 : 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: "#top",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero-copy-parallax", {
        y: isMobile ? -18 : -44,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: {
          trigger: "#top",
          start: "top top",
          end: "80% top",
          scrub: true,
        },
      });

      // Top thin scroll progress bar
      gsap.to(".top-scroll-progress", {
        scaleX: 1,
        ease: "none",
        transformOrigin: "left center",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      // Section tracker for floating bottom-right indicator pill
      const sectionMeta = [
        { selector: "#top", num: "01", label: "Hero" },
        { selector: "#about", num: "02", label: "Journey" },
        { selector: "#education", num: "03", label: "Education" },
        { selector: "#skills", num: "04", label: "Skills" },
        { selector: "#projects", num: "05", label: "Projects" },
        { selector: "#hackathons", num: "06", label: "Hackathons" },
        { selector: "#sports", num: "07", label: "Sports" },
        { selector: "#contact", num: "08", label: "Contact" },
      ];
      sectionMeta.forEach(({ selector, num, label }) => {
        const el = document.querySelector(selector);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          end: "bottom 45%",
          onEnter: () => setActiveSection({ num, label }),
          onEnterBack: () => setActiveSection({ num, label }),
        });
      });

      // Masked section headings slide up on scroll
      gsap.utils.toArray(".mask-heading").forEach((heading) => {
        const words = heading.querySelectorAll(".mask-word");
        gsap.from(words, {
          yPercent: 108,
          opacity: 0,
          duration: 0.72,
          stagger: 0.055,
          ease: "power3.out",
          scrollTrigger: {
            trigger: heading,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Timeline line draws itself on scroll
      const timelineLine = document.querySelector(".timeline-progress-line");
      if (timelineLine) {
        gsap.fromTo(
          timelineLine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "top center",
            scrollTrigger: {
              trigger: ".timeline-container",
              start: "top 72%",
              end: "bottom 68%",
              scrub: true,
            },
          }
        );
      }

      // Active milestone dots pop in as line reaches them
      gsap.utils.toArray(".timeline-dot").forEach((dot) => {
        gsap.fromTo(
          dot,
          { scale: 0.5, opacity: 0.35 },
          {
            scale: 1.15,
            opacity: 1,
            duration: 0.35,
            ease: "back.out(2)",
            scrollTrigger: {
              trigger: dot,
              start: "top 74%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      // Timeline items & achievements fade in with crisp subtle scale
      gsap.utils.toArray(".reveal-item").forEach((el) => {
        gsap.from(el, {
          y: isMobile ? 18 : 28,
          opacity: 0,
          scale: 0.985,
          duration: 0.68,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Upgraded Pin & Stack Project Cards: previous card scales down & dims as next slides over
      if (!isMobile) {
        const cards = gsap.utils.toArray(".project-stack-card");
        cards.forEach((card, i) => {
          if (i < cards.length - 1) {
            const nextCard = cards[i + 1];
            gsap.to(card, {
              scale: 0.94,
              opacity: 0.62,
              ease: "none",
              transformOrigin: "top center",
              scrollTrigger: {
                trigger: nextCard,
                start: "top 80%",
                end: "top 20%",
                scrub: true,
              },
            });
          }
        });
      }

      // Count-up real milestone numbers (88%, 88.2, 2026)
      gsap.utils.toArray(".count-up").forEach((el) => {
        const targetVal = parseFloat(el.getAttribute("data-target") || "0");
        const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
        const suffix = el.getAttribute("data-suffix") || "";
        const obj = { val: 0 };

        gsap.to(obj, {
          val: targetVal,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = obj.val.toFixed(decimals) + suffix;
          },
        });
      });
    }, mainRef);

    return () => ctx.revert();
  }, [gsapLoaded, stLoaded, showIntro]);

  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Education", href: "#education" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Hackathons", href: "#hackathons" },
    { label: "Sports", href: "#sports" },
    { label: "Contact", href: "#contact" },
  ];

  const stripOneSkills = [
    "Python (Fundamentals)",
    "Git",
    "GitHub",
    "AI Fundamentals",
    "Version Control",
    "Web Development (Learning)",
  ];

  const stripTwoSkills = [
    "Problem Solving",
    "Open Source Workflows",
    "Artificial Intelligence",
    "Software Development",
    "Interactive 3D Web",
    "Competitive Programming",
  ];

  const projects = [
    {
      index: "01 / 03",
      title: "HOROLOGY 3D",
      category: "Interactive 3D Web Development",
      description:
        "An interactive luxury watch showcase website featuring cinematic animations and 3D visual presentation.",
      work: [
        "Interactive watch presentation & rotation",
        "Cinematic introductory animation & smooth transitions",
        "React and TypeScript components",
        "Vite development environment & Vercel deployment",
      ],
      tags: ["Vite", "React", "TypeScript", "3D Web Assets", "Vercel"],
      liveUrl: "https://horology-3d-eta.vercel.app",
      githubUrl: "https://github.com/paras7117/horology-3d-",
      visual: "horology",
      status: "Live",
    },
    {
      index: "02 / 03",
      title: "ZEROHOUR",
      category: "AI Chatbot & Productivity (Ongoing Project)",
      description:
        "A futuristic productivity-oriented application combining an AI chatbot with time-management features. Currently presented honestly as an ongoing project.",
      work: [
        "Planned: AI chatbot powered by Groq",
        "Digital clock, stopwatch & countdown timer",
        "25-minute focus timer & mission log",
        "Futuristic interface with animated UX",
      ],
      tags: ["Ongoing", "AI Chatbot", "Productivity", "Groq (Planned)"],
      liveUrl: "https://zerohour-stech14.vercel.app/",
      githubUrl: "https://github.com/paras7117/Zerohour",
      visual: "zerohour",
      status: "Live",
    },
    {
      index: "03 / 03",
      title: "HIGHLIGHTED PAGERANK",
      category: "Technical / Web Project",
      description: "A technical web project hosted on Vercel.",
      work: ["Deployed on Vercel"],
      tags: ["Web Project", "Vercel"],
      liveUrl: "https://minigoogle-rouge.vercel.app/",
      githubUrl: null,
      visual: "pagerank",
      status: "Live",
    },
  ];

  const milestones = [
    {
      year: "Schooling",
      title: "Karnal, Haryana",
      desc: "Completed my schooling in Karnal and worked towards building a strong academic foundation.",
      stat: null,
    },
    {
      year: "Class 12",
      title: "Academic Milestone",
      desc: "Completed Class 12 with strong academic consistency and discipline.",
      stat: { value: "88", decimals: "0", suffix: "%", label: "Class 12 Marks" },
    },
    {
      year: "JEE Main",
      title: "Engineering Entrance Preparation",
      desc: "Prepared rigorously for the JEE examination and strengthened problem-solving skills.",
      stat: { value: "88.2", decimals: "1", suffix: "", label: "Percentile" },
    },
    {
      year: "Discovery",
      title: "Passion for Computer Science & AI",
      desc: "Developed a deep interest in Computer Science, programming, and Artificial Intelligence.",
      stat: null,
    },
    {
      year: "2026",
      title: "Newton School of Technology, Rishihood University",
      desc: "Joined to pursue Computer Science Engineering (Artificial Intelligence) — First Year, First Semester.",
      stat: { value: "2026", decimals: "0", suffix: "", label: "Joining Year" },
    },
  ];

  const firstName = "Paras".split("");
  const lastName = "Choudhary".split("");

  return (
    <div ref={mainRef} className="min-h-screen bg-[#FFFDF7] text-[#291804] selection:bg-amber-600 selection:text-white">
      {/* Boot-up Intro Overlay */}
      {showIntro && <BootIntro onComplete={() => setShowIntro(false)} />}

      {/* Sticky Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-amber-200/70 bg-[#FFFDF7]/90 backdrop-blur-md">
        {/* Top thin 2px scroll progress bar */}
        <div
          className="top-scroll-progress pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-700 will-change-transform"
          aria-hidden="true"
        />
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <a
            href="#top"
            onClick={(e) => handleAnchorClick(e, "#top")}
            className="font-display text-sm font-semibold tracking-tight text-[#291804] sm:text-base"
          >
            Paras Choudhary
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className="text-xs font-medium text-amber-900/70 transition-colors hover:text-amber-950"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-white p-2 text-amber-950 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav className="border-t border-amber-200/70 bg-[#FFFDF7] px-5 py-4 md:hidden">
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  className="text-sm font-medium text-amber-900/80 hover:text-amber-950"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* 1. HERO SECTION - Full-screen uppercase name */}
        <section className="relative flex min-h-[calc(100vh-65px)] flex-col justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_20%,rgba(253,224,71,0.28),transparent_55%)] px-5 py-16 sm:px-8">
          <div className="hero-copy-parallax mx-auto w-full max-w-[96rem] space-y-8 text-center will-change-transform">
            {/* Availability Badge */}
            <div className="hero-reveal inline-flex items-center gap-2 rounded-full border border-amber-300/80 bg-white/90 px-4 py-1.5 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
              </span>
              <span className="text-xs font-medium text-amber-950">Available for work</span>
            </div>

            {/* Full-screen Giant Uppercase Name */}
            <h1 className="font-display font-bold uppercase tracking-tighter text-black leading-[0.88] text-[14vw] sm:text-[13vw] lg:text-[11.5vw]">
              <span className="block overflow-hidden">
                {firstName.map((ch, i) => (
                  <span key={i} className="hero-letter inline-block will-change-transform">
                    {ch}
                  </span>
                ))}
              </span>
              <span className="block overflow-hidden text-black">
                {lastName.map((ch, i) => (
                  <span key={i} className="hero-letter inline-block will-change-transform">
                    {ch}
                  </span>
                ))}
              </span>
            </h1>

            {/* Role & Tagline */}
            <p className="hero-reveal mx-auto max-w-3xl font-mono text-xs uppercase tracking-widest text-amber-900/75 sm:text-sm">
              Aspiring Software Developer &nbsp;|&nbsp; Computer Science &amp; AI Student &nbsp;|&nbsp; Technology Enthusiast
            </p>

            {/* Hero CTAs */}
            <div className="hero-reveal flex flex-wrap items-center justify-center gap-3 pt-2">
              <MagneticButton
                href="#about"
                onClick={(e) => handleAnchorClick(e, "#about")}
                className="rounded-full bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 px-7 py-3.5 text-xs font-medium text-white shadow-md hover:brightness-110 sm:text-sm"
              >
                Explore My Journey
                <ArrowUpRight className="ml-1.5 h-4 w-4" />
              </MagneticButton>
              <MagneticButton
                href="https://github.com/paras7117"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-amber-300 bg-white px-7 py-3.5 text-xs font-medium text-amber-950 shadow-sm hover:border-amber-600 sm:text-sm"
              >
                <Github className="mr-2 h-4 w-4" />
                GitHub
              </MagneticButton>
            </div>
          </div>
        </section>

        {/* 2. ABOUT ME & MY JOURNEY (Includes Your Photograph) */}
        <section id="about" className="border-t border-[#E5E7EB] bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Left Copy */}
              <div className="lg:col-span-7 space-y-5">
                <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">01 · About Me &amp; Journey</p>
                <MaskedHeading className="font-display text-3xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
                  From Karnal to Technology
                </MaskedHeading>
                <blockquote className="border-l-2 border-[#111111] pl-5 text-base font-medium leading-relaxed text-[#374151] sm:text-lg">
                  &ldquo;Started in Karnal. Built an academic foundation. Entered the world of Computer Science and
                  Artificial Intelligence. Now learning, building and creating things that matter.&rdquo;
                </blockquote>
                <div className="space-y-3 text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
                  <p>
                    Hi, I&apos;m Paras Choudhary. An aspiring software developer and Computer Science &amp; Artificial
                    Intelligence student at Newton School of Technology, Rishihood University. Originally from Karnal,
                    Haryana, my journey into technology is driven by curiosity, continuous learning and the desire to turn
                    ideas into reality.
                  </p>
                  <p>
                    I enjoy exploring programming, experimenting with new technologies and building interactive digital
                    experiences. From developing web projects to exploring AI-powered applications, I believe in learning
                    by building and improving with every project. I am currently focused on strengthening my programming
                    fundamentals, exploring software development and creating products that solve real problems.
                  </p>
                </div>
              </div>

              {/* Right Portrait Frame */}
              <div className="reveal-item lg:col-span-5">
                <div className="relative mx-auto max-w-sm lg:max-w-none">
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-3xl border border-[#E5E7EB] bg-[#FAFAFA] shadow-[0_30px_80px_-24px_rgba(0,0,0,0.12)]">
                    {!photoError ? (
                      <img
                        src={photoSrc}
                        alt="Paras Choudhary"
                        className="h-full w-full object-cover object-top"
                        onError={() => setPhotoError(true)}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#6B7280]">
                        <span className="font-display text-4xl font-semibold text-[#111111]">PC</span>
                        <p className="mt-2 font-mono text-[11px] uppercase tracking-wider">
                          Paras Choudhary
                        </p>
                        <p className="mt-2 text-xs text-[#6B7280]">
                          Local image not found in preview. Click below to select your photo:
                        </p>
                        <label className="mt-4 cursor-pointer rounded-full bg-[#111111] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#27272A]">
                          Upload Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const url = URL.createObjectURL(file);
                                setPhotoSrc(url);
                                setPhotoError(false);
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between px-1 text-xs text-[#6B7280]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      Karnal, Haryana, India
                    </span>
                    <span className="font-mono">NST · 2026</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive 3D Train Journey */}
            <KarnalTrain3D />

            {/* Vertical Timeline with self-drawing line */}
            <div className="timeline-container relative mt-14 max-w-3xl pl-8 sm:pl-12">
              <div className="absolute left-[11px] top-2 bottom-2 w-px bg-[#E5E7EB] sm:left-[15px]" />
              <div className="timeline-progress-line absolute left-[11px] top-2 bottom-2 w-px origin-top bg-[#111111] sm:left-[15px]" />

              <div className="space-y-10">
                {milestones.map((item, idx) => (
                  <div key={idx} className="reveal-item relative">
                    <span className="timeline-dot absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#111111] bg-white shadow-[0_0_0_4px_rgba(17,17,17,0.06)] will-change-transform sm:-left-[33px]" />
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#6B7280]">
                          {item.year}
                        </span>
                        <h3 className="font-display text-lg font-semibold text-[#111111]">{item.title}</h3>
                        <p className="max-w-xl text-sm leading-relaxed text-[#4B5563]">{item.desc}</p>
                      </div>
                      {item.stat && (
                        <div className="shrink-0 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2.5 text-left sm:text-right">
                          <div
                            className="count-up font-display text-2xl font-semibold text-[#111111] tabular-nums"
                            data-target={item.stat.value}
                            data-decimals={item.stat.decimals}
                            data-suffix={item.stat.suffix}
                          >
                            0{item.stat.suffix}
                          </div>
                          <div className="text-[11px] text-[#6B7280]">{item.stat.label}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. EDUCATION */}
        <section id="education" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-10 space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">02 · Education</p>
              <MaskedHeading className="font-display text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
                Academic Foundation
              </MaskedHeading>
            </div>

            <div className="reveal-item rounded-3xl border border-[#E5E7EB] bg-white p-7 shadow-sm sm:p-10">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
                <div className="space-y-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA]">
                    <GraduationCap className="h-5 w-5 text-[#111111]" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#111111]">
                    Newton School of Technology, Rishihood University
                  </h3>
                  <p className="text-sm font-medium text-[#374151] sm:text-base">
                    Computer Science Engineering (Artificial Intelligence)
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-sm text-[#6B7280]">
                    <MapPin className="h-4 w-4" />
                    Hometown: Karnal, Haryana, India
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 md:flex-col md:items-end">
                  <span className="rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-1.5 font-mono text-xs text-[#111111]">
                    Joining Year: 2026
                  </span>
                  <span className="rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-1.5 font-mono text-xs text-[#4B5563]">
                    First Year · First Semester
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. TECHNICAL SKILLS */}
        <section id="skills" className="border-t border-[#E5E7EB] bg-white py-20 sm:py-28 overflow-hidden">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">03 · Technical Skills</p>
              <MaskedHeading className="font-display text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
                Tools &amp; Learning Journey
              </MaskedHeading>
              <p className="text-sm leading-relaxed text-[#4B5563]">
                An honest snapshot of what I work with today as a first-year CS &amp; AI student focused on building
                strong fundamentals.
              </p>
            </div>
          </div>

          {/* Two opposite endless scrolling marquee strips */}
          <div className="marquee-container space-y-3.5 py-2">
            <div className="flex w-max animate-marquee-left gap-3">
              {[...stripOneSkills, ...stripOneSkills, ...stripOneSkills].map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-5 py-2.5 text-xs font-medium text-[#111111] whitespace-nowrap sm:text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
            <div className="flex w-max animate-marquee-right gap-3">
              {[...stripTwoSkills, ...stripTwoSkills, ...stripTwoSkills].map((skill, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-xs font-medium text-[#4B5563] whitespace-nowrap sm:text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Concise Honest Structured Grid */}
          <div className="mx-auto mt-14 max-w-6xl px-5 sm:px-8">
            <div className="grid gap-5 md:grid-cols-3">
              <Tilt3DCard className="reveal-item rounded-2xl border border-amber-200/80 bg-[#FFFDF7] p-6 space-y-3 shadow-sm">
                <Code2 className="h-5 w-5 text-amber-800" />
                <h3 className="font-display text-lg font-semibold text-[#291804]">Programming</h3>
                <p className="text-sm text-amber-950/75">
                  <span className="font-medium text-[#291804]">Python</span> — Building strong programming
                  fundamentals and problem-solving habits.
                </p>
              </Tilt3DCard>
              <Tilt3DCard className="reveal-item rounded-2xl border border-amber-200/80 bg-[#FFFDF7] p-6 space-y-3 shadow-sm">
                <GitBranch className="h-5 w-5 text-amber-800" />
                <h3 className="font-display text-lg font-semibold text-[#291804]">Tools &amp; Workflow (S &amp; AI)</h3>
                <p className="text-sm text-amber-950/75">
                  <span className="font-medium text-[#291804]">Git &amp; GitHub</span> — Version control, repository
                  navigation, branching, and collaboration.
                </p>
              </Tilt3DCard>
              <Tilt3DCard className="reveal-item rounded-2xl border border-amber-200/80 bg-[#FFFDF7] p-6 space-y-3 shadow-sm">
                <Cpu className="h-5 w-5 text-amber-800" />
                <h3 className="font-display text-lg font-semibold text-[#291804]">Foundations</h3>
                <p className="text-sm text-amber-950/75">
                  <span className="font-medium text-[#291804]">AI Fundamentals</span> — Exploring core concepts in
                  Artificial Intelligence and modern applications.
                </p>
              </Tilt3DCard>
            </div>
          </div>
        </section>

        {/* 5. PROJECTS (Large numbered stacking cards) */}
        <section id="projects" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-14 space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">04 · Selected Projects</p>
              <MaskedHeading className="font-display text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
                Building &amp; Exploring
              </MaskedHeading>
            </div>

            <div className="space-y-8">
              {projects.map((project, idx) => (
                <article
                  key={project.title}
                  className="group lg:sticky overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-[0_20px_60px_-25px_rgba(0,0,0,0.08)] transition-all duration-300"
                  style={{ top: `${96 + idx * 24}px` }}
                >
                  <div className="grid lg:grid-cols-12">
                    {/* Visual */}
                    <div className="min-h-[260px] overflow-hidden border-b border-[#E5E7EB] lg:col-span-5 lg:min-h-[380px] lg:border-b-0 lg:border-r">
                      <ProjectVisual type={project.visual} liveUrl={project.liveUrl} title={project.title} />
                    </div>

                    {/* Content */}
                    <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
                      <div className="space-y-5">
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-mono text-xs font-semibold tracking-widest text-[#6B7280]">
                            {project.index}
                          </span>
                          <span className="rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-1 font-mono text-[11px] font-medium text-[#111111]">
                            {project.status}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
                            {project.title}
                          </h3>
                          <p className="mt-1 font-mono text-xs text-[#6B7280]">{project.category}</p>
                        </div>

                        <p className="text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
                          {project.description}
                        </p>

                        <ul className="grid gap-1.5 text-xs text-[#4B5563] sm:grid-cols-2 sm:text-[13px]">
                          {project.work.map((item, wIdx) => (
                            <li key={wIdx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#111111]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap gap-2 pt-1">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-1 font-mono text-[11px] text-[#374151]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {(project.liveUrl || project.githubUrl) && (
                        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#F3F4F6] pt-6">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#27272A]"
                            >
                              Live Website
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-5 py-2.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
                            >
                              <Github className="h-3.5 w-3.5" />
                              GitHub
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. HACKATHONS & OPEN SOURCE */}
        <section id="hackathons" className="border-t border-[#E5E7EB] bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">
                05 · Hackathons &amp; Technical Activities
              </p>
              <MaskedHeading className="font-display text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
                Hackathons &amp; Participation
              </MaskedHeading>
              <p className="text-sm text-[#4B5563]">
                Learning through participation, problem-solving, collaboration, and version control workflows.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {[
                {
                  title: "ICPC Participation",
                  desc: "Exploring competitive problem-solving and algorithmic thinking through participation.",
                },
                {
                  title: "Hacktober Participation",
                  desc: "Engaging with developer communities and learning open-source collaboration practices.",
                },
                {
                  title: "Clone and Conquer Participation",
                  desc: "Hands-on experience building and collaborating under time constraints.",
                },
              ].map((item) => (
                <Tilt3DCard
                  key={item.title}
                  className="reveal-item rounded-2xl border border-amber-200/80 bg-[#FFFDF7] p-6 space-y-2.5 shadow-sm"
                >
                  <span className="inline-block rounded-full border border-amber-200 bg-white px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-800">
                    Participation
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#291804]">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-amber-950/75">{item.desc}</p>
                </Tilt3DCard>
              ))}
            </div>
          </div>
        </section>

        {/* 7. SPORTS & ACHIEVEMENTS */}
        <section id="sports" className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">06 · Sports &amp; Achievements</p>
              <MaskedHeading className="font-display text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
                Discipline Beyond the Desk
              </MaskedHeading>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Tilt3DCard className="reveal-item flex items-start gap-5 rounded-3xl border border-amber-200/80 bg-white p-7 shadow-sm sm:p-9">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 text-amber-700">
                  <Award className="h-7 w-7" />
                </div>
                <div className="space-y-1.5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-700">
                    State-Level Achievement
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#291804]">
                    Bronze Medal – State Skating Championship
                  </h3>
                  <p className="text-sm leading-relaxed text-amber-950/75">
                    Won a bronze medal competing at the State Skating Championship.
                  </p>
                </div>
              </Tilt3DCard>

              <Tilt3DCard className="reveal-item flex items-start gap-5 rounded-3xl border border-amber-200/80 bg-white p-7 shadow-sm sm:p-9">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50 text-yellow-700">
                  <Trophy className="h-7 w-7" />
                </div>
                <div className="space-y-1.5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-yellow-700">
                    College-Level Achievement
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#291804]">
                    Gold Medal – College Swimming GC
                  </h3>
                  <p className="text-sm leading-relaxed text-amber-950/75">
                    Won a gold medal in the College Swimming General Championship (GC).
                  </p>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </section>

        {/* 8. BEYOND TECHNOLOGY */}
        <section className="border-t border-[#E5E7EB] bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mb-12 max-w-2xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">07 · Beyond Technology</p>
              <MaskedHeading className="font-display text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
                Hobbies &amp; Interests
              </MaskedHeading>
              <p className="text-sm leading-relaxed text-[#4B5563]">
                Beyond technology, I enjoy strength training, swimming, badminton and running. I value an active
                lifestyle and enjoy participating in activities that encourage discipline, consistency and personal
                growth.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  type: "gym",
                  icon: Dumbbell,
                  title: "Fitness & Strength Training",
                  desc: "Passionate about strength training, physical fitness and maintaining an active lifestyle.",
                },
                {
                  type: "swimming",
                  icon: Waves,
                  title: "Swimming",
                  desc: "Enjoy swimming and continuously developing aquatic skills.",
                },
                {
                  type: "badminton",
                  icon: Zap,
                  title: "Badminton",
                  desc: "Interested in badminton, competitive play and recreational sports.",
                },
                {
                  type: "running",
                  icon: Activity,
                  title: "Running",
                  desc: "Enjoy running and outdoor fitness activities for endurance and focus.",
                },
              ].map((hobby) => {
                const Icon = hobby.icon;
                return (
                  <Tilt3DCard
                    key={hobby.title}
                    className="reveal-item rounded-2xl border border-amber-200/80 bg-[#FFFDF7] p-6 space-y-3 shadow-sm transition-colors hover:bg-white"
                  >
                    <div className="overflow-hidden rounded-xl border border-amber-100 bg-white/90 px-2 pt-2">
                      <HobbyCharacter type={hobby.type} />
                    </div>
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-amber-200 bg-white">
                      <Icon className="h-4 w-4 text-amber-800" />
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#291804]">{hobby.title}</h3>
                    <p className="text-xs leading-relaxed text-amber-950/75 sm:text-sm">{hobby.desc}</p>
                  </Tilt3DCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. FUTURE GOALS */}
        <section className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="reveal-item max-w-3xl space-y-4">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">08 · Future Goals</p>
              <MaskedHeading className="font-display text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
                Looking Ahead
              </MaskedHeading>
              <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
                As a first-year Computer Science &amp; AI student, my focus is on strengthening programming
                fundamentals, building real-world AI-powered products, contributing meaningfully to open source, and
                growing steadily into a well-rounded software developer who creates thoughtful, useful technology.
              </p>
            </div>
          </div>
        </section>

        {/* 10. CONTACT */}
        <section id="contact" className="border-t border-[#E5E7EB] bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-3xl space-y-6">
              <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">09 · Contact</p>
              <MaskedHeading className="font-display text-4xl font-semibold tracking-tight text-[#111111] sm:text-6xl">
                Let&apos;s build something meaningful.
              </MaskedHeading>
              <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
                Always open to connecting, learning from fellow builders, collaborating on projects, and exploring new
                opportunities.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <MagneticButton
                  href="https://github.com/paras7117"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#111111] px-6 py-3.5 text-sm font-medium text-white shadow-sm hover:bg-[#27272A]"
                >
                  <Github className="mr-2 h-4 w-4" />
                  GitHub (@paras7117)
                </MagneticButton>

                <MagneticButton
                  href="mailto:paraschoudhary138@gmail.com"
                  className="rounded-full border border-[#E5E7EB] bg-white px-6 py-3.5 text-sm font-medium text-[#111111] shadow-sm hover:border-[#111111]"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  paraschoudhary138@gmail.com
                </MagneticButton>

                <MagneticButton
                  href="https://www.linkedin.com/in/paras-choudhary-a139aa42a/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#E5E7EB] bg-white px-6 py-3.5 text-sm font-medium text-[#111111] shadow-sm hover:border-[#111111]"
                >
                  <Linkedin className="mr-2 h-4 w-4" />
                  LinkedIn
                </MagneticButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#E5E7EB] bg-[#FAFAFA] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-xs text-[#6B7280] sm:flex-row sm:px-8">
          <p>© 2026 Paras Choudhary · Karnal, Haryana, India</p>
          <p className="font-mono">Built with curiosity, learning &amp; consistency.</p>
        </div>
      </footer>

      {/* Subtle Floating Section Indicator Pill */}
      <div
        className="pointer-events-none fixed bottom-5 right-5 z-30 hidden items-center gap-2.5 rounded-full border border-[#E5E7EB] bg-white/90 px-3.5 py-2 font-mono text-[11px] text-[#374151] shadow-sm backdrop-blur-md sm:inline-flex"
        aria-hidden="true"
      >
        <span className="font-semibold text-[#111111]">{activeSection.num}</span>
        <span className="h-3 w-px bg-[#E5E7EB]" />
        <span>{activeSection.label}</span>
        <span className="floating-scroll-pct ml-1 text-[#9CA3AF] tabular-nums">{scrollPct}%</span>
      </div>

      {/* Floating Music Player */}
      <FloatingMusicPlayer />
    </div>
  );
}