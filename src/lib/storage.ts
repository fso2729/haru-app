import type { Message, MoodEntry, ShareAlert, UserProfile } from "../types";

const KEYS = {
  PROFILE: "haru:profile",
  MESSAGES: "haru:messages",
  MOOD_LOG: "haru:mood_log",
  SHARE_ALERTS: "haru:share_alerts",
} as const;

// localStorage への書き込みを安全に行う。
// プライベートブラウジングや容量超過（QuotaExceededError）でも
// アプリをクラッシュさせず、書き込みの成否だけを返す。
function safeSet(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (e) {
    console.error(`localStorage への保存に失敗しました (${key}):`, e);
    return false;
  }
}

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
  safeSet(KEYS.PROFILE, JSON.stringify(profile));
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
  safeSet(KEYS.MESSAGES, JSON.stringify(trimmed));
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
  safeSet(KEYS.MOOD_LOG, JSON.stringify(log.slice(-1000)));
}

// --- Share Alerts（同意ベース見守り） ---
export function loadShareAlerts(): ShareAlert[] {
  try {
    const raw = localStorage.getItem(KEYS.SHARE_ALERTS);
    return raw ? (JSON.parse(raw) as ShareAlert[]) : [];
  } catch {
    return [];
  }
}

export function appendShareAlert(alert: ShareAlert): void {
  const alerts = loadShareAlerts();
  alerts.push(alert);
  safeSet(KEYS.SHARE_ALERTS, JSON.stringify(alerts.slice(-200)));
}

export function updateShareAlert(
  id: string,
  patch: Partial<Pick<ShareAlert, "status" | "note">>,
): void {
  const alerts = loadShareAlerts().map((a) =>
    a.id === id ? { ...a, ...patch } : a,
  );
  safeSet(KEYS.SHARE_ALERTS, JSON.stringify(alerts));
}

export function clearAll(): void {
  Object.values(KEYS).forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch (e) {
      console.error(`localStorage の削除に失敗しました (${k}):`, e);
    }
  });
}
