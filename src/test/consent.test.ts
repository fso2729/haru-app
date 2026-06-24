import { describe, it, expect, beforeEach } from "vitest";
import {
  shouldAskConsent,
  makeExcerpt,
  createShareAlert,
  CONSENT_COOLDOWN_MS,
  EXCERPT_MAX_LENGTH,
} from "../lib/consent";
import {
  loadShareAlerts,
  appendShareAlert,
  updateShareAlert,
  clearAll,
} from "../lib/storage";
import type { ShareAlert } from "../types";

beforeEach(() => {
  localStorage.clear();
});

// ─── shouldAskConsent ────────────────────────────────────────────────────────

describe("shouldAskConsent", () => {
  it("アラートがなければ true を返す", () => {
    expect(shouldAskConsent([])).toBe(true);
  });

  it("クールダウン経過前は false を返す", () => {
    const recent: ShareAlert = {
      id: "a1",
      createdAt: new Date().toISOString(),
      score: 4,
      excerpt: "",
      consent: "declined",
      status: "open",
    };
    expect(shouldAskConsent([recent])).toBe(false);
  });

  it("クールダウン経過後は true を返す", () => {
    const old = new Date(Date.now() - CONSENT_COOLDOWN_MS - 1000);
    const past: ShareAlert = {
      id: "a2",
      createdAt: old.toISOString(),
      score: 4,
      excerpt: "",
      consent: "granted",
      status: "open",
    };
    expect(shouldAskConsent([past])).toBe(true);
  });

  it("直近の記録が基準になる（古い記録は無視）", () => {
    const old = new Date(Date.now() - CONSENT_COOLDOWN_MS - 1000);
    const now = new Date();
    const alerts: ShareAlert[] = [
      {
        id: "old",
        createdAt: old.toISOString(),
        score: 4,
        excerpt: "",
        consent: "granted",
        status: "open",
      },
      {
        id: "new",
        createdAt: now.toISOString(),
        score: 4,
        excerpt: "",
        consent: "declined",
        status: "open",
      },
    ];
    expect(shouldAskConsent(alerts)).toBe(false);
  });
});

// ─── makeExcerpt ─────────────────────────────────────────────────────────────

describe("makeExcerpt", () => {
  it("上限未満はそのまま返す", () => {
    expect(makeExcerpt("短いテキスト")).toBe("短いテキスト");
  });

  it(`${EXCERPT_MAX_LENGTH}文字を超えると「…」で切り詰める`, () => {
    const long = "あ".repeat(EXCERPT_MAX_LENGTH + 10);
    const result = makeExcerpt(long);
    expect(result).toHaveLength(EXCERPT_MAX_LENGTH + 1); // +1 for "…"
    expect(result.endsWith("…")).toBe(true);
  });

  it("先頭・末尾の空白を除去する", () => {
    expect(makeExcerpt("  hello  ")).toBe("hello");
  });

  it("連続する空白を1つに正規化する", () => {
    expect(makeExcerpt("a  b   c")).toBe("a b c");
  });
});

// ─── createShareAlert ────────────────────────────────────────────────────────

describe("createShareAlert", () => {
  it("granted のとき excerpt が設定される", () => {
    const alert = createShareAlert({
      score: 4,
      consent: "granted",
      lastUserText: "つらい",
    });
    expect(alert.excerpt).toBe("つらい");
    expect(alert.consent).toBe("granted");
    expect(alert.status).toBe("open");
    expect(alert.id).toBeTruthy();
  });

  it("declined のとき excerpt は空文字", () => {
    const alert = createShareAlert({
      score: 4,
      consent: "declined",
      lastUserText: "つらい",
    });
    expect(alert.excerpt).toBe("");
    expect(alert.consent).toBe("declined");
  });

  it("score が保存される", () => {
    const alert = createShareAlert({
      score: 5,
      consent: "granted",
      lastUserText: "",
    });
    expect(alert.score).toBe(5);
  });

  it("now オプションで createdAt を上書きできる", () => {
    const fixed = new Date("2026-01-01T12:00:00.000Z");
    const alert = createShareAlert({
      score: 4,
      consent: "granted",
      lastUserText: "",
      now: fixed,
    });
    expect(alert.createdAt).toBe(fixed.toISOString());
  });
});

// ─── storage: ShareAlert ─────────────────────────────────────────────────────

describe("shareAlerts storage", () => {
  const makeAlert = (
    id: string,
    consent: "granted" | "declined" = "granted",
  ): ShareAlert => ({
    id,
    createdAt: new Date().toISOString(),
    score: 4,
    excerpt: consent === "granted" ? "テスト抜粋" : "",
    consent,
    status: "open",
  });

  it("未保存は空配列を返す", () => {
    expect(loadShareAlerts()).toEqual([]);
  });

  it("appendShareAlert で追記できる", () => {
    appendShareAlert(makeAlert("a1"));
    appendShareAlert(makeAlert("a2"));
    expect(loadShareAlerts()).toHaveLength(2);
  });

  it("updateShareAlert でステータスを変更できる", () => {
    appendShareAlert(makeAlert("a1"));
    updateShareAlert("a1", { status: "resolved" });
    expect(loadShareAlerts()[0].status).toBe("resolved");
  });

  it("updateShareAlert でメモを追加できる", () => {
    appendShareAlert(makeAlert("a1"));
    updateShareAlert("a1", { note: "担任が対応済み" });
    expect(loadShareAlerts()[0].note).toBe("担任が対応済み");
  });

  it("clearAll で ShareAlert も消える", () => {
    appendShareAlert(makeAlert("a1"));
    clearAll();
    expect(loadShareAlerts()).toEqual([]);
  });
});
