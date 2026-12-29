"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Calculator,
  Check,
  Copy,
  Database,
  Download,
  Gift,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wand2,
} from "lucide-react";
import { formatCount, rupiah } from "@/lib/format";
import { scrollToSection, useArus } from "@/lib/store";

const MIN_VIEWS_K = 10;
const MAX_VIEWS_K = 5000;

function estimateEarnings(views: number): number {
  const eligible = Math.max(0, views - MIN_VIEWS_K);
  return eligible * 15 + (views >= 50 ? 250_000 : 0);
}

export function Growth() {
  const s = useArus();
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [views, setViews] = useState(120);

  const copy = async (value: string, kind: "code" | "link", toast: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      s.showToast(toast);
      window.setTimeout(() => setCopied(null), 2200);
    } catch {
      s.showToast("Gagal menyalin — salin manual dari kotak kode.");
    }
  };

  const invitePath = `/?ref=${s.refCode}`;

  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "ARUS (TikTok Recreate) — demo",
      note: "Data preferensi tersimpan lokal di browser; ekspor ini untuk transparansi.",
      preferences: {
        mode: s.mode,
        interests: s.interests,
        autoPlay: s.autoPlay,
        healthyPause: s.healthyPause,
        following: s.following,
        likedIds: s.likedIds,
        savedIds: s.savedIds,
        refCode: s.refCode,
        referredBy: s.referredBy,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "arus-data-saya.json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    s.showToast("Data preferensimu diekspor ke arus-data-saya.json");
  };

  const resetData = () => {
    try {
      window.localStorage.removeItem("arus-prefs-v1");
    } catch {
      /* ignore */
    }
    s.showToast("Preferensi dihapus — memuat ulang Arus dari awal…");
    window.setTimeout(() => window.location.reload(), 500);
  };

  const earnings = estimateEarnings(views);

  return (
    <section id="pertumbuhan" className="section section--paper growth" aria-labelledby="growth-title">
      <div className="arus-container">
        <header className="section-head section-head--split">
          <div>
            <span className="eyebrow">04 — Pertumbuhan</span>
            <h2 id="growth-title">
              Kenapa orang pindah, <em>lalu betah.</em>
            </h2>
          </div>
          <p className="section-lead">
            Menangkap pengguna bukan soal trik viral. Ini tiga loop yang saling menguatkan: pengalaman yang relevan sejak
            awal, jalur pertumbuhan untuk kreator dan penonton, dan kepercayaan yang dibangun dengan transparansi.
          </p>
        </header>

        <div className="growth-loops">
          <article className="growth-loop">
            <span className="growth-loop-num">Loop 01</span>
            <span className="growth-loop-icon growth-loop-icon--aqua">
              <Target size={22} aria-hidden="true" />
            </span>
            <h3>Relevan sejak detik pertama</h3>
            <p>
              Tiga langkah onboarding membuat Arus langsung terasa “punyaku”. Tanpa login, tanpa menunggu algoritma menebak
              dari riwayat orang lain.
            </p>
            <ul>
              <li>
                <Check size={14} aria-hidden="true" /> Minat dipilih sendiri, bukan disimpulkan diam-diam
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> 3 mode dengan kepribadian berbeda
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Bisa diulang kapan saja lewat tombol di bawah
              </li>
            </ul>
            <button type="button" className="arus-btn arus-btn--dark arus-btn--sm" onClick={s.openOnboarding}>
              <Wand2 size={15} aria-hidden="true" /> Atur ulang minat & mode
            </button>
          </article>

          <article className="growth-loop">
            <span className="growth-loop-num">Loop 02</span>
            <span className="growth-loop-icon growth-loop-icon--coral">
              <Users size={22} aria-hidden="true" />
            </span>
            <h3>Tumbuh lewat kurasi manusia</h3>
            <p>
              Tantangan bertema dan kode undangan mengubah penonton jadi peserta, lalu peserta jadi pembawa cerita ke
              lingkarannya sendiri — tanpa iklan berbayar.
            </p>
            <ul>
              <li>
                <Check size={14} aria-hidden="true" /> Tantangan mingguan dengan panggung setara
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Kode referral unik untuk setiap penonton
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Tautan undangan bisa dibagikan ke WhatsApp
              </li>
            </ul>
            <button
              type="button"
              className="arus-btn arus-btn--dark arus-btn--sm"
              onClick={() => scrollToSection("undang")}
            >
              <Gift size={15} aria-hidden="true" /> Ambil tautan undangan
            </button>
          </article>

          <article className="growth-loop">
            <span className="growth-loop-num">Loop 03</span>
            <span className="growth-loop-icon growth-loop-icon--lime">
              <ShieldCheck size={22} aria-hidden="true" />
            </span>
            <h3>Dipercaya karena transparan</h3>
            <p>
              Kepercayaan adalah fitur retensi. Pengguna bisa membaca alasan rekomendasi, mengekspor datanya, dan menghapus
              semuanya tanpa perlu menghubungi layanan pelanggan.
            </p>
            <ul>
              <li>
                <Check size={14} aria-hidden="true" /> Ekspor preferensi ke JSON dalam satu klik
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Preferensi hanya di browser ini (localStorage)
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Reset total kapan pun kamu mau
              </li>
            </ul>
            <div className="growth-loop-actions">
              <button type="button" className="arus-btn arus-btn--outline arus-btn--sm" onClick={exportData}>
                <Download size={15} aria-hidden="true" /> Ekspor data
              </button>
              <button type="button" className="arus-btn arus-btn--ghost arus-btn--sm" onClick={resetData}>
                <RotateCcw size={15} aria-hidden="true" /> Reset preferensi
              </button>
            </div>
          </article>
        </div>

        <div className="growth-lab">
          <div id="undang" className="growth-referral">
            <span className="eyebrow">Undang teman</span>
            <h3>
              Bawa satu teman, <em>mulai satu arus baru.</em>
            </h3>
            <p>
              Bagikan kode kamu. Saat teman membuka tautan dengan kode itu, Arus mencatat bahwa kamu yang mengundang — dan
              kamu berdua langsung mendapat satu sama lain di daftar “Mengikuti” (simulasi di browser ini).
            </p>
            {s.referredBy ? (
              <div className="growth-referred" data-testid="referred-badge">
                <Sparkles size={15} aria-hidden="true" /> Kamu diundang lewat kode <b>{s.referredBy}</b>
              </div>
            ) : null}
            <div className="growth-code-row">
              <div className="growth-code-box">
                <small>Kode kamu</small>
                <strong data-testid="ref-code">{s.refCode}</strong>
              </div>
              <div className="growth-code-actions">
                <button
                  type="button"
                  className="arus-btn arus-btn--dark arus-btn--sm"
                  onClick={() => copy(s.refCode, "code", `Kode ${s.refCode} disalin`)}
                >
                  {copied === "code" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  {copied === "code" ? "Tersalin" : "Salin kode"}
                </button>
                <button
                  type="button"
                  className="arus-btn arus-btn--primary arus-btn--sm"
                  data-testid="copy-invite"
                  onClick={() => copy(`${window.location.origin}${invitePath}`, "link", "Tautan undangan disalin — kirim ke temanmu")}
                >
                  {copied === "link" ? <Check size={15} aria-hidden="true" /> : <ArrowUpRight size={15} aria-hidden="true" />}
                  {copied === "link" ? "Tautan tersalin" : "Salin tautan undangan"}
                </button>
              </div>
            </div>
            <p className="growth-invite-preview">
              <span>Tautan kamu:</span> <code data-testid="ref-link">{invitePath}</code>
            </p>
            <div className="growth-referral-note">
              <Database size={15} aria-hidden="true" />
              <span>
                Tautan memakai parameter <code>?ref=</code>. Buka di tab privat untuk melihat Arus menyapa tamu undangan
                dengan kode di atas.
              </span>
            </div>
          </div>

          <div className="growth-calc">
            <span className="eyebrow">Kalkulator kreator</span>
            <h3>
              Hasil yang <em>bisa dihitung.</em>
            </h3>
            <p>
              Transparansi juga soal uang. Geser perkiraan penayangan bulananmu untuk melihat simulasi pembagian dana
              kreator dengan rumus yang ditulis terbuka.
            </p>
            <label className="growth-slider-label" htmlFor="growth-views">
              <span>Penayangan per bulan</span>
              <strong>{formatCount(views * 1000)}</strong>
            </label>
            <input
              id="growth-views"
              className="growth-slider"
              type="range"
              min={MIN_VIEWS_K}
              max={MAX_VIEWS_K}
              step={10}
              value={views}
              onChange={(event) => setViews(Number(event.target.value))}
              aria-label="Simulasi penayangan bulanan"
            />
            <div className="growth-slider-scale" aria-hidden="true">
              <span>10 rb</span>
              <span>2,5 jt</span>
              <span>5 jt</span>
            </div>
            <div className="growth-earning" data-testid="earning-value">
              <span>Perkiraan penghasilan</span>
              <strong>{rupiah(earnings)}</strong>
              <small>per bulan · simulasi</small>
            </div>
            <div className="growth-formula">
              <Calculator size={15} aria-hidden="true" />
              <span>
                <b>Rumus:</b> (penayangan − 10 rb) × Rp 15 per 1.000 penayangan + bonus Rp 250 rb jika ≥ 50 rb penayangan.
              </span>
            </div>
            <small className="growth-fine">
              Simulasi konsep, bukan janji pembayaran atau produk keuangan. Tidak ada uang yang berpindah di demo ini.
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}
