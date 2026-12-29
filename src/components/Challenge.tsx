/* eslint-disable @next/next/no-img-element */
"use client";

import { ArrowUpRight, CalendarClock, Heart, Play, Sparkles, Trophy, Users } from "lucide-react";
import { CHALLENGE } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { useArus } from "@/lib/store";

export function Challenge() {
  const s = useArus();
  const entries = s.videos.filter((video) => video.challenge);
  const totalLikes = entries.reduce((sum, video) => sum + s.likeCount(video), 0);

  return (
    <section id="tantangan" className="section section--ink challenge" aria-labelledby="challenge-title">
      <div className="challenge-glow" aria-hidden="true" />
      <div className="arus-container">
        <div className="challenge-top">
          <div className="challenge-copy">
            <span className="eyebrow eyebrow--light">{CHALLENGE.kicker}</span>
            <h2 id="challenge-title">
              Satu tema. <em>Semua orang dapat panggung.</em>
            </h2>
            <p>
              Tantangan bertema memberi alasan baru untuk kembali setiap minggu — dan memberi kreator baru jalur terang
              menuju beranda. Semua peserta diurutkan setara: dari yang terbaru, bukan dari jumlah pengikut.
            </p>
            <div className="challenge-tags">
              <span className="challenge-tag">{CHALLENGE.tag}</span>
              <span className="challenge-edition">Edisi 01 · {CHALLENGE.deadline}</span>
            </div>
            <div className="challenge-actions">
              <button
                type="button"
                className="arus-btn arus-btn--lime arus-btn--lg"
                data-testid="challenge-join"
                onClick={() => s.openCreate(true)}
              >
                <Sparkles size={17} aria-hidden="true" /> Ikut tantangan
              </button>
              <button
                type="button"
                className="arus-btn arus-btn--ghost-light arus-btn--lg"
                data-testid="challenge-see-entries"
                onClick={() => {
                  s.setFeedTab("challenge");
                  s.openVideo(entries[0]?.id ?? "v6", { tab: "challenge" });
                }}
              >
                Lihat semua karya <ArrowUpRight size={17} aria-hidden="true" />
              </button>
            </div>
            <small className="challenge-fine">
              Angka hadiah, peserta, dan tenggat adalah simulasi konsep untuk demo ini — bukan program berhadiah nyata.
            </small>
          </div>

          <aside className="challenge-stats" aria-label="Statistik tantangan">
            <div className="challenge-stat challenge-stat--hero">
              <span className="challenge-stat-icon">
                <Trophy size={19} aria-hidden="true" />
              </span>
              <strong>{CHALLENGE.prize}</strong>
              <span>total hadiah untuk 20 karya pilihan</span>
            </div>
            <div className="challenge-stat">
              <Users size={18} aria-hidden="true" />
              <strong>{formatCount(CHALLENGE.participants)}</strong>
              <span>peserta terdaftar</span>
            </div>
            <div className="challenge-stat">
              <CalendarClock size={18} aria-hidden="true" />
              <strong>8 hari</strong>
              <span>menuju penilaian</span>
            </div>
            <div className="challenge-stat">
              <Heart size={18} aria-hidden="true" />
              <strong>{formatCount(totalLikes)}</strong>
              <span>suka untuk {entries.length} karya di halaman ini</span>
            </div>
          </aside>
        </div>

        <div className="challenge-grid">
          {entries.map((video, index) => {
            const creator = s.getUser(video.userId);
            return (
              <button
                key={video.id}
                type="button"
                className={`challenge-card challenge-card--${index + 1}`}
                aria-label={`Buka karya tantangan oleh @${creator?.username ?? "kreator"}`}
                data-testid={`challenge-card-${video.id}`}
                onClick={() => s.openVideo(video.id, { tab: "challenge" })}
              >
                <img src={video.poster ?? `/images/posters/${video.id}.jpg`} alt="" loading="lazy" />
                <span className="challenge-card-shade" aria-hidden="true" />
                <span className="challenge-card-play" aria-hidden="true">
                  <Play size={16} fill="currentColor" />
                </span>
                <span className="challenge-card-meta">
                  <strong>
                    @{creator?.username ?? "kreator"}
                    {index === 0 ? <i>Pilihan editor</i> : null}
                  </strong>
                  <small>{video.caption}</small>
                </span>
                <span className="challenge-card-likes">
                  <Heart size={12} fill="currentColor" aria-hidden="true" /> {formatCount(s.likeCount(video))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="challenge-steps">
          <div>
            <span>1</span>
            <p>
              <strong>Rekam 10 detik senja</strong>
              Tanpa filter wajib, tanpa lagu yang harus viral.
            </p>
          </div>
          <div>
            <span>2</span>
            <p>
              <strong>Unggah lewat Create Studio</strong>
              Pilih klip demo atau video dari galeri perangkatmu.
            </p>
          </div>
          <div>
            <span>3</span>
            <p>
              <strong>Masuk antrean setara</strong>
              Tayang di tab Tantangan dan bisa dinilai siapa saja.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
