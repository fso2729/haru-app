import { useState, useCallback } from "react";
import type { DistressLevel, Message } from "../types";
import { getKeywordScore } from "../utils/distressRules";
import { appendMoodEntry } from "../lib/storage";

const ANTHROPIC_API_URL = "/api/chat";

async function evaluateWithAI(messages: Message[]): Promise<DistressLevel> {
  const context = messages
    .slice(-5)
    .map((m) => `${m.role === "user" ? "ユーザー" : "ハル"}: ${m.content}`)
    .join("\n");

  // モデル・システムプロンプトはサーバー側（api/chat.ts）で固定される
  const response = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      task: "distress",
      messages: [
        {
          role: "user",
          content: `以下の会話の辛さレベルを1〜5で評価:\n${context}`,
        },
      ],
    }),
  });

  if (!response.ok) return 1;
  const data = (await response.json()) as { text: string };
  const score = parseInt(data.text.trim(), 10);
  if (isNaN(score) || score < 1 || score > 5) return 1;
  return score as DistressLevel;
}

export function useDistress() {
  const [distressLevel, setDistressLevel] = useState<DistressLevel>(1);

  const evaluate = useCallback(
    async (
      text: string,
      messages: Message[],
      messageId: string,
    ): Promise<DistressLevel> => {
      const keywordScore = getKeywordScore(text);

      const finalize = (score: DistressLevel) => {
        setDistressLevel(score);
        // 2以上のみ記録
        if (score >= 2) {
          appendMoodEntry({
            date: new Date().toISOString().slice(0, 10),
            score,
            messageId,
          });
        }
        return score;
      };

      if (keywordScore >= 5) return finalize(5);

      if (keywordScore >= 2) {
        try {
          const aiScore = await evaluateWithAI(messages);
          return finalize(Math.max(keywordScore, aiScore) as DistressLevel);
        } catch {
          return finalize(keywordScore);
        }
      }

      setDistressLevel(1);
      return 1;
    },
    [],
  );

  const reset = useCallback(() => setDistressLevel(1), []);

  return { distressLevel, evaluate, reset };
}
