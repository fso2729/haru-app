import { useEffect, useRef, useState, useCallback } from "react";
import { useChat } from "../hooks/useChat";
import { useDistress } from "../hooks/useDistress";
import { ChatBubble } from "../components/ChatBubble";
import { ChatInput } from "../components/ChatInput";
import { HaruAvatar } from "../components/HaruAvatar";
import { SupportCard } from "../components/SupportCard";
import { ConsentCard } from "../components/ConsentCard";
import { BottomNav } from "../components/BottomNav";
import { SUPPORT_RESOURCES } from "../utils/distressRules";
import {
  appendShareAlert,
  loadMessages,
  loadProfile,
  loadShareAlerts,
} from "../lib/storage";
import { createShareAlert, shouldAskConsent } from "../lib/consent";
import type { DistressLevel, Message, ShareConsent } from "../types";

// ─── 定数 ───────────────────────────────────────────
const FIVE_MIN = 5 * 60 * 1000;

// ─── ヘルパー ────────────────────────────────────────
function toDateKey(iso: string) {
  return iso.slice(0, 10);
}

function formatDateLabel(dateKey: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (dateKey === today) return "今日";
  if (dateKey === yesterday) return "昨日";
  return new Date(dateKey).toLocaleDateString("ja-JP", {
    month: "long",
    day: "numeric",
  });
}

type RenderItem =
  | { kind: "date"; label: string; key: string }
  | {
      kind: "message";
      message: Message;
      isFirst: boolean;
      isLast: boolean;
      key: string;
    };

function buildRenderItems(messages: Message[]): RenderItem[] {
  const items: RenderItem[] = [];
  let lastDate = "";

  messages.forEach((msg, i) => {
    const date = toDateKey(msg.timestamp);
    if (date !== lastDate) {
      items.push({
        kind: "date",
        label: formatDateLabel(date),
        key: `d-${date}`,
      });
      lastDate = date;
    }

    const prev = messages[i - 1];
    const next = messages[i + 1];

    const sameGroupAsPrev =
      prev &&
      prev.role === msg.role &&
      toDateKey(prev.timestamp) === date &&
      new Date(msg.timestamp).getTime() - new Date(prev.timestamp).getTime() <
        FIVE_MIN;

    const sameGroupAsNext =
      next &&
      next.role === msg.role &&
      toDateKey(next.timestamp) === date &&
      new Date(next.timestamp).getTime() - new Date(msg.timestamp).getTime() <
        FIVE_MIN;

    items.push({
      kind: "message",
      message: msg,
      isFirst: !sameGroupAsPrev,
      isLast: !sameGroupAsNext,
      key: msg.id,
    });
  });

  return items;
}

// ─── 初期メッセージ ───────────────────────────────────
function makeInitialMessage(nickname: string): Message {
  return {
    id: "initial",
    role: "assistant",
    content: `こんにちは、${nickname}！ハルだよ🌻 なんでも話しかけてね。学校のこと、友達のこと、なんでもいいよ！`,
    timestamp: new Date().toISOString(),
  };
}

// ─── コンポーネント ───────────────────────────────────
export function ChatPage() {
  const profile = loadProfile();
  const nickname = profile?.nickname ?? "きみ";

  const saved = loadMessages();
  const initialMessages =
    saved.length > 0 ? saved : [makeInitialMessage(nickname)];

  const { distressLevel, evaluate } = useDistress();
  const { messages, sendMessage, retry, failedText, isLoading } = useChat(
    nickname,
    initialMessages,
    evaluate,
  );

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showSupport, setShowSupport] = useState(false);
  // 同意質問を表示中の辛さレベル（null = 非表示）
  const [consentScore, setConsentScore] = useState<DistressLevel | null>(null);

  // 辛さレベル4以上を検知したらサポートカードと同意質問を表示
  // （エフェクトではなくレンダー中の条件付きsetStateで前回値と比較するパターン）
  const [prevDistress, setPrevDistress] = useState(distressLevel);
  if (distressLevel !== prevDistress) {
    setPrevDistress(distressLevel);
    if (distressLevel >= 4) {
      setShowSupport(true);
      // クールダウン内に聞いたばかりなら再質問しない
      if (consentScore === null && shouldAskConsent(loadShareAlerts())) {
        setConsentScore(distressLevel);
      }
    }
  }

  const handleConsentChoice = useCallback(
    (consent: ShareConsent) => {
      if (consentScore === null) return;
      const lastUser = [...messages].reverse().find((m) => m.role === "user");
      appendShareAlert(
        createShareAlert({
          score: consentScore,
          consent,
          lastUserText: lastUser?.content ?? "",
        }),
      );
    },
    [consentScore, messages],
  );

  // ─── スクロール追従 ──────────────────────────────────
  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    bottomRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    if (isAtBottom) scrollToBottom("smooth");
  }, [messages, isLoading, isAtBottom, scrollToBottom]);

  // 初回は即時スクロール
  useEffect(() => {
    scrollToBottom("instant");
  }, [scrollToBottom]);

  // ボトム検出（IntersectionObserver）
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => setIsAtBottom(e.isIntersecting),
      { root: scrollAreaRef.current, threshold: 0.1 },
    );
    if (bottomRef.current) obs.observe(bottomRef.current);
    return () => obs.disconnect();
  }, []);

  const renderItems = buildRenderItems(messages);

  return (
    <div className="flex flex-col h-dvh bg-gray-50 max-w-md mx-auto relative">
      {/* ヘッダー */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100 shadow-sm safe-top">
        <HaruAvatar size={40} />
        <div>
          <p className="font-bold text-gray-800 text-base leading-none">ハル</p>
          <p className="text-xs text-gray-400 mt-0.5">いつでも話せる友達</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-gray-400">オンライン</span>
        </div>
      </div>

      {/* メッセージエリア */}
      <div
        ref={scrollAreaRef}
        className="flex-1 overflow-y-auto px-4 py-3 relative"
      >
        {renderItems.map((item) =>
          item.kind === "date" ? (
            /* 日付区切り */
            <div key={item.key} className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 px-2">{item.label}</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
          ) : (
            <ChatBubble
              key={item.key}
              message={item.message}
              isFirst={item.isFirst}
              isLast={item.isLast}
            />
          ),
        )}

        {/* 入力中インジケーター */}
        {isLoading && (
          <div className="flex gap-2 items-end mt-2 animate-msg-in">
            <div className="w-8 flex-shrink-0 mb-1">
              <HaruAvatar size={32} />
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1 items-center h-5">
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}

        {/* サポートカード */}
        {showSupport && (
          <div className="mt-3 space-y-2 bg-teal-50 rounded-2xl p-3 border border-teal-100 animate-msg-in">
            <p className="text-xs text-teal-700 font-medium">
              💚 こんなところにも相談できるよ
            </p>
            {SUPPORT_RESOURCES.map((r) => (
              <SupportCard key={r.id} resource={r} />
            ))}
            <button
              onClick={() => setShowSupport(false)}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              閉じる
            </button>
          </div>
        )}

        {/* 同意ベース見守り：大人への共有を本人に確認 */}
        {consentScore !== null && (
          <ConsentCard
            onChoice={handleConsentChoice}
            onClose={() => setConsentScore(null)}
          />
        )}

        <div ref={bottomRef} className="h-1" />
      </div>

      {/* 下部に戻るボタン */}
      {!isAtBottom && (
        <button
          onClick={() => scrollToBottom()}
          className="absolute bottom-36 right-4 w-10 h-10 rounded-full bg-white shadow-md border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-all z-10"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </button>
      )}

      {/* 入力エリア */}
      <ChatInput
        onSend={sendMessage}
        disabled={isLoading}
        hasError={!!failedText}
        onRetry={retry}
      />
      <BottomNav />
    </div>
  );
}
