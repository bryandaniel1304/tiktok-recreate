"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { cn } from "@/lib/cn";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/scrollLock";
import { scrollToSection, useArus } from "@/lib/store";

const NAV_LINKS = [
  { id: "tonton", label: "Tonton" },
  { id: "jelajah", label: "Jelajah" },
  { id: "kreator", label: "Kreator" },
  { id: "cara-kerja", label: "Cara Kerja" },
];

export function ArusMark({ size = 30 }: { size?: number }) {
  return (
    <span className="arus-mark" style={{ width: size, height: size, borderRadius: size * 0.32 }} aria-hidden="true">
      <svg viewBox="0 0 32 32" width={size * 0.7} height={size * 0.7} fill="none">
        <path d="M4 11.5c3.2-3.4 6.4-3.4 9.6 0s6.4 3.4 9.6 0 5.6-3.4 8.8 0" stroke="#031216" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M4 17c3.2-3.4 6.4-3.4 9.6 0s6.4 3.4 9.6 0 5.6-3.4 8.8 0" stroke="#031216" strokeWidth="2.5" strokeLinecap="round" opacity="0.72" />
        <path d="M4 22.5c3.2-3.4 6.4-3.4 9.6 0s6.4 3.4 9.6 0 5.6-3.4 8.8 0" stroke="#031216" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
      </svg>
    </span>
  );
}

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="arus-brand">
      <ArusMark size={compact ? 26 : 30} />
      <span className="arus-wordmark">
        ARUS<span>.</span>
      </span>
      {compact ? null : <span className="arus-brand-tag">TIKTOK RECREATE</span>}
    </span>
  );
}

export function Preloader() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"idle" | "loading" | "leaving" | "done">("idle");

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("arus-intro-v1") === "1";
      window.sessionStorage.setItem("arus-intro-v1", "1");
    } catch {
      seen = false;
    }
    if (seen || reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- skip intro for repeat visits / reduced motion
      setPhase("done");
      return;
    }
    setPhase("loading");
    const leave = window.setTimeout(() => setPhase("leaving"), 980);
    const done = window.setTimeout(() => setPhase("done"), 1820);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(done);
    };
  }, [reduced]);

  const visible = phase === "loading" || phase === "leaving";

  useEffect(() => {
    if (!visible) return;
    lockBodyScroll();
    return unlockBodyScroll;
  }, [visible]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="arus-preloader"
          className={cn("arus-preloader", phase === "leaving" && "is-leaving")}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.72, ease: [0.77, 0, 0.175, 1] }}
          aria-hidden="true"
        >
          <div className="arus-preloader-top">
            <span>TIKTOK RECREATE / ARUS</span>
            <span>EDISI 01 — 2026</span>
          </div>
          <div className="arus-preloader-center">
            <span className="arus-preloader-outline">ARUS</span>
            <div className="arus-preloader-core">
              <ArusMark size={54} />
              <span className="arus-preloader-title">Bukan cuma scroll.</span>
              <span className="arus-preloader-caption">Menyelaraskan arus dengan maumu…</span>
            </div>
          </div>
          <div className="arus-preloader-waves" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="arus-preloader-foot">
            <span>26 VIDEO · 12 KREATOR · 3 MODE ARUS</span>
            <span>JAKARTA / 2026</span>
          </div>
          <div className="arus-preloader-bar">
            <span />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.35 });
  return <motion.div className="arus-scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

function useActiveSection(): string {
  const [active, setActive] = useState("tonton");
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const probe = window.innerHeight * 0.42;
      let current = "tonton";
      let closest = -Infinity;
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= probe && top > closest) {
          closest = top;
          current = link.id;
        }
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return active;
}

export function TopNav() {
  const { hydrated, onboardingOpen } = useArus();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = useCallback((id: string) => {
    setMenuOpen(false);
    if (id === "cari") {
      scrollToSection("jelajah");
      window.setTimeout(() => document.getElementById("arus-search")?.focus(), 650);
      return;
    }
    scrollToSection(id);
  }, []);

  return (
    <>
      <header className={cn("arus-nav", scrolled && "is-scrolled")}>
        <div className="arus-container arus-nav-inner">
          <a href="#top" className="arus-nav-brand" aria-label="ARUS — kembali ke atas" onClick={(event) => { event.preventDefault(); scrollToSection("top"); }}>
            <Brand />
          </a>
          <nav className="arus-nav-links" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => (
              <button key={link.id} type="button" className={cn("arus-nav-link", active === link.id && "is-active")} onClick={() => go(link.id)}>
                {link.label}
              </button>
            ))}
          </nav>
          <div className="arus-nav-actions">
            <button type="button" className="arus-nav-search" aria-label="Cari di Jelajah" onClick={() => go("cari")}>
              <Search size={16} aria-hidden="true" />
              <span>Cari</span>
            </button>
            <button type="button" className="arus-btn arus-btn--primary arus-nav-cta" onClick={() => go("tonton")}>
              <span>{hydrated && onboardingOpen ? "Atur arusmu" : "Mulai menonton"}</span>
              <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button type="button" className="arus-nav-burger" aria-label={menuOpen ? "Tutup menu" : "Buka menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>
              {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {menuOpen ? (
          <motion.div className="arus-mobile-menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }}>
            {NAV_LINKS.map((link) => (
              <button key={link.id} type="button" className="arus-mobile-link" onClick={() => go(link.id)}>
                {link.label}
                <ArrowUpRight size={17} aria-hidden="true" />
              </button>
            ))}
            <button type="button" className="arus-mobile-link" onClick={() => go("cari")}>
              Cari di Jelajah
              <Search size={17} aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export function Toast() {
  const { toast } = useArus();
  return (
    <div className="arus-toast-wrap" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            className="arus-toast"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <i aria-hidden="true" />
            <span>{toast.text}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function WaveDivider() {
  return (
    <div className="arus-wave-divider" aria-hidden="true">
      <svg viewBox="0 0 1440 70" preserveAspectRatio="none">
        <path d="M0,38 C180,70 320,6 520,30 C720,54 860,64 1040,34 C1200,8 1320,18 1440,40 L1440,70 L0,70 Z" fill="currentColor" />
      </svg>
    </div>
  );
}
