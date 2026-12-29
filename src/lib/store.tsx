"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  buildChallengeQueue,
  buildQueue,
  CATEGORIES,
  CURRENT_USER_ID,
  explainVideo,
  INITIAL_FOLLOWING,
  MODES,
  SEED_COMMENTS,
  SEED_VIDEOS,
  SOUNDS,
  USERS,
  type ArusMode,
  type Comment,
  type FeedTab,
  type PanelTab,
  type User,
  type Video,
} from "./data";
import { hashCode, normalizeTags } from "./format";

const PREFS_KEY = "arus-prefs-v1";

type Prefs = {
  interests: string[];
  mode: ArusMode;
  onboarded: boolean;
  autoPlay: boolean;
  healthyPause: boolean;
  following: string[];
  likedIds: string[];
  savedIds: string[];
  commentLikes: string[];
  refCode: string;
  referredBy: string | null;
};

type CreateInput = {
  demoId?: string;
  fileUrl?: string;
  caption: string;
  extraTags: string[];
  category: string;
  challenge: boolean;
};

type ArusValue = {
  hydrated: boolean;
  users: User[];
  videos: Video[];
  comments: Comment[];
  sounds: { id: string; title: string; artist: string; cover: string }[];
  categories: string[];
  currentUser: User;
  interests: string[];
  mode: ArusMode;
  feedTab: FeedTab;
  panelTab: PanelTab;
  queue: Video[];
  currentIndex: number;
  currentVideo: Video | undefined;
  autoPlay: boolean;
  healthyPause: boolean;
  watchedCount: number;
  following: string[];
  likedIds: string[];
  savedIds: string[];
  commentLikes: string[];
  onboardingOpen: boolean;
  createOpen: boolean;
  createChallenge: boolean;
  shareVideoId: string | null;
  creatorId: string | null;
  breakOpen: boolean;
  takingBreak: boolean;
  refCode: string;
  referredBy: string | null;
  toast: { id: number; text: string } | null;

  getUser: (id: string) => User | undefined;
  getUserByUsername: (username: string) => User | undefined;
  getVideo: (id: string) => Video | undefined;
  getSound: (id?: string | null) => { id: string; title: string; artist: string; cover: string } | undefined;
  getComments: (videoId: string) => Comment[];
  likeCount: (video: Video) => number;
  saveCount: (video: Video) => number;
  commentLikeCount: (comment: Comment) => number;
  followerCount: (user: User) => number;
  followingCount: (user: User) => number;
  isLiked: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  isFollowing: (userId: string) => boolean;
  isCommentLiked: (id: string) => boolean;
  explainCurrent: () => { headline: string; factors: { label: string; detail: string; weight: number }[] };

  setMode: (mode: ArusMode) => void;
  setFeedTab: (tab: FeedTab) => void;
  setPanelTab: (tab: PanelTab) => void;
  toggleAutoPlay: () => void;
  toggleHealthyPause: () => void;
  setInterests: (interests: string[]) => void;
  goNext: () => void;
  goPrev: () => void;
  jumpToIndex: (index: number) => void;
  openVideo: (videoId: string, options?: { tab?: FeedTab; scroll?: boolean }) => void;
  acknowledgeBreak: () => void;
  takeBreak: () => void;
  continueAfterBreak: () => void;
  openOnboarding: () => void;
  completeOnboarding: (interests: string[], mode: ArusMode, goToTheater?: boolean) => void;
  showToast: (text: string) => void;
  toggleLike: (videoId: string) => void;
  toggleSave: (video: Video) => void;
  toggleFollow: (userId: string, silent?: boolean) => void;
  addComment: (videoId: string, text: string) => void;
  toggleCommentLike: (commentId: string) => void;
  openShare: (videoId: string) => void;
  closeShare: () => void;
  openCreate: (challenge?: boolean) => void;
  closeCreate: () => void;
  createVideo: (input: CreateInput) => Video;
  openCreator: (userId: string) => void;
  closeCreator: () => void;
};

const ArusContext = createContext<ArusValue | null>(null);

export function scrollToSection(id: string) {
  if (typeof document === "undefined") return;
  const node = document.getElementById(id);
  if (!node) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Long jumps (e.g. from Discover back to the theater) snap; nearby anchors glide.
  const far = Math.abs(node.getBoundingClientRect().top) > window.innerHeight * 2.2;
  node.scrollIntoView({ behavior: reduce || far ? "instant" : "smooth", block: "start" });
}

function makeRefCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `ARUS-${code}`;
}

export function ArusProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [videos, setVideos] = useState<Video[]>(SEED_VIDEOS);
  const [comments, setComments] = useState<Comment[]>(SEED_COMMENTS);
  const [interests, setInterestsState] = useState<string[]>([]);
  const [mode, setModeState] = useState<ArusMode>("fokus");
  const [feedTab, setFeedTabState] = useState<FeedTab>("foryou");
  const [panelTab, setPanelTab] = useState<PanelTab>("why");
  const [autoPlay, setAutoPlay] = useState(true);
  const [healthyPause, setHealthyPause] = useState(true);
  const [watchedCount, setWatchedCount] = useState(0);
  const [following, setFollowing] = useState<string[]>(INITIAL_FOLLOWING);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [commentLikes, setCommentLikes] = useState<string[]>([]);
  const [refCode, setRefCode] = useState("ARUS-7X2K");
  const [referredBy, setReferredBy] = useState<string | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createChallenge, setCreateChallenge] = useState(false);
  const [shareVideoId, setShareVideoId] = useState<string | null>(null);
  const [creatorId, setCreatorId] = useState<string | null>(null);
  const [breakOpen, setBreakOpen] = useState(false);
  const [takingBreak, setTakingBreak] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pendingVideoId, setPendingVideoId] = useState<string | null>(null);
  const [surpriseSeed, setSurpriseSeed] = useState(1);
  const toastIdRef = useRef(0);
  const counterRef = useRef(1);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate persisted preferences once on the client.
  useEffect(() => {
    let stored: Partial<Prefs> = {};
    try {
      stored = JSON.parse(window.localStorage.getItem(PREFS_KEY) || "{}") as Partial<Prefs>;
    } catch {
      stored = {};
    }
    const ownCode = stored.refCode || makeRefCode();
    let invitedBy = stored.referredBy ?? null;
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref");
      if (ref && /^ARUS-[A-Z0-9]{4}$/i.test(ref) && ref.toUpperCase() !== ownCode) {
        invitedBy = ref.toUpperCase();
      }
      const center = params.get("v");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- deep link target from ?v= on first load
      if (center) setPendingVideoId(center);
    } catch {
      /* ignore */
    }
    setInterestsState(Array.isArray(stored.interests) ? stored.interests : []);
    setModeState(stored.mode && MODES.some((entry) => entry.id === stored.mode) ? stored.mode : "fokus");
    setAutoPlay(stored.autoPlay !== false);
    setHealthyPause(stored.healthyPause !== false);
    setFollowing(Array.isArray(stored.following) ? stored.following : INITIAL_FOLLOWING);
    setLikedIds(Array.isArray(stored.likedIds) ? stored.likedIds : []);
    setSavedIds(Array.isArray(stored.savedIds) ? stored.savedIds : []);
    setCommentLikes(Array.isArray(stored.commentLikes) ? stored.commentLikes : []);
    setRefCode(ownCode);
    setReferredBy(invitedBy);
    setOnboarded(Boolean(stored.onboarded));
    setOnboardingOpen(!stored.onboarded);
    setHydrated(true);
  }, []);

  // Persist preferences (debounced) after hydration.
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        const prefs: Prefs = { interests, mode, onboarded, autoPlay, healthyPause, following, likedIds, savedIds, commentLikes, refCode, referredBy };
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      } catch {
        /* storage unavailable */
      }
    }, 180);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [hydrated, interests, mode, onboarded, autoPlay, healthyPause, following, likedIds, savedIds, commentLikes, refCode, referredBy]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2700);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((text: string) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, text });
  }, []);

  const currentUser = useMemo(() => USERS.find((user) => user.id === CURRENT_USER_ID) ?? USERS[0], []);

  const queue = useMemo(() => {
    if (feedTab === "challenge") return buildChallengeQueue(videos);
    return buildQueue(videos, { tab: feedTab, mode, interests, following, surpriseSeed });
  }, [videos, feedTab, mode, interests, following, surpriseSeed]);

  // Resolve a pending target video (shared link, grid tap, freshly published) against the new queue.
  useEffect(() => {
    if (!pendingVideoId || onboardingOpen) return;
    const index = queue.findIndex((video) => video.id === pendingVideoId);
    if (index >= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- aligning pager with an explicit navigation target
      setCurrentIndex(index);
      setPendingVideoId(null);
    }
  }, [queue, pendingVideoId, onboardingOpen]);

  useEffect(() => {
    if (currentIndex > queue.length - 1) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clamp after the queue changes
      setCurrentIndex(Math.max(0, queue.length - 1));
    }
  }, [queue.length, currentIndex]);

  const currentVideo = queue[Math.min(currentIndex, Math.max(0, queue.length - 1))];

  const getUser = useCallback((id: string) => USERS.find((user) => user.id === id), []);
  const getUserByUsername = useCallback((username: string) => USERS.find((user) => user.username === username), []);
  const getVideo = useCallback((id: string) => videos.find((video) => video.id === id), [videos]);
  const getSound = useCallback((id?: string | null) => (id ? SOUNDS.find((sound) => sound.id === id) : undefined), []);
  const getComments = useCallback((videoId: string) => comments.filter((comment) => comment.videoId === videoId), [comments]);

  const isLiked = useCallback((id: string) => likedIds.includes(id), [likedIds]);
  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);
  const isFollowing = useCallback((userId: string) => following.includes(userId), [following]);
  const isCommentLiked = useCallback((id: string) => commentLikes.includes(id), [commentLikes]);
  const likeCount = useCallback((video: Video) => video.likes + (likedIds.includes(video.id) ? 1 : 0), [likedIds]);
  const saveCount = useCallback((video: Video) => (video.likes > 0 ? Math.max(1, Math.round(video.likes * 0.06)) : 0) + (savedIds.includes(video.id) ? 1 : 0), [savedIds]);
  const commentLikeCount = useCallback((comment: Comment) => comment.likes + (commentLikes.includes(comment.id) ? 1 : 0), [commentLikes]);
  const followerCount = useCallback((user: User) => {
    if (user.id === CURRENT_USER_ID) return user.followers;
    const delta = (following.includes(user.id) ? 1 : 0) - (INITIAL_FOLLOWING.includes(user.id) ? 1 : 0);
    return Math.max(0, user.followers + delta);
  }, [following]);
  const followingCount = useCallback((user: User) => (user.id === CURRENT_USER_ID ? user.following + (following.length - INITIAL_FOLLOWING.length) : user.following), [following]);

  const explainCurrent = useCallback(() => {
    if (!currentVideo) return { headline: "Belum ada video di arus ini.", factors: [] };
    return explainVideo(currentVideo, { tab: feedTab, mode, interests, following });
  }, [currentVideo, feedTab, mode, interests, following]);

  const handleIndexChange = useCallback((nextIndex: number) => {
    setTakingBreak(false);
    setCurrentIndex(nextIndex);
  }, []);

  const goNext = useCallback(() => {
    if (!queue.length) return;
    const next = (currentIndex + 1) % queue.length;
    handleIndexChange(next);
    if (feedTab === "foryou") {
      if (mode === "kejutkan" && next === 0) setSurpriseSeed((seed) => seed + 1);
      const nextCount = watchedCount + 1;
      setWatchedCount(nextCount);
      if (healthyPause && nextCount > 0 && nextCount % 6 === 0) setBreakOpen(true);
    }
  }, [queue.length, currentIndex, feedTab, mode, watchedCount, healthyPause, handleIndexChange]);

  const goPrev = useCallback(() => {
    if (!queue.length) return;
    handleIndexChange((currentIndex - 1 + queue.length) % queue.length);
  }, [queue.length, currentIndex, handleIndexChange]);

  const jumpToIndex = useCallback((index: number) => {
    if (index < 0 || index >= queue.length) return;
    handleIndexChange(index);
  }, [queue.length, handleIndexChange]);

  const openVideo = useCallback((videoId: string, options?: { tab?: FeedTab; scroll?: boolean }) => {
    const video = videos.find((entry) => entry.id === videoId);
    if (!video) return;
    setFeedTabState((currentTab) => {
      const wanted = options?.tab ?? currentTab;
      if (wanted === "challenge" && !video.challenge) return "foryou";
      if (wanted === "following" && !following.includes(video.userId)) return "foryou";
      return wanted;
    });
    setPendingVideoId(videoId);
    setTakingBreak(false);
    if (options?.scroll !== false) setTimeout(() => scrollToSection("tonton"), 40);
  }, [videos, following]);

  const setMode = useCallback((next: ArusMode) => {
    setModeState(next);
    setCurrentIndex(0);
    setTakingBreak(false);
  }, []);

  const setFeedTab = useCallback((next: FeedTab) => {
    setFeedTabState(next);
    setCurrentIndex(0);
    setTakingBreak(false);
  }, []);

  const acknowledgeBreak = useCallback(() => setBreakOpen(false), []);
  const takeBreak = useCallback(() => {
    setBreakOpen(false);
    setTakingBreak(true);
  }, []);
  const continueAfterBreak = useCallback(() => {
    setTakingBreak(false);
    setWatchedCount(0);
  }, []);

  const openOnboarding = useCallback(() => setOnboardingOpen(true), []);
  const completeOnboarding = useCallback((selected: string[], nextMode: ArusMode, goToTheater = false) => {
    setInterestsState(selected);
    setModeState(nextMode);
    setOnboarded(true);
    setOnboardingOpen(false);
    setFeedTabState("foryou");
    setCurrentIndex(0);
    setWatchedCount(0);
    setTakingBreak(false);
    if (goToTheater) setTimeout(() => scrollToSection("tonton"), 60);
  }, []);

  const setInterests = useCallback((next: string[]) => {
    setInterestsState(next);
    setCurrentIndex(0);
  }, []);

  const toggleAutoPlay = useCallback(() => {
    setAutoPlay((value) => {
      showToast(value ? "Mode hemat: video tidak diputar otomatis" : "Autoplay aktif kembali");
      return !value;
    });
  }, [showToast]);

  const toggleHealthyPause = useCallback(() => {
    setHealthyPause((value) => {
      showToast(value ? "Jeda Sebentar dimatikan" : "Jeda Sebentar aktif tiap 6 video");
      return !value;
    });
  }, [showToast]);

  const toggleLike = useCallback((videoId: string) => {
    setLikedIds((prev) => (prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [...prev, videoId]));
  }, []);

  const toggleSave = useCallback((video: Video) => {
    setSavedIds((prev) => {
      const exists = prev.includes(video.id);
      showToast(exists ? "Dihapus dari Koleksi" : "Disimpan ke Koleksi");
      return exists ? prev.filter((id) => id !== video.id) : [...prev, video.id];
    });
  }, [showToast]);

  const toggleFollow = useCallback((userId: string, silent = false) => {
    if (userId === CURRENT_USER_ID) return;
    const creator = USERS.find((user) => user.id === userId);
    setFollowing((prev) => {
      const exists = prev.includes(userId);
      if (!silent) showToast(exists ? `Berhenti mengikuti @${creator?.username ?? userId}` : `Mengikuti @${creator?.username ?? userId}`);
      return exists ? prev.filter((id) => id !== userId) : [...prev, userId];
    });
  }, [showToast]);

  const addComment = useCallback((videoId: string, text: string) => {
    const body = text.trim();
    if (!body) return;
    counterRef.current += 1;
    const comment: Comment = { id: `c-user-${Date.now()}-${counterRef.current}`, videoId, userId: CURRENT_USER_ID, text: body, time: "baru saja", likes: 0 };
    setComments((prev) => [...prev, comment]);
  }, []);

  const toggleCommentLike = useCallback((commentId: string) => {
    setCommentLikes((prev) => (prev.includes(commentId) ? prev.filter((id) => id !== commentId) : [...prev, commentId]));
  }, []);

  const closeShare = useCallback(() => setShareVideoId(null), []);
  const openShare = useCallback((videoId: string) => setShareVideoId(videoId), []);
  const closeCreate = useCallback(() => setCreateOpen(false), []);
  const openCreate = useCallback((challenge = false) => {
    setCreateChallenge(challenge);
    setCreateOpen(true);
  }, []);
  const closeCreator = useCallback(() => setCreatorId(null), []);
  const openCreator = useCallback((userId: string) => setCreatorId(userId), []);

  const createVideo = useCallback((input: CreateInput): Video => {
    const source = input.demoId ? videos.find((video) => video.id === input.demoId) : undefined;
    const id = `v-user-${Date.now().toString(36)}`;
    const tagsExtra = [...input.extraTags, ...(input.challenge ? ["#senjabercerita"] : [])];
    const video: Video = {
      id,
      userId: CURRENT_USER_ID,
      src: input.fileUrl ?? source?.src ?? "",
      poster: source?.poster ?? null,
      caption: input.caption.trim(),
      hashtags: normalizeTags(input.caption, [...tagsExtra, ...(source?.hashtags ?? [])]),
      soundId: source?.soundId ?? null,
      location: source?.location ?? "Jakarta",
      category: CATEGORIES.includes(input.category) && input.category !== "Semua" ? input.category : source?.category ?? "Lifestyle",
      likes: 0,
      shares: 0,
      time: "baru saja",
      createdAt: new Date().toISOString(),
      isUserPost: true,
      challenge: Boolean(input.challenge),
    };
    setVideos((prev) => [video, ...prev]);
    setFeedTabState(input.challenge ? "challenge" : "foryou");
    setPendingVideoId(id);
    setTakingBreak(false);
    setCreateOpen(false);
    showToast(input.challenge ? `Karya kamu masuk tantangan ${"#SenjaBercerita"} 🎉` : "Video kamu sudah tayang di Arus 🎉");
    setTimeout(() => scrollToSection("tonton"), 60);
    return video;
  }, [videos, showToast]);

  const value = useMemo<ArusValue>(() => ({
    hydrated, users: USERS, videos, comments, sounds: SOUNDS, categories: CATEGORIES, currentUser,
    interests, mode, feedTab, panelTab, queue, currentIndex, currentVideo, autoPlay, healthyPause, watchedCount,
    following, likedIds, savedIds, commentLikes, onboardingOpen, createOpen, createChallenge, shareVideoId, creatorId,
    breakOpen, takingBreak, refCode, referredBy, toast,
    getUser, getUserByUsername, getVideo, getSound, getComments, likeCount, saveCount, commentLikeCount, followerCount,
    followingCount, isLiked, isSaved, isFollowing, isCommentLiked, explainCurrent,
    setMode, setFeedTab, setPanelTab, toggleAutoPlay, toggleHealthyPause, setInterests, goNext, goPrev, jumpToIndex,
    openVideo, acknowledgeBreak, takeBreak, continueAfterBreak, openOnboarding, completeOnboarding, showToast,
    toggleLike, toggleSave, toggleFollow, addComment, toggleCommentLike, openShare, closeShare, openCreate, closeCreate,
    createVideo, openCreator, closeCreator,
  }), [
    hydrated, videos, comments, currentUser, interests, mode, feedTab, panelTab, queue, currentIndex, currentVideo, autoPlay,
    healthyPause, watchedCount, following, likedIds, savedIds, commentLikes, onboardingOpen, createOpen, createChallenge,
    shareVideoId, creatorId, breakOpen, takingBreak, refCode, referredBy, toast, getUser, getUserByUsername, getVideo,
    getSound, getComments, likeCount, saveCount, commentLikeCount, followerCount, followingCount, isLiked, isSaved,
    isFollowing, isCommentLiked, explainCurrent, setMode, setFeedTab, toggleAutoPlay, toggleHealthyPause, setInterests,
    goNext, goPrev, jumpToIndex, openVideo, acknowledgeBreak, takeBreak, continueAfterBreak, openOnboarding,
    completeOnboarding, showToast, toggleLike, toggleSave, toggleFollow, addComment, toggleCommentLike, openShare,
    closeShare, openCreate, closeCreate, createVideo, openCreator, closeCreator,
  ]);

  return <ArusContext.Provider value={value}>{children}</ArusContext.Provider>;
}

export function useArus(): ArusValue {
  const value = useContext(ArusContext);
  if (!value) throw new Error("useArus must be used inside ArusProvider");
  return value;
}

export { hashCode };
