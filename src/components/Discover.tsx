/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Flame, Heart, Play, Search, X } from "lucide-react";
import { CATEGORIES, TRENDING } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/cn";
import { useArus } from "@/lib/store";

const ALL = "Semua";

export function Discover() {
  const s = useArus();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(ALL);
  const [hashtag, setHashtag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const video of s.videos) {
      for (const tag of video.hashtags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 10);
  }, [s.videos]);

  const normalizedQuery = query.trim().toLowerCase().replace(/^#/, "");

  const results = useMemo(() => {
    return s.videos.filter((video) => {
      if (category !== ALL && video.category !== category) return false;
      if (hashtag && !video.hashtags.includes(hashtag)) return false;
      if (!normalizedQuery) return true;
      const creator = s.getUser(video.userId);
      const haystack = [
        video.caption,
        video.category,
        video.location,
        video.hashtags.join(" "),
        creator ? `${creator.username} ${creator.name}` : "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [s, category, hashtag, normalizedQuery]);

  const creatorMatches = useMemo(() => {
    if (!normalizedQuery) return [];
    return s.users.filter((user) =>
      `${user.name} ${user.username} ${user.category} ${user.bio}`.toLowerCase().includes(normalizedQuery),
    );
  }, [s.users, normalizedQuery]);

  const reset = () => {
    setQuery("");
    setCategory(ALL);
    setHashtag(null);
  };

  const activeFilter = query.trim() !== "" || category !== ALL || hashtag !== null;

  return (
    <section id="jelajah" className="section section--paper discover" aria-labelledby="discover-title">
      <div className="arus-container">
        <header className="section-head section-head--split">
          <div>
            <span className="eyebrow">02 — Jelajah</span>
            <h2 id="discover-title">
              Cari rasa, <em>bukan cuma tren.</em>
            </h2>
          </div>
          <p className="section-lead">
            Pencarian yang mencari isi dan orang — bukan cuma hashtag yang sedang dibayar. Saring kategori, ikuti tag, lalu
            buka videonya langsung di Ruang Tonton.
          </p>
        </header>

        <div className="disc-search-row">
          <label className="disc-search" htmlFor="arus-search">
            <Search size={19} aria-hidden="true" />
            <input
              id="arus-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari video, kreator, kategori, atau #tag…"
              autoComplete="off"
              aria-label="Cari video, kreator, atau tag"
            />
            {query ? (
              <button type="button" aria-label="Hapus pencarian" onClick={() => setQuery("")}>
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </label>
          <div className="disc-trending">
            <span className="disc-trending-label">
              <Flame size={14} aria-hidden="true" /> Ramai dicari
            </span>
            {TRENDING.slice(0, 5).map((trend) => (
              <button
                key={trend.term}
                type="button"
                className={cn("disc-trend-chip", normalizedQuery === trend.term.toLowerCase() && "is-on")}
                aria-label={`Cari tren ${trend.term}`}
                onClick={() => {
                  setHashtag(null);
                  setQuery(trend.term);
                }}
              >
                {trend.term}
                <i>{trend.views}</i>
              </button>
            ))}
          </div>
        </div>

        <div className="disc-filters">
          <div className="disc-cats" role="group" aria-label="Saring kategori">
            {[ALL, ...CATEGORIES.filter((entry) => entry !== ALL)].map((entry) => (
              <button
                key={entry}
                type="button"
                className={cn("disc-cat", category === entry && "is-on")}
                aria-pressed={category === entry}
                aria-label={`Kategori ${entry}`}
                onClick={() => setCategory(entry)}
              >
                {entry}
              </button>
            ))}
          </div>
          <div className="disc-tags" role="group" aria-label="Saring hashtag">
            {allTags.map(([tag, count]) => (
              <button
                key={tag}
                type="button"
                className={cn("disc-tag", hashtag === tag && "is-on")}
                aria-pressed={hashtag === tag}
                aria-label={`Tag ${tag}`}
                onClick={() => setHashtag(hashtag === tag ? null : tag)}
              >
                {tag}
                <i>{count}</i>
              </button>
            ))}
          </div>
        </div>

        {creatorMatches.length > 0 ? (
          <div className="disc-people" data-testid="disc-people">
            <span className="disc-people-label">Kreator yang cocok</span>
            <div className="disc-people-list">
              {creatorMatches.map((user) => (
                <button key={user.id} type="button" className="disc-person" onClick={() => s.openCreator(user.id)}>
                  <img src={user.avatar} alt="" width={36} height={36} />
                  <span>
                    <strong>
                      {user.name}
                      {user.verified ? <Check size={12} aria-hidden="true" /> : null}
                    </strong>
                    <small>@{user.username} · {formatCount(s.followerCount(user))} pengikut</small>
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="disc-result-bar">
          <span data-testid="disc-count">
            <strong>{results.length}</strong> dari {s.videos.length} video
            {hashtag ? <> · tag <b>{hashtag}</b></> : null}
            {category !== ALL ? <> · kategori <b>{category}</b></> : null}
            {query.trim() ? <> · “{query.trim()}”</> : null}
          </span>
          {activeFilter ? (
            <button type="button" className="disc-reset" onClick={reset}>
              <X size={14} aria-hidden="true" /> Atur ulang
            </button>
          ) : null}
        </div>

        {results.length === 0 ? (
          <div className="disc-empty" data-testid="disc-empty">
            <span className="disc-empty-icon">
              <Search size={26} aria-hidden="true" />
            </span>
            <strong>Belum ada yang cocok dengan pencarianmu.</strong>
            <p>Coba kata yang lebih umum, lepas filter kategori, atau mulai dari tag yang sedang ramai.</p>
            <button type="button" className="arus-btn arus-btn--primary arus-btn--sm" onClick={reset}>
              Tampilkan semua video
            </button>
          </div>
        ) : (
          <div className="disc-grid" data-testid="disc-grid">
            {results.map((video, index) => {
              const creator = s.getUser(video.userId);
              return (
                <button
                  key={video.id}
                  type="button"
                  className="disc-tile"
                  aria-label={`Buka video ${video.caption.slice(0, 48)}`}
                  data-testid={`disc-tile-${video.id}`}
                  style={{ animationDelay: `${Math.min(index, 9) * 34}ms` }}
                  onClick={() => s.openVideo(video.id, { tab: "foryou" })}
                >
                  <span className="disc-tile-media">
                    {video.poster ? (
                      <img src={video.poster} alt="" loading="lazy" />
                    ) : (
                      <video src={video.src} muted playsInline preload="metadata" />
                    )}
                    <span className="disc-tile-shade" aria-hidden="true" />
                    <span className="disc-tile-play" aria-hidden="true">
                      <Play size={16} fill="currentColor" />
                    </span>
                    <span className="disc-tile-cat">{video.category}</span>
                    {video.challenge ? <span className="disc-tile-flag">#SenjaBercerita</span> : null}
                    <span className="disc-tile-likes">
                      <Heart size={13} fill="currentColor" aria-hidden="true" /> {formatCount(s.likeCount(video))}
                    </span>
                  </span>
                  <span className="disc-tile-meta">
                    <strong>@{creator?.username ?? "kreator"}</strong>
                    <small>{video.caption}</small>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
