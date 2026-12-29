/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronLeft,
  Clipboard,
  Coffee,
  ExternalLink,
  Film,
  Gift,
  Hash,
  Heart,
  Link2,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { INTERESTS, MODES, type ArusMode } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/cn";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/scrollLock";
import { useArus } from "@/lib/store";

function Modal({
  open,
  onClose,
  label,
  testId,
  size = "md",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  testId: string;
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      unlockBodyScroll();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="arus-modal-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button type="button" className="arus-modal-backdrop" aria-label="Tutup dialog" onClick={onClose} tabIndex={-1} />
          <motion.div
            className={cn("arus-modal", `arus-modal--${size}`)}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            data-testid={testId}
            initial={{ opacity: 0, y: 26, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Onboarding                                                         */
/* ------------------------------------------------------------------ */

export function OnboardingModal() {
  const s = useArus();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [mode, setMode] = useState<ArusMode>("fokus");

  useEffect(() => {
    if (!s.onboardingOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the wizard when it opens
    setStep(0);
    setPicked(s.interests);
    setMode(s.mode);
  }, [s.onboardingOpen, s.interests, s.mode]);

  const total = 3;
  const togglePick = (id: string) =>
    setPicked((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));

  const finish = () => s.completeOnboarding(picked, mode, true);

  return (
    <Modal open={s.onboardingOpen} onClose={finish} label="Atur arusmu" testId="onboarding" size="lg">
      <div className="onb">
        <div className="onb-top">
          <span className="onb-brand">
            <Sparkles size={15} aria-hidden="true" /> ARUS / ONBOARDING
          </span>
          <span className="onb-step">
            0{step + 1} <i>/ 0{total}</i>
          </span>
          <button type="button" className="onb-skip" onClick={finish} data-testid="onboarding-skip">
            Lewati <X size={14} aria-hidden="true" />
          </button>
        </div>
        <div className="onb-bars" aria-hidden="true">
          {Array.from({ length: total }).map((_, index) => (
            <i key={index} className={index <= step ? "is-on" : ""} />
          ))}
        </div>

        <div className="onb-body">
          {step === 0 ? (
            <div className="onb-pane" key="pane-0">
              <span className="eyebrow">Langkah 1 — Minat</span>
              <h2>
                Apa yang bikin kamu <em>betah menonton?</em>
              </h2>
              <p>Pilih minimal satu topik. Arus akan mendahulukan kategori ini tanpa perlu menebak dari riwayatmu.</p>
              <div className="onb-chips">
                {INTERESTS.map((interest) => {
                  const on = picked.includes(interest.id);
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      className={cn("onb-chip", on && "is-on")}
                      aria-pressed={on}
                      aria-label={`Onboarding minat ${interest.label}`}
                      data-testid={`onboarding-interest-${interest.id}`}
                      onClick={() => togglePick(interest.id)}
                    >
                      <span aria-hidden="true">{interest.emoji}</span> {interest.label}
                      {on ? <Check size={14} aria-hidden="true" /> : null}
                    </button>
                  );
                })}
              </div>
              <small className="onb-hint">
                {picked.length === 0 ? "Belum ada yang dipilih — kamu tetap bisa lanjut dan memilih nanti." : `${picked.length} minat dipilih`}
              </small>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="onb-pane" key="pane-1">
              <span className="eyebrow">Langkah 2 — Mode</span>
              <h2>
                Mau dibawa ke mana <em>arusmu hari ini?</em>
              </h2>
              <p>Mode bisa diganti kapan saja di Ruang Tonton. Tidak ada jawaban yang salah.</p>
              <div className="onb-modes">
                {MODES.map((entry) => {
                  const on = mode === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      className={cn("onb-mode", on && "is-on")}
                      aria-pressed={on}
                      aria-label={`Pilih mode ${entry.label}`}
                      data-testid={`onboarding-mode-${entry.id}`}
                      onClick={() => setMode(entry.id)}
                    >
                      <span className="onb-mode-check">{on ? <Check size={14} aria-hidden="true" /> : null}</span>
                      <strong>{entry.label}</strong>
                      <i>{entry.tagline}</i>
                      <small>{entry.description}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="onb-pane" key="pane-2">
              <span className="eyebrow">Langkah 3 — Siap</span>
              <h2>
                Arusmu sudah <em>menyala.</em>
              </h2>
              <p>Ini yang akan kamu bawa ke Ruang Tonton. Semuanya bisa diubah kapan pun.</p>
              <div className="onb-summary">
                <div>
                  <span>Minat</span>
                  <strong>{picked.length ? picked.join(", ") : "Belum dipilih — Arus akan memilihkan"}</strong>
                </div>
                <div>
                  <span>Mode</span>
                  <strong>{MODES.find((entry) => entry.id === mode)?.label}</strong>
                </div>
                <div>
                  <span>Kendali</span>
                  <strong>Autoplay + Jeda tiap 6 video</strong>
                </div>
                {s.referredBy ? (
                  <div className="onb-summary-ref">
                    <span>Diundang oleh</span>
                    <strong>{s.referredBy}</strong>
                  </div>
                ) : null}
              </div>
              <div className="onb-tips">
                <span>
                  <Heart size={14} aria-hidden="true" /> Ketuk dua kali untuk menyukai
                </span>
                <span>
                  <ChevronLeft size={14} aria-hidden="true" /> Tombol ← → atau ↑ ↓ untuk pindah video
                </span>
                <span>
                  <Sparkles size={14} aria-hidden="true" /> Panel “Kenapa ini?” selalu terbuka untukmu
                </span>
              </div>
            </div>
          ) : null}
        </div>

        <div className="onb-foot">
          {step > 0 ? (
            <button type="button" className="arus-btn arus-btn--ghost arus-btn--sm" onClick={() => setStep((value) => value - 1)}>
              <ArrowLeft size={15} aria-hidden="true" /> Kembali
            </button>
          ) : (
            <span className="onb-foot-note">Tanpa login · tanpa email · preferensi tersimpan di browser</span>
          )}
          {step < total - 1 ? (
            <button
              type="button"
              className="arus-btn arus-btn--primary"
              data-testid="onboarding-next"
              onClick={() => setStep((value) => value + 1)}
            >
              {step === 0 && picked.length === 0 ? "Lewati minat" : "Lanjut"} <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="arus-btn arus-btn--primary"
              data-testid="onboarding-start"
              onClick={finish}
            >
              <Sparkles size={16} aria-hidden="true" /> Mulai menonton
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/*  Create Studio                                                      */
/* ------------------------------------------------------------------ */

const DEMO_CLIP_IDS = ["v4", "v6", "v12", "v1", "v19", "v8", "v21", "v16"];
const TAG_SUGGESTIONS = ["#senjabercerita", "#fyp", "#ceritakopi", "#jalanjalan", "#suaraalam"];
const MAX_UPLOAD_MB = 50;

export function CreateModal() {
  const s = useArus();
  const [demoId, setDemoId] = useState<string | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [extraTags, setExtraTags] = useState<string[]>([]);
  const [category, setCategory] = useState("Semua");
  const [challenge, setChallenge] = useState(false);
  const previewRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const demoClips = useMemo(
    () => DEMO_CLIP_IDS.map((id) => s.videos.find((video) => video.id === id)).filter((video): video is NonNullable<typeof video> => Boolean(video)),
    [s.videos],
  );
  const selectedDemo = demoId ? demoClips.find((video) => video.id === demoId) : undefined;
  const previewSrc = fileUrl ?? selectedDemo?.src ?? null;
  const previewPoster = fileUrl ? undefined : selectedDemo?.poster ?? undefined;

  useEffect(() => {
    if (!s.createOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting the studio form when it opens
    setDemoId(null);
    setFileUrl(null);
    setFileName(null);
    setCaption("");
    setExtraTags([]);
    setCategory("Semua");
    setChallenge(s.createChallenge);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [s.createOpen, s.createChallenge]);

  useEffect(() => {
    const el = previewRef.current;
    if (!el || !s.createOpen) return;
    el.muted = true;
    const promise = el.play();
    if (promise) promise.catch(() => undefined);
  }, [previewSrc, s.createOpen]);

  const onFile = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      s.showToast("File harus berupa video (MP4/WebM/MOV)");
      return;
    }
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      s.showToast(`Video terlalu besar — maksimal ${MAX_UPLOAD_MB} MB untuk demo`);
      return;
    }
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFileUrl(URL.createObjectURL(file));
    setFileName(file.name);
    setDemoId(null);
  };

  const toggleTag = (tag: string) =>
    setExtraTags((prev) => (prev.includes(tag) ? prev.filter((entry) => entry !== tag) : [...prev, tag]));

  const canSubmit = Boolean(previewSrc) && caption.trim().length > 0;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    s.createVideo({
      demoId: fileUrl ? undefined : selectedDemo?.id,
      fileUrl: fileUrl ?? undefined,
      caption: caption.trim(),
      extraTags,
      category,
      challenge,
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const close = () => {
    s.closeCreate();
  };

  return (
    <Modal open={s.createOpen} onClose={close} label="Create Studio" testId="create-modal" size="lg">
      <form className="create" onSubmit={submit}>
        <header className="create-head">
          <div>
            <span className="eyebrow eyebrow--light">Create Studio</span>
            <h2>
              Punya cerita? <em>Terbitkan.</em>
            </h2>
          </div>
          <button type="button" className="arus-icon-btn arus-icon-btn--light" aria-label="Tutup Create Studio" onClick={close}>
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="create-body">
          <div className="create-preview-col">
            <div className={cn("create-preview", previewSrc ? "has-video" : "")}>
              {previewSrc ? (
                <>
                  <video
                    key={previewSrc}
                    ref={previewRef}
                    src={previewSrc}
                    poster={previewPoster}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    data-testid="create-preview-video"
                  />
                  <span className="create-preview-live">
                    <i aria-hidden="true" /> Pratinjau langsung
                  </span>
                  <span className="create-preview-source">
                    {fileUrl ? (
                      <>
                        <Upload size={13} aria-hidden="true" /> {fileName}
                      </>
                    ) : (
                      <>
                        <Film size={13} aria-hidden="true" /> Klip demo · {selectedDemo?.id}
                      </>
                    )}
                  </span>
                </>
              ) : (
                <div className="create-preview-empty">
                  <span>
                    <Film size={26} aria-hidden="true" />
                  </span>
                  <strong>Belum ada video dipilih</strong>
                  <p>Pilih klip demo di kanan atau unggah video dari perangkatmu. Pratinjau akan muncul di sini.</p>
                </div>
              )}
            </div>

            <div className="create-upload-row">
              <label className={`create-upload ${fileUrl ? "is-on" : ""}`} htmlFor="create-file">
                <Upload size={16} aria-hidden="true" />
                <span>
                  <strong>{fileUrl ? "Ganti video dari perangkat" : "Unggah video dari perangkat"}</strong>
                  <small>MP4 / WebM / MOV · maks. {MAX_UPLOAD_MB} MB</small>
                </span>
                <input
                  ref={fileInputRef}
                  id="create-file"
                  type="file"
                  accept="video/*"
                  data-testid="create-file"
                  onChange={(event) => onFile(event.target.files?.[0] ?? null)}
                />
              </label>
              {fileUrl ? (
                <button
                  type="button"
                  className="create-clear-file"
                  onClick={() => {
                    if (fileUrl) URL.revokeObjectURL(fileUrl);
                    setFileUrl(null);
                    setFileName(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  Hapus file
                </button>
              ) : null}
            </div>
          </div>

          <div className="create-form-col">
            <div className="create-field">
              <span className="create-label">Atau mulai dari klip demo</span>
              <div className="create-clips" role="group" aria-label="Pilih klip demo">
                {demoClips.map((clip) => {
                  const on = !fileUrl && demoId === clip.id;
                  const creator = s.getUser(clip.userId);
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      className={cn("create-clip", on && "is-on")}
                      aria-pressed={on}
                      aria-label={`Pilih klip demo ${clip.id}`}
                      data-testid={`create-clip-${clip.id}`}
                      onClick={() => {
                        setDemoId(clip.id);
                        setFileUrl(null);
                        setFileName(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                    >
                      {clip.poster ? <img src={clip.poster} alt="" loading="lazy" /> : <video src={clip.src} muted playsInline preload="metadata" />}
                      <span>
                        {on ? <Check size={13} aria-hidden="true" /> : null}
                        {clip.id} · @{creator?.username ?? "kreator"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="create-field" htmlFor="create-caption">
              <span className="create-label">
                Caption <i>{caption.length}/300</i>
              </span>
              <textarea
                id="create-caption"
                data-testid="create-caption"
                value={caption}
                maxLength={300}
                rows={3}
                placeholder="Tulis cerita singkat di balik video ini… #senjabercerita"
                onChange={(event) => setCaption(event.target.value)}
              />
            </label>

            <div className="create-field">
              <span className="create-label">Tag saran</span>
              <div className="create-tags">
                {TAG_SUGGESTIONS.map((tag) => {
                  const on = extraTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={cn("create-tag", on && "is-on")}
                      aria-pressed={on}
                      aria-label={`Tag saran ${tag}`}
                      onClick={() => toggleTag(tag)}
                    >
                      <Hash size={12} aria-hidden="true" />
                      {tag.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="create-field">
              <span className="create-label">Kategori</span>
              <div className="create-cats">
                {s.categories.map((entry) => (
                  <button
                    key={entry}
                    type="button"
                    className={cn("create-cat", category === entry && "is-on")}
                    aria-pressed={category === entry}
                    aria-label={`Kategori video ${entry}`}
                    onClick={() => setCategory(entry)}
                  >
                    {entry}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={challenge}
              aria-label="Ikutkan ke tantangan Senja Bercerita"
              className={cn("create-challenge", challenge && "is-on")}
              data-testid="create-challenge"
              onClick={() => setChallenge((value) => !value)}
            >
              <span className="create-challenge-mark">{challenge ? <Check size={14} aria-hidden="true" /> : null}</span>
              <span>
                <strong>Ikutkan ke #SenjaBercerita</strong>
                <small>Karya masuk tab Tantangan dan diurutkan setara dengan peserta lain.</small>
              </span>
            </button>
          </div>
        </div>

        <footer className="create-foot">
          <span className="create-foot-note">
            {previewSrc ? (
              <>
                <Sparkles size={14} aria-hidden="true" /> Siap terbit — video akan diputar pertama di Ruang Tonton.
              </>
            ) : (
              "Pilih klip demo atau unggah video untuk mulai."
            )}
          </span>
          <div className="create-foot-actions">
            <button type="button" className="arus-btn arus-btn--ghost-light arus-btn--sm" onClick={close}>
              Batal
            </button>
            <button
              type="submit"
              className="arus-btn arus-btn--primary"
              data-testid="create-submit"
              disabled={!canSubmit}
            >
              {challenge ? "Kirim ke tantangan" : "Terbitkan ke Arus"} <Send size={15} aria-hidden="true" />
            </button>
          </div>
        </footer>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/*  Share                                                              */
/* ------------------------------------------------------------------ */

export function ShareModal() {
  const s = useArus();
  const video = s.shareVideoId ? s.getVideo(s.shareVideoId) : undefined;
  const [copied, setCopied] = useState<"link" | "ref" | null>(null);
  const creator = video ? s.getUser(video.userId) : undefined;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing the copy state for a new share target
    if (s.shareVideoId) setCopied(null);
  }, [s.shareVideoId]);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const link = video ? `${origin}/v/${video.id}` : "";
  const message = video ? `Lihat "${video.caption}" oleh @${creator?.username ?? "kreator"} di ARUS: ${link}` : "";

  const copy = async (value: string, kind: "link" | "ref", toast: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      s.showToast(toast);
    } catch {
      s.showToast("Gagal menyalin tautan — salin manual dari kotak tautan.");
    }
  };

  const nativeShare = async () => {
    if (!video) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: "ARUS — video pilihan", text: message, url: link });
      } else {
        await copy(link, "link", "Browser ini tidak mendukung share sheet — tautan disalin");
      }
    } catch {
      /* user cancelled */
    }
  };

  return (
    <Modal open={Boolean(video)} onClose={s.closeShare} label="Bagikan video" testId="share-modal" size="sm">
      {video ? (
        <div className="share">
          <div className="share-head">
            <span className="eyebrow eyebrow--light">Bagikan</span>
            <button type="button" className="arus-icon-btn arus-icon-btn--light" aria-label="Tutup dialog bagikan" onClick={s.closeShare}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <h3>
            Sebarkan cerita <em>ini.</em>
          </h3>
          <div className="share-video">
            {video.poster ? <img src={video.poster} alt="" /> : <video src={video.src} muted playsInline preload="metadata" />}
            <span>
              <strong>@{creator?.username ?? "kreator"}</strong>
              <small>{video.caption}</small>
            </span>
          </div>

          <label className="share-link" htmlFor="share-link-input">
            <Link2 size={15} aria-hidden="true" />
            <input id="share-link-input" data-testid="share-link" readOnly value={link} onFocus={(event) => event.target.select()} />
            <button
              type="button"
              data-testid="share-copy"
              onClick={() => copy(link, "link", "Tautan video disalin ke papan klip")}
            >
              {copied === "link" ? <Check size={15} aria-hidden="true" /> : <Clipboard size={15} aria-hidden="true" />}
              {copied === "link" ? "Tersalin" : "Salin"}
            </button>
          </label>

          <div className="share-send">
            <button
              type="button"
              className="arus-btn arus-btn--primary arus-btn--sm"
              data-testid="share-native"
              onClick={nativeShare}
            >
              <Send size={15} aria-hidden="true" /> Bagikan lewat perangkat
            </button>
            <button
              type="button"
              className="arus-btn arus-btn--ghost-light arus-btn--sm"
              data-testid="share-ref"
              onClick={() => copy(`${origin}/?ref=${s.refCode}`, "ref", `Tautan undangan dengan kode ${s.refCode} disalin`)}
            >
              <Gift size={15} aria-hidden="true" /> {copied === "ref" ? "Tautan undangan tersalin" : "Salin tautan + kode undangan"}
            </button>
          </div>

          <div className="share-targets" aria-label="Bagikan ke aplikasi lain">
            <a
              className="share-target"
              href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              <span className="share-target-icon share-target-icon--wa">
                <MessageCircle size={17} aria-hidden="true" />
              </span>
              WhatsApp
              <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a
              className="share-target"
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              <span className="share-target-icon share-target-icon--x">𝕏</span>
              X / Twitter
              <ExternalLink size={12} aria-hidden="true" />
            </a>
            <a
              className="share-target"
              href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(`Lihat video ini di ARUS oleh @${creator?.username ?? "kreator"}`)}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              <span className="share-target-icon share-target-icon--tg">
                <Send size={16} aria-hidden="true" />
              </span>
              Telegram
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>
          <p className="share-note">
            Tautan mengarah ke halaman tonton <code>/v/{video.id}</code> yang bisa dibuka siapa pun tanpa aplikasi.
          </p>
        </div>
      ) : null}
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/*  Creator sheet                                                      */
/* ------------------------------------------------------------------ */

export function CreatorSheet() {
  const s = useArus();
  const user = s.creatorId ? s.getUser(s.creatorId) : undefined;
  const videos = useMemo(
    () => (user ? s.videos.filter((video) => video.userId === user.id) : []),
    [s.videos, user],
  );
  const following = user ? s.isFollowing(user.id) : false;
  const isSelf = user ? user.id === s.currentUser.id : false;

  const open = (videoId: string) => {
    s.closeCreator();
    s.openVideo(videoId, { tab: "foryou" });
  };

  return (
    <Modal open={Boolean(user)} onClose={s.closeCreator} label="Profil kreator" testId="creator-sheet" size="lg">
      {user ? (
        <div className="creator-sheet">
          <div className="creator-sheet-banner" aria-hidden="true">
            {user.id === "u01" ? <img src={user.avatar} alt="" /> : null}
          </div>
          <div className="creator-sheet-head">
            <img className="creator-sheet-avatar" src={user.avatar} alt="" width={92} height={92} />
            <div className="creator-sheet-id">
              <h2>
                {user.name}
                {user.verified ? (
                  <span className="verified-dot" aria-label="Terverifikasi">
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                ) : null}
              </h2>
              <span>
                @{user.username} · {user.category}
              </span>
            </div>
            <div className="creator-sheet-actions">
              {!isSelf ? (
                <button
                  type="button"
                  className={cn("arus-btn arus-btn--sm", following ? "arus-btn--ghost-light" : "arus-btn--primary")}
                  data-testid="creator-sheet-follow"
                  aria-label={following ? `Berhenti mengikuti ${user.username} dari profil` : `Ikuti ${user.username} dari profil`}
                  onClick={() => s.toggleFollow(user.id)}
                >
                  {following ? <Check size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
                  {following ? "Mengikuti" : "Ikuti"}
                </button>
              ) : (
                <span className="creator-sheet-self">
                  <BadgeCheck size={15} aria-hidden="true" /> Profil kamu
                </span>
              )}
              <button
                type="button"
                className="arus-icon-btn arus-icon-btn--light"
                aria-label="Tutup profil kreator"
                onClick={s.closeCreator}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="creator-sheet-bio">{user.bio}</p>

          <div className="creator-sheet-stats">
            <div>
              <strong>{formatCount(s.followerCount(user))}</strong>
              <span>Pengikut</span>
            </div>
            <div>
              <strong>{formatCount(user.likes)}</strong>
              <span>Suka</span>
            </div>
            <div>
              <strong>{videos.length}</strong>
              <span>Video</span>
            </div>
            <div>
              <strong>{user.following}</strong>
              <span>Mengikuti</span>
            </div>
          </div>

          <div className="creator-sheet-why">
            <Sparkles size={15} aria-hidden="true" />
            <span>
              <b>Kenapa @{user.username} di Arus:</b>{" "}
              {following
                ? "Kamu mengikuti kreator ini, jadi setiap videonya langsung masuk ke tab Mengikuti."
                : "Belum kamu ikuti — ikuti supaya videonya masuk ke tab Mengikuti dan lebih sering muncul di Untukmu."}
            </span>
          </div>

          <div className="creator-sheet-grid-head">
            <span className="eyebrow eyebrow--light">Karya {user.name.split(" ")[0]}</span>
            <span>{videos.length} video</span>
          </div>
          {videos.length ? (
            <div className="creator-sheet-grid">
              {videos.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  className="creator-sheet-tile"
                  aria-label={`Tonton video ${video.caption.slice(0, 42)}`}
                  data-testid={`creator-video-${video.id}`}
                  onClick={() => open(video.id)}
                >
                  {video.poster ? <img src={video.poster} alt="" loading="lazy" /> : <video src={video.src} muted playsInline preload="metadata" />}
                  <span>
                    <Heart size={12} fill="currentColor" aria-hidden="true" /> {formatCount(s.likeCount(video))}
                  </span>
                  <small>{video.category}</small>
                </button>
              ))}
            </div>
          ) : (
            <div className="creator-sheet-empty">
              <Film size={22} aria-hidden="true" />
              <span>Belum ada video dari kreator ini.</span>
            </div>
          )}
        </div>
      ) : null}
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/*  Healthy break                                                      */
/* ------------------------------------------------------------------ */

export function BreakModal() {
  const s = useArus();
  return (
    <Modal open={s.breakOpen} onClose={s.acknowledgeBreak} label="Jeda sebentar" testId="break-modal" size="sm">
      <div className="brk">
        <span className="brk-icon">
          <Coffee size={26} aria-hidden="true" />
        </span>
        <span className="eyebrow eyebrow--light">Jeda Sebentar</span>
        <h2>
          Enam video sudah lewat. <em>Istirahat dulu, yuk?</em>
        </h2>
        <p>
          Arus tidak akan mematikan apa pun paksa. Pilih sendiri: berhenti sejenak, atau lanjut enam video lagi. Video
          yang sedang berjalan sudah dijeda.
        </p>
        <div className="brk-actions">
          <button type="button" className="arus-btn arus-btn--lime" data-testid="break-take" onClick={s.takeBreak}>
            Ambil jeda
          </button>
          <button
            type="button"
            className="arus-btn arus-btn--ghost-light"
            data-testid="break-continue"
            onClick={() => {
              s.acknowledgeBreak();
              s.continueAfterBreak();
            }}
          >
            Lanjut 6 video lagi
          </button>
        </div>
        <button type="button" className="brk-close" onClick={s.acknowledgeBreak}>
          Tutup dan tetap di video ini
        </button>
      </div>
    </Modal>
  );
}

