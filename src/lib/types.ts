export type User = {
  id: string;
  username: string;
  name: string;
  avatar: string;
  verified: boolean;
  bio: string;
  followers: number;
  following: number;
  likes: number;
  category: string;
};

export type Video = {
  id: string;
  userId: string;
  src: string;
  poster: string | null;
  caption: string;
  hashtags: string[];
  soundId: string | null;
  location: string;
  category: string;
  likes: number;
  shares: number;
  time: string;
  createdAt: string;
  isUserPost?: boolean;
  challenge?: boolean;
};

export type Comment = {
  id: string;
  videoId: string;
  userId: string;
  text: string;
  time: string;
  likes: number;
};

export type NotificationItem = { id: string; type: "like" | "comment" | "follow" | "mention"; userId: string; videoId?: string; text: string; time: string; read: boolean };
export type Conversation = { id: string; userId: string; unread: number; messages: { id: string; from: "me" | "them"; text: string; time: string; videoId?: string }[] };

export type ArusMode = "fokus" | "santai" | "kejutkan";
export type FeedTab = "foryou" | "following" | "challenge";
export type PanelTab = "comments" | "why" | "queue";
