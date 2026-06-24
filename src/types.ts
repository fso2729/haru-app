export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string; // ISO string
  distressScore?: DistressLevel;
};

export type UserStyle = {
  tone: "casual" | "neutral" | "formal";
  emojiFrequency: "high" | "low" | "none";
  messageLength: "short" | "medium" | "long";
};

export type DistressLevel = 1 | 2 | 3 | 4 | 5;

export type SupportResource = {
  id: string;
  name: string;
  description: string;
  contact?: string;
  url?: string;
  type: "phone" | "web" | "npo";
};

export type UserProfile = {
  nickname: string;
  createdAt: string; // ISO string
};

export type MoodEntry = {
  date: string; // YYYY-MM-DD
  score: DistressLevel;
  messageId: string;
};

// --- 同意ベース見守り（学校・フリースクール導入向け Phase 1） ---

export type ShareConsent = "granted" | "declined";

export type AlertStatus = "open" | "in_progress" | "resolved";

export type ShareAlert = {
  id: string;
  createdAt: string; // ISO string
  score: DistressLevel;
  // 本人が共有に同意したときだけ抜粋を保持する。declined の場合は常に空文字
  excerpt: string;
  consent: ShareConsent;
  status: AlertStatus;
  note?: string; // 支援者の対応メモ
};
