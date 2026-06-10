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
