import type { Message, MoodEntry, UserProfile } from "../types";

const KEYS = {
  PROFILE: "haru:profile",
  MESSAGES: "haru:messages",
  MOOD_LOG: "haru:mood_log",
} as const;

// --- Profile ---
export function loadProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(KEYS.PROFILE);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

// --- Messages ---
export function loadMessages(): Message[] {
  try {
    const raw = localStorage.getItem(KEYS.MESSAGES);
    return raw ? (JSON.parse(raw) as Message[]) : [];
  } catch {
    return [];
  }
}

export function saveMessages(messages: Message[]): void {
  // 最新500件のみ保持
  const trimmed = messages.slice(-500);
  localStorage.setItem(KEYS.MESSAGES, JSON.stringify(trimmed));
}

// --- Mood Log ---
export function loadMoodLog(): MoodEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.MOOD_LOG);
    return raw ? (JSON.parse(raw) as MoodEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendMoodEntry(entry: MoodEntry): void {
  const log = loadMoodLog();
  log.push(entry);
  localStorage.setItem(KEYS.MOOD_LOG, JSON.stringify(log.slice(-1000)));
}

export function clearAll(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}
