"use client";

import { useMemo, useRef } from "react";
import { ArrowDown, ArrowUpRight, Gauge, ShieldCheck, Sparkles, Waves } from "lucide-react";
import { useReducedMotion } from "motion/react";
import FlowScene, { type FlowCard } from "./FlowScene";
import { SceneBoundary } from "./SceneBoundary";
import { useInView } from "@/lib/hooks";
import { scrollToSection, useArus } from "@/lib/store";

const HERO_IDS = ["v6", "v1", "v12", "v19", "v4", "v15", "v9"];

function HeroFallback({ cards }: { cards: FlowCard[] }) {
  return (
    <div className="hero-fallback" aria-hidden="true">
      <span className="hero-fallback-glow" />
      {cards.slice(0, 5).map((card, index) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={card.id} src={card.poster} alt="" className={`hero-fallback-card hero-fallback-card--${index + 1}`} />
      ))}
    </div>
  );
}

export function Hero() {
  const reduced = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { threshold: 0.04 });
  const { videos, onboardingOpen, openOnboarding, setFeedTab } = useArus();

  const cards = useMemo<FlowCard[]>(
    () =>
      HERO_IDS.map((id) => videos.find((video) => video.id === id))
        .filter((video): video is NonNullable<typeof video> => Boolean(video))
        .map((video) => ({ id: video.id, poster: video.poster ?? `/images/posters/${video.id}.jpg` })),
    [videos],
  );

  const start = () => {
    if (onboardingOpen) {
      openOnboarding();
      return;
    }
    setFeedTab("foryou");
    scrollToSection("tonton");
  };

  return (
    <section id="top" ref={sectionRef} className="hero" data-section="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-aurora hero-aurora--one" />
        <span className="hero-aurora hero-aurora--two" />
        <span className="hero-aurora hero-aurora--three" />
        <span className="hero-grid" />
      </div>

      <div className="hero-scene">
        <SceneBoundary fallback={<HeroFallback cards={cards} />}>
          <FlowScene cards={cards} active={inView} reduced={reduced} />
        </SceneBoundary>
      </div>
      <div className="hero-grain" aria-hidden="true" />

      <div className="arus-container hero-content">
        <div className="hero-kicker">
          <span className="hero-pill">
            <i className="hero-live" aria-hidden="true" />
            TIKTOK, DIALIRKAN ULANG
          </span>
          <span className="hero-edition">EDISI 01 — DESEMBER 2026</span>
        </div>

        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title" aria-label="Bukan cuma scroll. Ini arus yang ikut kamu.">
            <span className="hero-line">
              <span>BUKAN</span>
            </span>
            <span className="hero-line hero-line--sub">
              <span>
                CUMA <b>SCROLL.</b>
              </span>
            </span>
          </h1>
          <p className="hero-serif">Ini arus yang ikut kamu.</p>
          <p className="hero-lead">
            Feed pendek yang tetap bikin nagih — tapi kali ini kamu yang pegang kendali. Pilih mode, lihat alasan di balik
            setiap video, dan berhenti kalau memang sudah cukup.
          </p>
          <div className="hero-actions">
            <button type="button" className="arus-btn arus-btn--primary arus-btn--lg" onClick={start}>
              <Sparkles size={17} aria-hidden="true" />
              <span>Mulai menonton</span>
            </button>
            <button type="button" className="arus-btn arus-btn--ghost arus-btn--lg" onClick={() => scrollToSection("cara-kerja")}>
              <span>Lihat cara kerja Arus</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </div>

          <div className="hero-proof">
            <span>
              <Waves size={15} aria-hidden="true" /> 3 mode arus
            </span>
            <span>
              <ShieldCheck size={15} aria-hidden="true" /> 0 alasan tersembunyi
            </span>
            <span>
              <Gauge size={15} aria-hidden="true" /> Jeda tiap 6 video
            </span>
          </div>
        </div>

        <div className="hero-foot">
          <div className="hero-stats">
            <div>
              <strong>{videos.length}</strong>
              <span>video lokal</span>
            </div>
            <div>
              <strong>12</strong>
              <span>kreator</span>
            </div>
            <div>
              <strong>{onboardingOpen ? "?" : "3"}</strong>
              <span>mode arus</span>
            </div>
            <div>
              <strong>1</strong>
              <span>kendali: kamu</span>
            </div>
          </div>
          <button type="button" className="hero-scroll-cue" onClick={() => scrollToSection("tonton")} aria-label="Gulir ke ruang tonton">
            <span>Gulir ke arus</span>
            <i aria-hidden="true">
              <ArrowDown size={14} />
            </i>
          </button>
        </div>
      </div>

      <div className="hero-modes" aria-hidden="true">
        <span>FOKUS</span>
        <i>✦</i>
        <span>SANTAI</span>
        <i>✦</i>
        <span>KEJUTKAN AKU</span>
        <i>✦</i>
        <span>JEDA SEBENTAR</span>
        <i>✦</i>
        <span>FOKUS</span>
        <i>✦</i>
        <span>SANTAI</span>
        <i>✦</i>
        <span>KEJUTKAN AKU</span>
        <i>✦</i>
        <span>JEDA SEBENTAR</span>
        <i>✦</i>
      </div>
    </section>
  );
}
