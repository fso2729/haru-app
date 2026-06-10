import { describe, it, expect, beforeEach } from "vitest";
import {
  loadProfile,
  saveProfile,
  loadMessages,
  saveMessages,
  loadMoodLog,
  appendMoodEntry,
  clearAll,
} from "../lib/storage";
import type { Message, MoodEntry, UserProfile } from "../types";

beforeEach(() => {
  localStorage.clear();
});

// --- Profile ---
describe("profile", () => {
  it("未保存はnullを返す", () => {
    expect(loadProfile()).toBeNull();
  });

  it("保存→読み込みが一致する", () => {
    const profile: UserProfile = {
      nickname: "てすと",
      createdAt: "2026-01-01T00:00:00.000Z",
    };
    saveProfile(profile);
    expect(loadProfile()).toEqual(profile);
  });

  it("上書き保存が反映される", () => {
    saveProfile({ nickname: "旧名", createdAt: "2026-01-01T00:00:00.000Z" });
    saveProfile({ nickname: "新名", createdAt: "2026-01-02T00:00:00.000Z" });
    expect(loadProfile()?.nickname).toBe("新名");
  });
});

// --- Messages ---
describe("messages", () => {
  it("未保存は空配列を返す", () => {
    expect(loadMessages()).toEqual([]);
  });

  const makeMsg = (id: string): Message => ({
    id,
    role: "user",
    content: `メッセージ${id}`,
    timestamp: new Date().toISOString(),
  });

  it("保存→読み込みが一致する", () => {
    const msgs = [makeMsg("1"), makeMsg("2")];
    saveMessages(msgs);
    expect(loadMessages()).toEqual(msgs);
  });

  it("500件を超えると古いものが削除される", () => {
    const msgs = Array.from({ length: 510 }, (_, i) => makeMsg(String(i)));
    saveMessages(msgs);
    const loaded = loadMessages();
    expect(loaded).toHaveLength(500);
    expect(loaded[0].id).toBe("10"); // 先頭10件が切れる
  });
});

// --- MoodLog ---
describe("moodLog", () => {
  it("未保存は空配列を返す", () => {
    expect(loadMoodLog()).toEqual([]);
  });

  const makeEntry = (date: string, score: 1 | 2 | 3 | 4 | 5): MoodEntry => ({
    date,
    score,
    messageId: `msg-${date}`,
  });

  it("追記した分だけ増える", () => {
    appendMoodEntry(makeEntry("2026-01-01", 2));
    appendMoodEntry(makeEntry("2026-01-02", 3));
    expect(loadMoodLog()).toHaveLength(2);
  });

  it("1000件を超えると古いものが削除される", () => {
    for (let i = 0; i < 1001; i++) {
      appendMoodEntry(makeEntry(`2026-01-${String(i).padStart(2, "0")}`, 1));
    }
    expect(loadMoodLog()).toHaveLength(1000);
  });
});

// --- clearAll ---
describe("clearAll", () => {
  it("全データが消える", () => {
    saveProfile({ nickname: "A", createdAt: "" });
    saveMessages([{ id: "1", role: "user", content: "X", timestamp: "" }]);
    appendMoodEntry({ date: "2026-01-01", score: 1, messageId: "m1" });

    clearAll();

    expect(loadProfile()).toBeNull();
    expect(loadMessages()).toEqual([]);
    expect(loadMoodLog()).toEqual([]);
  });
});
