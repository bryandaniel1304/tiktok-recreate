/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Heart,
  Info,
  ListVideo,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Plus,
  Send,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
} from "lucide-react";
import { CHALLENGE, INTERESTS, MODES, type FeedTab, type PanelTab } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/cn";
import { scrollToSection, useArus } from "@/lib/store";

const FEED_TABS: { id: FeedTab; label: string }[] = [
  { id: "foryou", label: "Untukmu" },
  { id: "following", label: "Mengikuti" },
  { id: "challenge", label: "Tantangan" },
];

const PANEL_TABS: { id: PanelTab; label: string; icon: typeof Info }[] = [
  { id: "why", label: "Kenapa ini?", icon: Info },
  { id: "comments", label: "Komentar", icon: MessageCircle },
  { id: "queue", label: "Antrean", icon: ListVideo },
];

export function Theater() {
  const s = useArus();
  const {
    currentVideo, currentIndex, queue, feedTab, mode, interests, panelTab, autoPlay, healthyPause, watchedCount, takingBreak,
    interests: selectedInterests, currentUser,
  } = s;
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTap = useRef(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [forcePlay, setForcePlay] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [localVideoKey, setLocalVideoKey] = useState<string>("none");

  const creator = currentVideo ? s.getUser(currentVideo.userId) : undefined;
  const sound = s.getSound(currentVideo?.soundId);
  const liked = currentVideo ? s.isLiked(currentVideo.id) : false;
  const saved = currentVideo ? s.isSaved(currentVideo.id) : false;
  const isFollowing = creator ? s.isFollowing(creator.id) : false;
  const comments = currentVideo ? s.getComments(currentVideo.id) : [];
  const effectivePlay = (autoPlay || forcePlay) && !paused && !takingBreak && !s.breakOpen;
  const videoKey = currentVideo?.id ?? "none";

  // Reset per-video local playback state whenever the current video changes.
  if (localVideoKey !== videoKey) {
    setLocalVideoKey(videoKey);
    setPaused(false);
    setForcePlay(false);
    setCommentText("");
  }

  // Drive the HTMLVideoElement from our playback intent.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = muted;
    if (effectivePlay) {
      const promise = el.play();
      if (promise) promise.catch(() => undefined);
    } else {
      el.pause();
    }
  }, [videoKey, effectivePlay, muted]);

  useEffect(
    () => () => {
      if (tapTimer.current) clearTimeout(tapTimer.current);
    },
    [],
  );

  const triggerBurst = useCallback(() => {
    setBurstKey((key) => key + 1);
  }, []);

  const handleTap = useCallback(() => {
    const now = Date.now();
    if (now - lastTap.current < 320) {
      if (tapTimer.current) {
        clearTimeout(tapTimer.current);
        tapTimer.current = null;
      }
      lastTap.current = 0;
      if (currentVideo && !s.isLiked(currentVideo.id)) s.toggleLike(currentVideo.id);
      triggerBurst();
      return;
    }
    lastTap.current = now;
    if (tapTimer.current) clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => {
      if (!autoPlay && !forcePlay) {
        setForcePlay(true);
        setPaused(false);
      } else {
        setPaused((value) => !value);
      }
      tapTimer.current = null;
    }, 270);
  }, [autoPlay, currentVideo, forcePlay, s, triggerBurst]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    const el = videoRef.current;
    if (el) {
      el.muted = next;
      if (next && effectivePlay) {
        const promise = el.play();
        if (promise) promise.catch(() => undefined);
      }
    }
  };

  // Keyboard paging while the theater is on screen.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)) return;
      if (s.onboardingOpen || s.createOpen || s.shareVideoId || s.creatorId || s.breakOpen) return;
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      const onScreen = rect.top < window.innerHeight * 0.62 && rect.bottom > window.innerHeight * 0.34;
      if (!onScreen) return;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        s.goNext();
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        s.goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [s]);

  const focusPanel = (tab: PanelTab) => {
    s.setPanelTab(tab);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      window.setTimeout(() => document.getElementById("arus-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
    }
  };

  const submitComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!currentVideo || !commentText.trim()) return;
    s.addComment(currentVideo.id, commentText);
    setCommentText("");
  };

  const explanation = useMemo(() => s.explainCurrent(), [s]);
  const nextUp = useMemo(() => {
    if (!queue.length) return [];
    const items: { index: number; video: (typeof queue)[number] }[] = [];
    for (let step = 1; step <= Math.min(6, queue.length - 1); step += 1) {
      const index = (currentIndex + step) % queue.length;
      items.push({ index, video: queue[index] });
    }
    return items;
  }, [queue, currentIndex]);

  const modeMeta = MODES.find((entry) => entry.id === mode) ?? MODES[0];
  const isChallengeTab = feedTab === "challenge";

  return (
    <section id="tonton" ref={sectionRef} className="theater" aria-labelledby="theater-title">
      <div className="theater-glow" aria-hidden="true" />
      <div className="arus-container">
        <header className="theater-head">
          <div>
            <span className="eyebrow eyebrow--light">01 — Ruang Tonton</span>
            <h2 id="theater-title">
              Arus yang <em>mengikuti kamu.</em>
            </h2>
          </div>
          <div className="theater-head-side">
            <p>
              Tiga tab, tiga mode, satu panel yang jujur. Semua yang biasanya disembunyikan algoritma — sekarang bisa kamu baca,
              atur, dan matikan.
            </p>
            <div className="th-tabs" role="tablist" aria-label="Sumber arus">
              {FEED_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={feedTab === tab.id}
                  aria-label={`Tab ${tab.label}`}
                  className={cn("th-tab", feedTab === tab.id && "is-active")}
                  onClick={() => s.setFeedTab(tab.id)}
                >
                  {tab.label}
                  {tab.id === "challenge" ? <i>#SenjaBercerita</i> : null}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="th-grid">
          {/* ---------------- Left: mode & controls ---------------- */}
          <aside className="th-modes" aria-label="Pengaturan arus">
            <div className="th-modes-head">
              <span className="th-mini-label">
                <SlidersHorizontal size={13} aria-hidden="true" /> Mode Arus
              </span>
              <span className="th-watched">{watchedCount} ditonton</span>
            </div>
            <div className="th-mode-list">
              {MODES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={cn("th-mode", mode === entry.id && "is-active")}
                  aria-pressed={mode === entry.id}
                  aria-label={`Mode ${entry.label}`}
                  onClick={() => s.setMode(entry.id)}
                >
                  <span className="th-mode-top">
                    <strong>{entry.label}</strong>
                    <i>{entry.tagline}</i>
                  </span>
                  <small>{entry.description}</small>
                </button>
              ))}
            </div>

            <div className="th-interest">
              <span className="th-mini-label">Minatmu</span>
              <div className="th-interest-chips">
                {INTERESTS.map((interest) => {
                  const on = selectedInterests.includes(interest.id);
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      aria-pressed={on}
                      aria-label={`Minat ${interest.label}`}
                      className={cn("th-interest-chip", on && "is-on")}
                      onClick={() => s.setInterests(on ? selectedInterests.filter((id) => id !== interest.id) : [...selectedInterests, interest.id])}
                    >
                      <span aria-hidden="true">{interest.emoji}</span> {interest.label}
                    </button>
                  );
                })}
              </div>
              <button type="button" className="th-link" onClick={s.openOnboarding}>
                Ubah di onboarding →
              </button>
            </div>

            <div className="th-switches">
              <button
                type="button"
                role="switch"
                aria-checked={autoPlay}
                aria-label="Autoplay"
                className={cn("th-switch", autoPlay && "is-on")}
                onClick={s.toggleAutoPlay}
              >
                <span>
                  <strong>Autoplay</strong>
                  <small>{autoPlay ? "Langsung putar saat video muncul" : "Mode hemat — tap untuk memutar"}</small>
                </span>
                <i aria-hidden="true" />
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={healthyPause}
                aria-label="Jeda Sebentar"
                className={cn("th-switch", healthyPause && "is-on")}
                onClick={s.toggleHealthyPause}
              >
                <span>
                  <strong>Jeda Sebentar</strong>
                  <small>Pengingat halus tiap 6 video</small>
                </span>
                <i aria-hidden="true" />
              </button>
            </div>

            <div className="th-health">
              <div className="th-health-head">
                <span>Ritme menonton</span>
                <strong>{watchedCount} / 6</strong>
              </div>
              <div className="th-health-dots" aria-hidden="true">
                {Array.from({ length: 6 }).map((_, index) => (
                  <i key={index} className={cn(index < watchedCount % 6 || (watchedCount > 0 && watchedCount % 6 === 0) ? "is-on" : "")} />
                ))}
              </div>
              <small>{healthyPause ? "Setelah 6 video, Arus menawarkan jeda — bukan maksa." : "Pengingat jeda sedang dimatikan."}</small>
            </div>
          </aside>

          {/* ---------------- Center: stage ---------------- */}
          <div className="th-stage-col">
            <div className="th-stage" data-testid="th-stage">
              {currentVideo && creator ? (
                <>
                  <video
                    key={currentVideo.id}
                    ref={videoRef}
                    className="th-video"
                    src={currentVideo.src}
                    poster={currentVideo.poster ?? undefined}
                    loop
                    playsInline
                    muted={muted}
                    preload="metadata"
                    data-testid="th-video"
                  />
                  <span className="th-shade th-shade--top" aria-hidden="true" />
                  <span className="th-shade th-shade--bottom" aria-hidden="true" />

                  <button
                    type="button"
                    className="th-tap"
                    aria-label="Putar atau jeda video. Ketuk dua kali untuk menyukai."
                    data-testid="th-tap"
                    onClick={handleTap}
                  />

                  <div className="th-stage-top">
                    <span className={cn("th-stage-chip", isChallengeTab && "is-challenge")}>
                      {isChallengeTab ? CHALLENGE.tag : `ARUS · ${modeMeta.label.toUpperCase()}`}
                    </span>
                    <button
                      type="button"
                      className="th-icon-pill"
                      aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
                      data-testid="th-mute"
                      onClick={toggleMute}
                    >
                      {muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
                    </button>
                  </div>

                  {takingBreak ? (
                    <div className="th-break" data-testid="th-break">
                      <span className="th-break-icon">
                        <Waves size={28} aria-hidden="true" />
                      </span>
                      <strong>Arus dijeda.</strong>
                      <p>Kamu memilih istirahat setelah {watchedCount} video. Tidak ada yang diputar di sini.</p>
                      <button type="button" className="arus-btn arus-btn--primary" data-testid="break-resume" onClick={s.continueAfterBreak}>
                        Lanjutkan arus
                      </button>
                    </div>
                  ) : null}

                  {!takingBreak && !effectivePlay ? (
                    <div className="th-stopped" aria-hidden="true">
                      <span className="th-stopped-circle">
                        <Play size={34} fill="currentColor" />
                      </span>
                      <small>{!autoPlay && !forcePlay ? "Mode hemat — tap untuk memutar" : "Dijeda — tap untuk lanjut"}</small>
                    </div>
                  ) : null}

                  {burstKey > 0 ? (
                    <span key={burstKey} className="th-burst" aria-hidden="true">
                      <Heart size={108} fill="currentColor" />
                    </span>
                  ) : null}

                  <div className="th-rail">
                    <div className="th-rail-avatar">
                      <button
                        type="button"
                        className="th-avatar-btn"
                        aria-label={`Buka kreator ${creator.username}`}
                        data-testid="th-creator"
                        onClick={() => s.openCreator(creator.id)}
                      >
                        <img src={creator.avatar} alt="" width={50} height={50} />
                      </button>
                      {creator.id !== currentUser.id ? (
                        <button
                          type="button"
                          className={cn("th-follow-badge", isFollowing && "is-done")}
                          aria-label={isFollowing ? `Berhenti mengikuti ${creator.username}` : `Ikuti ${creator.username}`}
                          data-testid="th-follow"
                          onClick={() => s.toggleFollow(creator.id)}
                        >
                          {isFollowing ? <Check size={13} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
                        </button>
                      ) : null}
                    </div>

                    <div className="th-rail-item">
                      <button
                        type="button"
                        className={cn("th-rail-btn", liked && "is-liked")}
                        aria-label={liked ? "Batalkan suka" : "Suka"}
                        aria-pressed={liked}
                        data-testid="th-like"
                        onClick={() => s.toggleLike(currentVideo.id)}
                      >
                        <Heart size={30} fill={liked ? "currentColor" : "none"} strokeWidth={1.9} aria-hidden="true" />
                      </button>
                      <span data-testid="th-like-count">{formatCount(s.likeCount(currentVideo))}</span>
                    </div>
                    <div className="th-rail-item">
                      <button
                        type="button"
                        className="th-rail-btn"
                        aria-label="Komentar"
                        data-testid="th-comment"
                        onClick={() => focusPanel("comments")}
                      >
                        <MessageCircle size={29} strokeWidth={1.9} aria-hidden="true" />
                      </button>
                      <span data-testid="th-comment-count">{formatCount(comments.length)}</span>
                    </div>
                    <div className="th-rail-item">
                      <button
                        type="button"
                        className={cn("th-rail-btn", saved && "is-saved")}
                        aria-label={saved ? "Hapus dari koleksi" : "Simpan"}
                        aria-pressed={saved}
                        data-testid="th-save"
                        onClick={() => s.toggleSave(currentVideo)}
                      >
                        <Bookmark size={28} fill={saved ? "currentColor" : "none"} strokeWidth={1.9} aria-hidden="true" />
                      </button>
                      <span data-testid="th-save-count">{formatCount(s.saveCount(currentVideo))}</span>
                    </div>
                    <div className="th-rail-item">
                      <button
                        type="button"
                        className="th-rail-btn"
                        aria-label="Bagikan"
                        data-testid="th-share"
                        onClick={() => s.openShare(currentVideo.id)}
                      >
                        <Share2 size={27} strokeWidth={1.9} aria-hidden="true" />
                      </button>
                      <span>{formatCount(currentVideo.shares)}</span>
                    </div>
                    <div className="th-disc" aria-hidden="true">
                      {currentVideo.poster ? <img src={currentVideo.poster} alt="" width={34} height={34} /> : <Music2 size={16} />}
                    </div>
                  </div>

                  <div className="th-meta">
                    <button type="button" className="th-handle" onClick={() => s.openCreator(creator.id)}>
                      @{creator.username}
                      {creator.verified ? (
                        <span className="verified-dot" aria-label="Terverifikasi">
                          <Check size={11} strokeWidth={3} aria-hidden="true" />
                        </span>
                      ) : null}
                    </button>
                    <p className="th-caption">{currentVideo.caption}</p>
                    <div className="th-tags">
                      {currentVideo.hashtags.slice(0, 5).map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    <div className="th-sound">
                      <Music2 size={14} aria-hidden="true" />
                      <span>{sound ? `${sound.title} — ${sound.artist}` : `Suara asli — @${creator.username}`}</span>
                    </div>
                    <div className="th-meta-foot">
                      {currentVideo.location ? <span>{currentVideo.location}</span> : null}
                      {currentVideo.challenge ? (
                        <button type="button" className="th-challenge-link" onClick={() => s.openCreate(true)}>
                          Ikut #SenjaBercerita
                        </button>
                      ) : null}
                      <button type="button" className="th-why-link" aria-label="Kenapa video ini muncul?" onClick={() => focusPanel("why")}>
                        <Info size={13} aria-hidden="true" /> Kenapa ini?
                      </button>
                    </div>
                  </div>

                  <div className="th-progress" aria-hidden="true">
                    <i key={`${currentVideo.id}-${effectivePlay ? "play" : "pause"}`} className={cn(effectivePlay ? "" : "is-paused")} />
                  </div>
                </>
              ) : (
                <div className="th-empty" data-testid="th-empty">
                  <span className="th-empty-icon">
                    {feedTab === "following" ? <Heart size={28} aria-hidden="true" /> : <Sparkles size={28} aria-hidden="true" />}
                  </span>
                  <strong>{feedTab === "following" ? "Arus Mengikuti masih sepi." : "Belum ada video di arus ini."}</strong>
                  <p>
                    {feedTab === "following"
                      ? "Ikuti beberapa kreator dulu — atau mulai dari Untukmu yang sudah disusun sesuai minatmu."
                      : "Coba kembali ke Untukmu atau ikut tantangan pertama."}
                  </p>
                  <div className="th-empty-actions">
                    <button type="button" className="arus-btn arus-btn--primary arus-btn--sm" onClick={() => s.setFeedTab("foryou")}>
                      Buka Untukmu
                    </button>
                    <button type="button" className="arus-btn arus-btn--ghost arus-btn--sm" onClick={s.openOnboarding}>
                      Atur minat
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="th-controls">
              <button type="button" className="th-arrow" aria-label="Video sebelumnya" onClick={s.goPrev} disabled={!queue.length}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <div className="th-counter" aria-live="polite">
                <strong>{queue.length ? String(Math.min(currentIndex + 1, queue.length)).padStart(2, "0") : "00"}</strong>
                <span>/ {String(queue.length).padStart(2, "0")}</span>
              </div>
              <button type="button" className="th-arrow" aria-label="Video berikutnya" data-testid="th-next" onClick={s.goNext} disabled={!queue.length}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
              <span className="th-keyhint">
                <kbd>←</kbd>
                <kbd>→</kbd> atau <kbd>↑</kbd>
                <kbd>↓</kbd> untuk pindah video
              </span>
            </div>
          </div>

          {/* ---------------- Right: comments / why / queue ---------------- */}
          <aside id="arus-panel" className="th-panel" aria-label="Panel arus">
            <div className="th-panel-tabs" role="tablist" aria-label="Panel informasi">
              {PANEL_TABS.map((tab) => {
                const Icon = tab.icon;
                const count = tab.id === "comments" ? comments.length : tab.id === "queue" ? queue.length : null;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={panelTab === tab.id}
                    aria-label={`Panel ${tab.label}`}
                    className={cn("th-panel-tab", panelTab === tab.id && "is-active")}
                    onClick={() => s.setPanelTab(tab.id)}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{tab.label}</span>
                    {count !== null ? <i>{count}</i> : null}
                  </button>
                );
              })}
            </div>

            <div className="th-panel-body">
              {panelTab === "comments" && currentVideo ? (
                <div className="th-comments" data-testid="th-comments">
                  <div className="th-comments-list">
                    {comments.length === 0 ? (
                      <div className="th-comments-empty">
                        <MessageCircle size={24} aria-hidden="true" />
                        <strong>Belum ada komentar.</strong>
                        <span>Jadilah yang pertama dengan komentar yang baik.</span>
                      </div>
                    ) : (
                      comments.map((comment) => {
                        const author = s.getUser(comment.userId);
                        if (!author) return null;
                        const commentLiked = s.isCommentLiked(comment.id);
                        return (
                          <div key={comment.id} className="th-comment">
                            <img src={author.avatar} alt="" width={36} height={36} />
                            <div className="th-comment-body">
                              <span className="th-comment-user">
                                @{author.username}
                                {author.verified ? (
                                  <span className="verified-dot verified-dot--sm">
                                    <Check size={9} strokeWidth={3} aria-hidden="true" />
                                  </span>
                                ) : null}
                              </span>
                              <p>{comment.text}</p>
                              <small>{comment.time}</small>
                            </div>
                            <button
                              type="button"
                              className={cn("th-comment-like", commentLiked && "is-liked")}
                              aria-label={commentLiked ? "Batalkan suka komentar" : "Suka komentar"}
                              aria-pressed={commentLiked}
                              onClick={() => s.toggleCommentLike(comment.id)}
                            >
                              <Heart size={14} fill={commentLiked ? "currentColor" : "none"} aria-hidden="true" />
                              <span>{s.commentLikeCount(comment)}</span>
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                  <form className="th-comment-form" onSubmit={submitComment}>
                    <img src={currentUser.avatar} alt="" width={32} height={32} />
                    <input
                      type="text"
                      value={commentText}
                      onChange={(event) => setCommentText(event.target.value)}
                      placeholder="Tulis komentar yang baik…"
                      aria-label="Tulis komentar"
                      maxLength={300}
                    />
                    <button type="submit" aria-label="Kirim komentar" disabled={!commentText.trim()}>
                      <Send size={15} aria-hidden="true" />
                    </button>
                  </form>
                </div>
              ) : null}

              {panelTab === "why" ? (
                <div className="th-why" data-testid="th-why">
                  <span className="th-mini-label">Kenapa video ini muncul?</span>
                  <p className="th-why-headline">{explanation.headline}</p>
                  <div className="th-why-factors">
                    {explanation.factors.map((factor) => (
                      <div key={factor.label} className="th-factor">
                        <div className="th-factor-top">
                          <span>{factor.label}</span>
                          <strong>{factor.weight}%</strong>
                        </div>
                        <div className="th-factor-bar">
                          <i style={{ width: `${Math.max(6, Math.min(100, factor.weight))}%` }} />
                        </div>
                        <small>{factor.detail}</small>
                      </div>
                    ))}
                  </div>
                  <div className="th-why-note">
                    <ShieldIcon />
                    <div>
                      <strong>Yang tidak dipakai</strong>
                      <span>Data sensitif, riwayat di luar Arus, atau profil iklan. Preferensi ini tersimpan di browser kamu.</span>
                    </div>
                  </div>
                  <div className="th-why-meta">
                    <span>
                      Tab: <b>{FEED_TABS.find((tab) => tab.id === feedTab)?.label}</b>
                    </span>
                    <span>
                      Mode: <b>{modeMeta.label}</b>
                    </span>
                    <span>
                      Minat: <b>{interests.length ? interests.join(", ") : "belum dipilih"}</b>
                    </span>
                  </div>
                </div>
              ) : null}

              {panelTab === "queue" && currentVideo ? (
                <div className="th-queue" data-testid="th-queue">
                  <div className="th-queue-head">
                    <span className="th-mini-label">Berikutnya di arusmu</span>
                    <span>
                      {queue.length ? String(currentIndex + 1).padStart(2, "0") : "00"} / {String(queue.length).padStart(2, "0")}
                    </span>
                  </div>
                  <ol className="th-queue-list">
                    {nextUp.map(({ index, video }, position) => {
                      const author = s.getUser(video.userId);
                      return (
                        <li key={video.id}>
                          <button type="button" className="th-queue-item" aria-label={`Lompat ke video ${position + 2}: ${video.caption.slice(0, 40)}`} onClick={() => s.jumpToIndex(index)}>
                            <span className="th-queue-num">{String(position + 2).padStart(2, "0")}</span>
                            <span className="th-queue-thumb">
                              {video.poster ? <img src={video.poster} alt="" loading="lazy" /> : <Music2 size={16} aria-hidden="true" />}
                            </span>
                            <span className="th-queue-text">
                              <strong>@{author?.username ?? "kreator"}</strong>
                              <small>{video.caption}</small>
                            </span>
                            <span className="th-queue-cat">{video.category}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                  <button type="button" className="th-queue-challenge" onClick={() => s.openCreate(true)}>
                    <span>
                      <strong>Punya cerita senja?</strong>
                      <small>Ikut {CHALLENGE.tag} · hadiah {CHALLENGE.prize}</small>
                    </span>
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </aside>
        </div>

        <div className="th-foot-note">
          <span>
            <kbd>Esc</kbd> menutup panel · preferensi, suka, dan koleksi tersimpan di browser ini
          </span>
          <button type="button" onClick={() => scrollToSection("cara-kerja")}>
            Kenapa arus ini beda? Baca cara kerjanya <ChevronDown size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

function ShieldIcon() {
  return (
    <span className="th-why-shield" aria-hidden="true">
      <Check size={14} strokeWidth={3} />
    </span>
  );
}

export { Pause, ChevronUp };
