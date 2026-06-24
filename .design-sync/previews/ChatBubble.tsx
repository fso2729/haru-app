import { ChatBubble } from "haru-app";

const now = "2025-06-23T10:30:00.000Z";

const userMsg = {
  id: "1",
  role: "user" as const,
  content: "最近、学校に行けていなくて…",
  timestamp: now,
};

const assistantMsg = {
  id: "2",
  role: "assistant" as const,
  content: "そっか、それはつらいね。\nどんなときが一番しんどい？",
  timestamp: now,
};

export function UserMessage() {
  return (
    <div style={{ padding: "8px 16px", maxWidth: 320, background: "#f9fafb" }}>
      <ChatBubble message={userMsg} />
    </div>
  );
}

export function AssistantMessage() {
  return (
    <div style={{ padding: "8px 16px", maxWidth: 320, background: "#f9fafb" }}>
      <ChatBubble message={assistantMsg} />
    </div>
  );
}

export function Conversation() {
  return (
    <div
      style={{
        padding: "8px 16px",
        maxWidth: 320,
        background: "#f9fafb",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <ChatBubble message={assistantMsg} isFirst isLast />
      <ChatBubble message={userMsg} isFirst isLast />
      <ChatBubble
        message={{
          id: "3",
          role: "assistant",
          content: "いつでも話しかけてね🌻",
          timestamp: now,
        }}
        isFirst
        isLast
      />
    </div>
  );
}

export function MessageGroup() {
  return (
    <div
      style={{
        padding: "8px 16px",
        maxWidth: 320,
        background: "#f9fafb",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <ChatBubble
        message={{
          id: "a1",
          role: "assistant",
          content: "こんにちは！",
          timestamp: now,
        }}
        isFirst
        isLast={false}
      />
      <ChatBubble
        message={{
          id: "a2",
          role: "assistant",
          content: "今日はどんな気分？",
          timestamp: now,
        }}
        isFirst={false}
        isLast
      />
    </div>
  );
}
