import type { DistressLevel, ShareAlert, ShareConsent } from "../types";

// 同意質問のクールダウン。同じ高レベル状態で連発しないための間隔
export const CONSENT_COOLDOWN_MS = 30 * 60 * 1000;

// 支援者に見せる抜粋の最大文字数
export const EXCERPT_MAX_LENGTH = 60;

// 直近の同意質問からクールダウンが経過していれば true
// （同意・拒否どちらの記録もクールダウンの起点になる）
export function shouldAskConsent(
  alerts: ShareAlert[],
  now: Date = new Date(),
): boolean {
  const last = alerts[alerts.length - 1];
  if (!last) return true;
  return (
    now.getTime() - new Date(last.createdAt).getTime() >= CONSENT_COOLDOWN_MS
  );
}

export function makeExcerpt(text: string): string {
  const normalized = text.trim().replace(/\s+/g, " ");
  if (normalized.length <= EXCERPT_MAX_LENGTH) return normalized;
  return `${normalized.slice(0, EXCERPT_MAX_LENGTH)}…`;
}

export function createShareAlert(params: {
  score: DistressLevel;
  consent: ShareConsent;
  lastUserText: string;
  now?: Date;
}): ShareAlert {
  const { score, consent, lastUserText, now = new Date() } = params;
  return {
    id: crypto.randomUUID(),
    createdAt: now.toISOString(),
    score,
    // 同意がない限り会話内容は一切保持しない（見守りと監視の境界）
    excerpt: consent === "granted" ? makeExcerpt(lastUserText) : "",
    consent,
    status: "open",
  };
}
