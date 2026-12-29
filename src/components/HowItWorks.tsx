"use client";

import { ArrowRight, BookOpen, Check, Ear, Gauge, HeartHandshake, SlidersHorizontal, X } from "lucide-react";
import { MODES } from "@/lib/data";
import { scrollToSection, useArus } from "@/lib/store";

const STEPS = [
  {
    number: "01",
    icon: SlidersHorizontal,
    title: "Kamu bilang mau apa.",
    body: "Pilih minat dan satu dari tiga mode: Fokus untuk topik pilihanmu, Santai untuk campuran populer, atau Kejutkan Aku untuk sengaja keluar dari gelembung.",
    action: (open: () => void) => ({ label: "Atur minat & mode", onClick: open }),
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Arus menjelaskan dirinya.",
    body: "Setiap video punya panel “Kenapa ini?” berisi faktor dan bobot yang membuatnya muncul. Tidak ada alasan yang disembunyikan di balik layar.",
    action: () => ({ label: "Lihat panel Kenapa ini?", onClick: () => scrollToSection("tonton") }),
  },
  {
    number: "03",
    icon: Ear,
    title: "Kamu boleh berhenti.",
    body: "Autoplay bisa dimatikan, ada mode hemat, dan setiap enam video Arus menawarkan jeda — bukan memaksa, tapi mengingatkan bahwa waktumu milikmu.",
    action: () => ({ label: "Coba Jeda Sebentar", onClick: () => scrollToSection("tonton") }),
  },
];

const COMPARE: { aspect: string; biasa: string; arus: string }[] = [
  {
    aspect: "Urutan video",
    biasa: "Algoritma tertutup; kamu tidak tahu kenapa satu video muncul.",
    arus: "Bisa dibaca: tab, mode, minat, dan bobot tiap faktor ditampilkan.",
  },
  {
    aspect: "Kendali atas waktu",
    biasa: "Scroll tanpa ujung, autoplay selalu menyala.",
    arus: "Autoplay bisa dimatikan, mode hemat, pengingat jeda tiap 6 video.",
  },
  {
    aspect: "Minatmu",
    biasa: "Disimpulkan diam-diam dari perilaku dan data pihak ketiga.",
    arus: "Dinyatakan langsung saat onboarding, bisa diubah kapan saja.",
  },
  {
    aspect: "Data",
    biasa: "Tersebar di server yang tidak kamu pegang.",
    arus: "Preferensi tersimpan di browser ini, bisa diekspor jadi JSON.",
  },
  {
    aspect: "Kreator baru",
    biasa: "Bersaing dengan akun besar tanpa jalur yang jelas.",
    arus: "Tantangan bertema dengan penilaian setara dan sorotan beranda.",
  },
];

const LOOP_METRICS = [
  { label: "Langkah onboarding", value: "3", note: "minat → mode → tonton" },
  { label: "Faktor yang dijelaskan", value: "2–5", note: "per video, dengan bobot" },
  { label: "Video sebelum jeda", value: "6", note: "bisa diatur di pengaturan" },
];

export function HowItWorks() {
  const s = useArus();
  return (
    <section id="cara-kerja" className="section section--paper how" aria-labelledby="how-title">
      <div className="arus-container">
        <header className="section-head section-head--split">
          <div>
            <span className="eyebrow">Cara Kerja</span>
            <h2 id="how-title">
              Algoritma yang <em>bisa kamu baca.</em>
            </h2>
          </div>
          <p className="section-lead">
            TikTok hebat karena feed-nya terasa personal. Arus mengambil kekuatan itu, lalu menambahkan tiga hal yang sering
            hilang: penjelasan, kendali, dan hak untuk berhenti.
          </p>
        </header>

        <div className="how-steps">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const action = step.action(index === 0 ? s.openOnboarding : () => undefined);
            return (
              <article key={step.number} className="how-step">
                <div className="how-step-top">
                  <span className="how-step-number">{step.number}</span>
                  <span className="how-step-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <button type="button" className="how-step-link" onClick={action.onClick}>
                  {action.label} <ArrowRight size={15} aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>

        <div className="how-flow" aria-label="Alur kerja Arus">
          <div className="how-flow-node">
            <span className="how-flow-kicker">Masukan</span>
            <strong>Minat + mode</strong>
            <small>Dipilih langsung olehmu</small>
          </div>
          <span className="how-flow-arrow" aria-hidden="true">
            →
          </span>
          <div className="how-flow-node how-flow-node--accent">
            <span className="how-flow-kicker">Proses</span>
            <strong>Skor terbuka</strong>
            <small>Populer (maks. 60) + minat + kejutan</small>
          </div>
          <span className="how-flow-arrow" aria-hidden="true">
            →
          </span>
          <div className="how-flow-node">
            <span className="how-flow-kicker">Keluaran</span>
            <strong>Antrean + alasan</strong>
            <small>Bisa dilihat di panel “Antrean”</small>
          </div>
          <span className="how-flow-arrow" aria-hidden="true">
            →
          </span>
          <div className="how-flow-node">
            <span className="how-flow-kicker">Kendali</span>
            <strong>Jeda & mode hemat</strong>
            <small>Kamu yang memutuskan kapan lanjut</small>
          </div>
        </div>

        <div className="how-lower">
          <div className="how-table-wrap">
            <div className="how-table-head">
              <span className="eyebrow">Perbandingan jujur</span>
              <h3>Feed yang biasa kamu kenal vs Arus</h3>
            </div>
            <div className="how-table" role="table" aria-label="Perbandingan feed biasa dan Arus">
              <div className="how-row how-row--head" role="row">
                <span role="columnheader">Aspek</span>
                <span role="columnheader">Feed pada umumnya</span>
                <span role="columnheader">Arus</span>
              </div>
              {COMPARE.map((row) => (
                <div key={row.aspect} className="how-row" role="row">
                  <strong role="cell">{row.aspect}</strong>
                  <span role="cell" className="how-cell-old">
                    <X size={14} aria-hidden="true" /> {row.biasa}
                  </span>
                  <span role="cell" className="how-cell-new">
                    <Check size={14} aria-hidden="true" /> {row.arus}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <aside className="how-aside">
            <div className="how-aside-card">
              <span className="eyebrow">Mode Arus</span>
              {MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  className={`how-mode ${s.mode === mode.id ? "is-on" : ""}`}
                  onClick={() => {
                    s.setMode(mode.id);
                    s.showToast(`Mode ${mode.label} aktif di Ruang Tonton`);
                  }}
                >
                  <span>
                    <strong>{mode.label}</strong>
                    <small>{mode.tagline}</small>
                  </span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              ))}
              <button type="button" className="arus-btn arus-btn--primary arus-btn--sm" onClick={() => scrollToSection("tonton")}>
                Coba di Ruang Tonton
              </button>
            </div>

            <div className="how-aside-card how-aside-card--metrics">
              <span className="eyebrow">Prinsip dalam angka</span>
              {LOOP_METRICS.map((metric) => (
                <div key={metric.label} className="how-metric">
                  <strong>{metric.value}</strong>
                  <span>
                    {metric.label}
                    <small>{metric.note}</small>
                  </span>
                </div>
              ))}
              <div className="how-aside-note">
                <Gauge size={15} aria-hidden="true" />
                <span>Semua angka di halaman ini adalah parameter demo yang benar-benar dipakai aplikasi ini.</span>
              </div>
              <div className="how-aside-note">
                <HeartHandshake size={15} aria-hidden="true" />
                <span>Tanpa iklan, tanpa pelacak pihak ketiga, tanpa penjualan data.</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
