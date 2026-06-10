import { useState } from "react";
import type { Message } from "../types";
import { HaruAvatar } from "./HaruAvatar";

type Props = {
  message: Message;
  isFirst?: boolean; // グループ先頭（アバター・名前表示）
  isLast?: boolean; // グループ末尾（タイムスタンプ表示）
};

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ChatBubble({ message, isFirst = true, isLast = true }: Props) {
  const isUser = message.role === "user";
  const [showTime, setShowTime] = useState(false);

  // バブルの角丸：グループ内の位置で変える（LINEと同じ挙動）
  const bubbleRadius = isUser
    ? `rounded-2xl rounded-br-${isLast ? "sm" : "2xl"}`
    : `rounded-2xl rounded-bl-${isFirst ? "sm" : "2xl"}`;

  return (
    <div
      className={`flex gap-2 items-end animate-msg-in ${isUser ? "flex-row-reverse" : "flex-row"} ${!isFirst ? "mt-0.5" : "mt-2"}`}
    >
      {/* アバター：グループ先頭のみ表示 */}
      {!isUser && (
        <div className="w-8 flex-shrink-0 mb-1">
          {isFirst && <HaruAvatar size={32} />}
        </div>
      )}

      <div
        className={`flex flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
      >
        <div
          className={`max-w-[72vw] px-4 py-2.5 text-base leading-relaxed whitespace-pre-wrap cursor-pointer active:opacity-80 transition-opacity ${bubbleRadius}
            ${
              isUser
                ? "bg-violet-500 text-white"
                : "bg-white text-gray-800 border border-gray-100 shadow-sm"
            }`}
          onClick={() => setShowTime((v) => !v)}
        >
          {message.content}
        </div>

        {/* タイムスタンプ：末尾 or タップで表示 */}
        {(isLast || showTime) && (
          <span className="text-[11px] text-gray-400 px-1">
            {formatTime(message.timestamp)}
          </span>
        )}
      </div>
    </div>
  );
}
