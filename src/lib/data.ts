import raw from "./mock-data.json";
import type { ArusMode, Comment, Conversation, FeedTab, NotificationItem, PanelTab, User, Video } from "./types";
import { hashCode } from "./format";

export type { User, Video, Comment, Conversation, NotificationItem, ArusMode, FeedTab, PanelTab };

export const USERS = raw.users as User[];
export const SOUNDS = raw.sounds as { id: string; title: string; artist: string; cover: string }[];
export const CATEGORIES = raw.categories as string[];
export const NOTIFICATIONS = raw.notifications as NotificationItem[];
export const CONVERSATIONS = raw.conversations as Conversation[];
export const INITIAL_FOLLOWING = raw.initialFollowing as string[];
export const CURRENT_USER_ID = raw.currentUserId as string;
export const TRENDING = raw.trendingSearches as { term: string; views: string; category: string }[];

export const CHALLENGE = {
  id: "senja",
  tag: "#SenjaBercerita",
  title: "Senja Bercerita",
  kicker: "TANTANGAN ARUS · EDISI 01",
  desc: "Rekam 10 detik tentang senja di kotamu — tanpa filter, tanpa tekanan. 20 karya terbaik dapat sorotan beranda + hadiah tunai.",
  prize: "Rp 15 jt",
  participants: 12480,
  deadline: "31 Des 2026",
  cover: "/images/posters/v6.jpg",
};

const CHALLENGE_IDS = new Set(["v6", "v7", "v14", "v15", "v24", "v26"]);

export const SEED_VIDEOS: Video[] = (raw.videos as Video[]).map((video) => ({
  ...video,
  challenge: CHALLENGE_IDS.has(video.id),
  hashtags: CHALLENGE_IDS.has(video.id) ? [...new Set([...video.hashtags, "#senjabercerita"])] : video.hashtags,
}));

export const SEED_COMMENTS = raw.comments as Comment[];

export const MODES: { id: ArusMode; label: string; tagline: string; description: string }[] = [
  { id: "fokus", label: "Fokus", tagline: "Sesuai minatmu", description: "Arus diisi konten dari topik yang kamu pilih dan kategori yang menenangkan." },
  { id: "santai", label: "Santai", tagline: "Yang lagi ramai", description: "Campuran populer dan pilihanmu — enak buat nganggur 10 menit." },
  { id: "kejutkan", label: "Kejutkan aku", tagline: "Keluar dari gelembung", description: "Sengaja memutar topik di luar minatmu supaya wawasanmu nggak sempit." },
];

export const INTERESTS = [
  { id: "Alam", label: "Alam", emoji: "🌿" },
  { id: "Kuliner", label: "Kuliner", emoji: "☕" },
  { id: "Travel", label: "Travel", emoji: "🧭" },
  { id: "Kota", label: "Kota", emoji: "🌃" },
  { id: "Fesyen", label: "Fesyen", emoji: "🧥" },
  { id: "Seni", label: "Seni", emoji: "🎨" },
  { id: "Interior", label: "Interior", emoji: "🛋️" },
  { id: "Lifestyle", label: "Lifestyle", emoji: "🐈" },
];

export const CALM_CATEGORIES = new Set(["Alam", "Seni", "Kuliner", "Interior"]);

/** Personalised, explainable ordering — no hidden black box. */
export function buildQueue(
  videos: Video[],
  options: { tab: "foryou" | "following"; mode: ArusMode; interests: string[]; following: string[]; surpriseSeed?: number },
): Video[] {
  const { tab, mode, interests, following, surpriseSeed = 1 } = options;
  const interestSet = new Set(interests);
  if (tab === "following") {
    return videos.filter((video) => following.includes(video.userId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const scored = videos.map((video) => {
    const interested = interestSet.has(video.category);
    const isCalm = CALM_CATEGORIES.has(video.category);
    let score = Math.min(60, video.likes / 5000);
    if (mode === "fokus") {
      score += interested ? 120 : 18;
      score += isCalm ? 38 : 10;
      if (video.challenge) score += 8;
    } else if (mode === "santai") {
      score += interested ? 62 : 30;
      score += Math.min(70, video.likes / 4000);
    } else {
      score += interested ? 16 : 96;
      score += (hashCode(video.id + String(surpriseSeed)) % 60) / 2;
    }
    if (interestSet.size === 0) score += video.challenge ? 6 : 0;
    return { video, score };
  });
  scored.sort((a, b) => b.score - a.score || b.video.likes - a.video.likes);
  return scored.map((entry) => entry.video);
}

export function buildChallengeQueue(videos: Video[]): Video[] {
  return videos.filter((video) => video.challenge).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Human-readable explanation shown in the "Kenapa ini?" panel. */
export function explainVideo(
  video: Video,
  options: { tab: "foryou" | "following" | "challenge"; mode: ArusMode; interests: string[]; following: string[] },
): { headline: string; factors: { label: string; detail: string; weight: number }[] } {
  const { tab, mode, interests } = options;
  const creator = USERS.find((user) => user.id === video.userId);
  const factors: { label: string; detail: string; weight: number }[] = [];
  let headline = "";
  if (tab === "following") {
    headline = `Kamu mengikuti @${creator?.username ?? "kreator"}, jadi videonya muncul berurutan di Mengikuti.`;
    factors.push({ label: "Kamu mengikuti kreator ini", detail: "Tidak ada bobot tersembunyi di tab Mengikuti.", weight: 100 });
  } else if (tab === "challenge") {
    headline = `Video ini ikut tantangan ${CHALLENGE.tag}. Semua peserta ditampilkan setara, diurutkan dari yang terbaru.`;
    factors.push({ label: "Peserta tantangan", detail: CHALLENGE.tag, weight: 100 });
  } else if (mode === "fokus") {
    const interested = interests.includes(video.category);
    headline = interested
      ? `Kamu memilih ${video.category} sebagai minat, dan mode Fokus mendahulukan topik itu.`
      : `Mode Fokus menaikkan kategori yang menenangkan; ${video.category} masuk daftar itu.`;
    factors.push({ label: interested ? `Minat: ${video.category}` : "Kategori menenangkan", detail: interested ? "Dipilih langsung olehmu saat onboarding." : `${video.category} ada di daftar konten tenang.`, weight: interested ? 74 : 34 });
    factors.push({ label: "Interaksi penonton lain", detail: `${(video.likes / 1000).toFixed(1)} rb suka — bobotnya dibatasi maksimal 60 poin.`, weight: Math.round(Math.min(60, video.likes / 5000)) });
  } else if (mode === "santai") {
    headline = `Mode Santai mencampur topik populer dengan minatmu${interests.includes(video.category) ? ` (${video.category} termasuk)` : ""}.`;
    factors.push({ label: interests.includes(video.category) ? `Minat: ${video.category}` : "Di luar minatmu", detail: "Minat memberi dorongan, bukan penentu tunggal.", weight: interests.includes(video.category) ? 62 : 30 });
    factors.push({ label: "Sedang populer", detail: "Suka & simpan dari penonton lain ikut dihitung.", weight: Math.round(Math.min(70, video.likes / 4000)) });
  } else {
    headline = `Mode Kejutkan Aku sengaja memutar ${video.category}${interests.includes(video.category) ? "" : " yang belum kamu pilih"} supaya arusmu nggak monoton.`;
    factors.push({ label: "Di luar gelembung minatmu", detail: "Skor tinggi untuk kategori yang belum kamu pilih.", weight: 96 });
    factors.push({ label: "Kejutan terjadwal", detail: "Urutan diacak deterministik, bukan berdasarkan profiling sensitif.", weight: 38 });
  }
  return { headline, factors };
}

export function challengeCountdown(): string {
  return CHALLENGE.deadline;
}
