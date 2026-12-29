/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo } from "react";
import { ArrowUpRight, BadgeCheck, Check, Heart, Plus, Users } from "lucide-react";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useArus } from "@/lib/store";

export function Creators() {
  const s = useArus();
  const creators = useMemo(
    () => [...s.users].sort((a, b) => b.followers - a.followers),
    [s.users],
  );

  return (
    <section id="kreator" className="section section--ink creators" aria-labelledby="creators-title">
      <div className="arus-container">
        <header className="section-head section-head--split">
          <div>
            <span className="eyebrow eyebrow--light">03 — Kreator</span>
            <h2 id="creators-title">
              Wajah di balik <em>setiap arus.</em>
            </h2>
          </div>
          <div className="creators-head-side">
            <p className="section-lead">
              Dua belas kreator demo dengan cerita berbeda. Ikuti langsung dari kartu ini, atau buka profil untuk melihat
              karya dan alasan mereka bergabung.
            </p>
            <div className="creators-summary">
              <span>
                <Users size={15} aria-hidden="true" /> Kamu mengikuti <b>{s.following.length}</b> kreator
              </span>
              <span>
                <Heart size={15} aria-hidden="true" /> {formatCount(s.users.reduce((total, user) => total + user.likes, 0))} total suka
              </span>
            </div>
          </div>
        </header>

        <div className="creators-grid">
          {creators.map((user, index) => {
            const videos = s.videos.filter((video) => video.userId === user.id);
            const following = s.isFollowing(user.id);
            const isSelf = user.id === s.currentUser.id;
            return (
              <article
                key={user.id}
                className={cn("creator-card", index === 0 && "creator-card--featured")}
                style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
              >
                <div className="creator-card-top">
                  <button
                    type="button"
                    className="creator-card-avatar"
                    aria-label={`Lihat profil ${user.username}`}
                    onClick={() => s.openCreator(user.id)}
                  >
                    <img src={user.avatar} alt="" loading="lazy" />
                    {user.verified ? (
                      <span className="creator-card-verified" aria-hidden="true">
                        <BadgeCheck size={15} />
                      </span>
                    ) : null}
                  </button>
                  <div className="creator-card-id">
                    <h3>
                      {user.name}
                      {user.verified ? <span className="sr-only"> (terverifikasi)</span> : null}
                    </h3>
                    <span>
                      @{user.username} · {user.category}
                    </span>
                  </div>
                  {isSelf ? (
                    <span className="creator-card-self">Kamu</span>
                  ) : (
                    <button
                      type="button"
                      className={cn("creator-follow", following && "is-following")}
                      aria-label={following ? `Berhenti mengikuti kreator ${user.username}` : `Ikuti kreator ${user.username}`}
                      aria-pressed={following}
                      onClick={() => s.toggleFollow(user.id)}
                    >
                      {following ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
                      {following ? "Mengikuti" : "Ikuti"}
                    </button>
                  )}
                </div>

                <p className="creator-card-bio">{user.bio}</p>

                <div className="creator-card-stats">
                  <span>
                    <strong>{formatCount(s.followerCount(user))}</strong> pengikut
                  </span>
                  <span>
                    <strong>{formatCount(user.likes)}</strong> suka
                  </span>
                  <span>
                    <strong>{videos.length}</strong> video
                  </span>
                </div>

                <div className="creator-card-work">
                  {videos.slice(0, 3).map((video) => (
                    <button
                      key={video.id}
                      type="button"
                      className="creator-thumb"
                      aria-label={`Buka video ${video.caption.slice(0, 40)}`}
                      onClick={() => s.openVideo(video.id, { tab: "foryou" })}
                    >
                      {video.poster ? <img src={video.poster} alt="" loading="lazy" /> : <video src={video.src} muted playsInline preload="metadata" />}
                      <span>
                        <Heart size={11} fill="currentColor" aria-hidden="true" /> {formatCount(s.likeCount(video))}
                      </span>
                    </button>
                  ))}
                  {videos.length === 0 ? <span className="creator-card-novideo">Belum ada video.</span> : null}
                </div>

                <button type="button" className="creator-card-open" onClick={() => s.openCreator(user.id)}>
                  Buka profil <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
