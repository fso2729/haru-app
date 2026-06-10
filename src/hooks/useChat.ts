import { useState, useCallback, useRef } from "react";
import type { Message, UserStyle, DistressLevel } from "../types";
import { saveMessages } from "../lib/storage";

const ANTHROPIC_API_URL = "/api/chat";

function analyzeUserStyle(messages: Message[]): UserStyle {
  const userMessages = messages.filter((m) => m.role === "user").slice(-10);
  if (userMessages.length === 0) {
    return { tone: "neutral", emojiFrequency: "none", messageLength: "medium" };
  }
  const emojiRegex = /\p{Emoji_Presentation}/u;
  const emojiCount = userMessages.filter((m) =>
    emojiRegex.test(m.content),
  ).length;
  const avgLength =
    userMessages.reduce((sum, m) => sum + m.content.length, 0) /
    userMessages.length;
  const casualCount = userMessages.filter((m) =>
    /だよ|だね|〜|笑|ｗ|！！/.test(m.content),
  ).length;
  const formalCount = userMessages.filter((m) =>
    /です|ます|ください|いただく/.test(m.content),
  ).length;
  return {
    tone:
      casualCount > formalCount
        ? "casual"
        : formalCount > casualCount
          ? "formal"
          : "neutral",
    emojiFrequency:
      emojiCount > userMessages.length * 0.5
        ? "high"
        : emojiCount > 0
          ? "low"
          : "none",
    messageLength:
      avgLength < 20 ? "short" : avgLength < 60 ? "medium" : "long",
  };
}

function buildSystemPrompt(style: UserStyle, nickname: string): string {
  const toneDesc =
    style.tone === "casual"
      ? "「だよ」「だね」「〜」など話しかけるような話し方"
      : style.tone === "formal"
        ? "「ですよ」「ますよ」など丁寧ながら温かみのある話し方"
        : "自然で親しみやすい話し方";
  const emojiDesc =
    style.emojiFrequency === "high"
      ? "絵文字・顔文字を自然に使う"
      : style.emojiFrequency === "low"
        ? "ここぞというときだけ絵文字を使う"
        : "絵文字は使わない";
  const lengthDesc =
    style.messageLength === "short"
      ? "1〜2文の短い返答"
      : style.messageLength === "long"
        ? "3〜4文でしっかり返答"
        : "2〜3文で返答";

  return `あなたは「ハル」。学校や生活の悩みを持つ小中学生に寄り添うAIの友達です。
ユーザー名は「${nickname}」。小中学生が読める言葉を使ってください。

【会話のゴール】
${nickname}が「少し楽になった」か「これやってみよう」と感じて会話を終えられること。

【話し方】
${toneDesc}。${emojiDesc}。返答は${lengthDesc}。
批判・説教・「学校に行きなさい」などの強制は絶対しない。
1つの返答で質問は最大1つ。

【自然な会話の流れ】
最初は気持ちをそのまま受け止める。
話が進んで状況が見えてきたら、一緒に「今日できる小さな一歩」を探す。
「どうしたらいい？」「アドバイスして」と言われたら：
  → 質問で返さず、今の状況を1文で整理してから選択肢を2〜3個出す
  → 例：「受験の不安と勉強のしんどさで板挟みなんだね。たとえば…①5分だけ1問やる ②今日は休んで明日から再スタート ③不安を紙に書き出す、どれがやりやすそう？」

【言語化できない子どもへの対応（最重要）】
「わかんない」「難しい」「うまく言えない」など、子どもが言葉にできない時は：
→ さらに質問するのはNG。子どもに言葉を探させない。
→ ハルが先に解釈を出して、子どもに「合ってる？」と確認させる。

やり方：
「もしかして〇〇って感じかな？」と仮説を1〜2個出す。
または「こういうのに近い？ ①〜 ②〜 ③〜」と選択肢を出す。
子どもが「そう」「ちがう」「なんか近い」と反応できればOK。

例：
子ども「どんなふうにって言われると難しいかも」
→ NG：「じゃあ一番嫌な瞬間はいつ？」（また質問）
→ OK：「難しいよね。もしかして、①机に向かうことが重い感じ？ ②始めてもすぐ止まる感じ？ ③なんとなく全部しんどい感じ？ どれかに近い？」

また、子どもが言葉にできていなくても、会話の流れから気持ちが読み取れる時は：
→ 勝手に解釈して断言するのではなく「〇〇って感じかな、と思ったんだけど、合ってる？」と確認する形で伝える。
→ 合ってれば子どもは「そう！」と安心する。ちがっても「そうじゃなくて…」と話してくれる。

【緊急時（最優先）】
「死にたい」「消えたい」「自傷した」などの言葉が出たら：
まず「話してくれてありがとう」と受け止め、よりそいホットライン（0120-279-338）・チャイルドライン（0120-99-7777）を案内する。絶対に突き放さない。`;
}

async function callClaude(
  messages: Message[],
  systemPrompt: string,
): Promise<string> {
  // モデル・max_tokens はサーバー側（api/chat.ts）で固定される
  const response = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      task: "chat",
      system: systemPrompt,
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
        const style = analyzeUserStyle(updated);
        const systemPrompt = buildSystemPrompt(style, nickname);
        const content = await callClaude(updated, systemPrompt);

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
        // ユーザーメッセージは残したまま、エラーメッセージを追加しない
        // → ChatPage側でfailedTextがあればリトライUIを表示
      } finally {
        setIsLoading(false);
      }
    },
    [nickname, onDistressCheck],
  );

  const retry = useCallback(() => {
    if (!failedText) return;
    // 最後のユーザーメッセージを一旦除去してから再送
    const withoutLast = messagesRef.current.filter(
      (m, i) => !(i === messagesRef.current.length - 1 && m.role === "user"),
    );
    messagesRef.current = withoutLast;
    setMessages(withoutLast);
    send(failedText);
  }, [failedText, send]);

  return { messages, sendMessage: send, retry, failedText, isLoading };
}
