import { useState, type KeyboardEvent, useRef, useEffect } from "react";

type Props = {
  onSend: (text: string) => void;
  disabled?: boolean;
  onRetry?: () => void;
  hasError?: boolean;
};

export function ChatInput({ onSend, disabled, onRetry, hasError }: Props) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [text]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter または Cmd+Enter で送信（Enterのみは改行）
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-white border-t border-gray-100 pb-safe">
      {/* エラー時のリトライバー */}
      {hasError && onRetry && (
        <div className="flex items-center justify-between px-4 py-2 bg-red-50 border-b border-red-100">
          <span className="text-sm text-red-500">送信できなかったよ</span>
          <button
            onClick={onRetry}
            className="text-sm font-medium text-red-600 hover:text-red-700 px-3 py-1 rounded-lg hover:bg-red-100 transition-colors"
          >
            もう一度送る
          </button>
        </div>
      )}

      <div className="flex items-end gap-2 px-3 py-2">
        <textarea
          ref={textareaRef}
          className="flex-1 resize-none rounded-2xl border border-gray-200 px-4 py-3 text-base focus:outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-100 leading-relaxed bg-gray-50"
          style={{ minHeight: 48 }}
          placeholder="なんでも話してね…（↵で改行）"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          maxLength={2000}
          rows={1}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className="w-11 h-11 rounded-full bg-violet-500 text-white flex items-center justify-center hover:bg-violet-600 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
