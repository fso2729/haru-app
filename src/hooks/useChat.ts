import { useState, useCallback, useRef } from "react";
import type { Message, DistressLevel } from "../types";
import { saveMessages } from "../lib/storage";

const ANTHROPIC_API_URL = "/api/chat";

// システムプロンプト構築・スタイル分析はサーバー側（api/chat.ts）で行う。
// クライアントは nickname と messages のみ送信する。
async function callClaude(
  messages: Message[],
  nickname: string,
): Promise<string> {
  const response = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      task: "chat",
      nickname,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`API error ${response.status}:`, body);
    throw new Error(`${response.status}`);
  }
  const data = (await response.json()) as { text: string };
  return data.text;
}

export function useChat(
  nickname: string,
  initialMessages: Message[],
  onDistressCheck: (
    text: string,
    messages: Message[],
    messageId: string,
  ) => Promise<DistressLevel>,
) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [failedText, setFailedText] = useState<string | null>(null);
  const messagesRef = useRef<Message[]>(initialMessages);

  const send = useCallback(
    async (text: string) => {
      setFailedText(null);

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: text,
        timestamp: new Date().toISOString(),
      };

      const updated = [...messagesRef.current, userMessage];
      messagesRef.current = updated;
      setMessages(updated);
      saveMessages(updated);
      setIsLoading(true);

      onDistressCheck(text, updated, userMessage.id);

      try {
        const content = await callClaude(updated, nickname);

        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content,
          timestamp: new Date().toISOString(),
        };
        const final = [...updated, assistantMessage];
        messagesRef.current = final;
        setMessages(final);
        saveMessages(final);
      } catch (e) {
        console.error("sendMessage error:", e);
        setFailedText(text);
      } finally {
        setIsLoading(false);
      }
    },
    [nickname, onDistressCheck],
  );

  const retry = useCallback(() => {
    if (!failedText) return;
    const withoutLast = messagesRef.current.filter(
      (m, i) => !(i === messagesRef.current.length - 1 && m.role === "user"),
    );
    messagesRef.current = withoutLast;
    setMessages(withoutLast);
    send(failedText);
  }, [failedText, send]);

  return { messages, sendMessage: send, retry, failedText, isLoading };
}
