/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import raw from "@/lib/mock-data.json";
import type { User, Video } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

const videos = raw.videos as Video[];
const users = raw.users as User[];

export function generateStaticParams() {
  return videos.map((video) => ({ id: video.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const video = videos.find((entry) => entry.id === id);
  if (!video) return { title: "Video tidak ditemukan — ARUS" };
  const creator = users.find((user) => user.id === video.userId);
  return {
    title: `${video.caption.slice(0, 60)} — @${creator?.username ?? "kreator"} | ARUS`,
    description: `${video.caption} — tonton di ARUS, feed yang ikut kamu.`,
  };
}

export default async function VideoSharePage({ params }: Props) {
  const { id } = await params;
  const video = videos.find((entry) => entry.id === id);
  if (!video) notFound();
  const creator = users.find((user) => user.id === video.userId);
  const related = videos.filter((entry) => entry.id !== video.id && entry.category === video.category).slice(0, 4);

  return (
    <main className="share-page">
      <div className="share-page-inner">
        <Link href="/" className="share-page-brand" aria-label="ARUS — beranda">
          <span aria-hidden="true">
            <svg viewBox="0 0 32 32" width="22" height="22" fill="none">
              <path d="M4 11.5c3.2-3.4 6.4-3.4 9.6 0s6.4 3.4 9.6 0 5.6-3.4 8.8 0" stroke="#031216" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M4 17c3.2-3.4 6.4-3.4 9.6 0s6.4 3.4 9.6 0 5.6-3.4 8.8 0" stroke="#031216" strokeWidth="2.5" strokeLinecap="round" opacity="0.72" />
              <path d="M4 22.5c3.2-3.4 6.4-3.4 9.6 0s6.4 3.4 9.6 0 5.6-3.4 8.8 0" stroke="#031216" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
            </svg>
          </span>
          ARUS<span>.</span>
        </Link>

        <div className="share-page-grid">
          <div className="share-page-player">
            <video src={video.src} poster={video.poster ?? undefined} controls autoPlay muted loop playsInline preload="metadata" />
            <div className="share-page-meta">
              {creator ? <img src={creator.avatar} alt="" width={44} height={44} /> : null}
              <div>
                <strong>@{creator?.username ?? "kreator"}</strong>
                <span>{creator?.name ?? "Kreator ARUS"} · {video.category}</span>
              </div>
            </div>
            <p className="share-page-caption">{video.caption}</p>
            <div className="share-page-tags">
              {video.hashtags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>

          <aside className="share-page-side">
            <span className="share-page-eyebrow">DIBAGIKAN DI ARUS</span>
            <h1>
              Video ini dikirim untukmu. <em>Buka arus lengkapnya?</em>
            </h1>
            <p>
              ARUS adalah feed video pendek yang menjelaskan alasannya, memberi tiga mode tontonan, dan mengingatkanmu
              berhenti setiap enam video. Tanpa login, tanpa iklan.
            </p>
            <a href={`/?v=${video.id}`} className="share-page-cta">
              Tonton di Arus — mulai dari video ini →
            </a>
            <Link href="/" className="share-page-secondary">
              Jelajahi beranda ARUS
            </Link>

            {related.length ? (
              <div className="share-page-related">
                <span className="share-page-eyebrow">SEKARANG DI KATEGORI {video.category.toUpperCase()}</span>
                <div className="share-page-related-grid">
                  {related.map((entry) => (
                    <Link key={entry.id} href={`/v/${entry.id}`} className="share-page-related-tile">
                      {entry.poster ? <img src={entry.poster} alt="" loading="lazy" /> : null}
                      <span>{entry.caption.slice(0, 46)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </aside>
        </div>

        <footer className="share-page-foot">
          Demo edukasi ARUS — tidak berafiliasi dengan TikTok atau ByteDance. Preferensi &amp; data hanya tersimpan di
          browser pengunjung.
        </footer>
      </div>
    </main>
  );
}
