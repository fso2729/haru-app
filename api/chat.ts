import Anthropic from "@anthropic-ai/sdk";
import type { VercelRequest, VercelResponse } from "@vercel/node";

// Anthropic API への安全なプロキシ
// - APIキーはサーバー環境変数からのみ読む
// - モデル・max_tokens・システムプロンプトはすべてサーバー側で決定する
//   （クライアントから任意のプロンプトを注入できない）
// - リクエストボディを検証してから転送する

const TASKS = {
  chat: { model: "claude-sonnet-4-6", maxTokens: 500 },
  distress: { model: "claude-haiku-4-5-20251001", maxTokens: 10 },
} as const;

type Task = keyof typeof TASKS;

const MAX_MESSAGES = 60;
const MAX_CONTENT_LENGTH = 12000;
const MAX_NICKNAME_LENGTH = 30;

const DISTRESS_SYSTEM =
  "子どもの会話から辛さのレベルを1〜5で評価してください。1=普通、2=少し気になる、3=注意が必要、4=かなり辛そう、5=危機的。数字のみ返答してください。";

// ─── ユーザースタイル分析（サーバー側で行う） ────────────────────────────

type UserStyle = {
  tone: "casual" | "neutral" | "formal";
  emojiFrequency: "high" | "low" | "none";
  messageLength: "short" | "medium" | "long";
};

type IncomingMessage = { role: "user" | "assistant"; content: string };

function analyzeUserStyle(messages: IncomingMessage[]): UserStyle {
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

function buildChatSystem(style: UserStyle, nickname: string): string {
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

// ─── バリデーション ───────────────────────────────────────────────────────

type ValidatedBody = {
  task: Task;
  nickname?: string;
  messages: IncomingMessage[];
};

function validateBody(body: unknown): ValidatedBody | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;

  if (b.task !== "chat" && b.task !== "distress") return null;

  if (!Array.isArray(b.messages)) return null;
  if (b.messages.length === 0 || b.messages.length > MAX_MESSAGES) return null;

  const messages: IncomingMessage[] = [];
  for (const m of b.messages) {
    if (typeof m !== "object" || m === null) return null;
    const msg = m as Record<string, unknown>;
    if (msg.role !== "user" && msg.role !== "assistant") return null;
    if (typeof msg.content !== "string") return null;
    if (msg.content.length === 0 || msg.content.length > MAX_CONTENT_LENGTH) {
      return null;
    }
    messages.push({ role: msg.role, content: msg.content });
  }

  let nickname: string | undefined;
  if (b.nickname !== undefined) {
    if (
      typeof b.nickname !== "string" ||
      b.nickname.length > MAX_NICKNAME_LENGTH
    ) {
      return null;
    }
    nickname = b.nickname;
  }

  return { task: b.task, nickname, messages };
}

// ─── IP レート制限（Upstash Redis が設定されている場合のみ有効） ─────────

// モジュールスコープにキャッシュ（Vercel Functions のウォームインスタンス間で再利用）
let _ratelimiter: {
  limit: (key: string) => Promise<{ success: boolean }>;
} | null = null;
let _ratelimiterReady = false;

async function checkRateLimit(ip: string): Promise<boolean> {
  // Upstash を手動登録した場合は UPSTASH_*、Vercel Marketplace 統合の場合は
  // KV_* 系の変数名で注入されるため、両方に対応する
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return true; // 環境変数未設定 → スキップ（開発環境等）

  if (!_ratelimiterReady) {
    _ratelimiterReady = true;
    try {
      const [{ Ratelimit }, { Redis }] = await Promise.all([
        import("@upstash/ratelimit"),
        import("@upstash/redis"),
      ]);
      _ratelimiter = new Ratelimit({
        redis: new Redis({ url, token }),
        limiter: Ratelimit.slidingWindow(30, "1 m"), // 30リクエスト/分/IP
        analytics: false,
      });
    } catch (e) {
      console.warn("Rate limiter init failed, skipping:", e);
    }
  }

  if (!_ratelimiter) return true;
  const { success } = await _ratelimiter.limit(ip);
  return success;
}

// ─── ハンドラー ──────────────────────────────────────────────────────────

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ip =
    ((req.headers["x-forwarded-for"] as string | undefined) ?? "")
      .split(",")[0]
      .trim() ||
    req.socket?.remoteAddress ||
    "unknown";

  const allowed = await checkRateLimit(ip);
  if (!allowed) {
    return res.status(429).json({
      error: "リクエストが多すぎます。少し待ってから試してください。",
    });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY is not set");
    return res.status(500).json({ error: "Server configuration error" });
  }

  const validated = validateBody(req.body);
  if (!validated) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  const { model, maxTokens } = TASKS[validated.task];

  // システムプロンプトはすべてサーバー側で構築（クライアントからの注入不可）
  const system =
    validated.task === "distress"
      ? DISTRESS_SYSTEM
      : buildChatSystem(
          analyzeUserStyle(validated.messages),
          validated.nickname ?? "きみ",
        );

  const client = new Anthropic({ apiKey });

  try {
    const response = await client.messages.create({
      model,
      max_tokens: maxTokens,
      system,
      messages: validated.messages,
    });

    const text = response.content.find((block) => block.type === "text")?.text;
    if (text === undefined) {
      console.error("No text block in response:", response.stop_reason);
      return res.status(502).json({ error: "Empty response from model" });
    }
    return res.status(200).json({ text });
  } catch (e: unknown) {
    if (e instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "Rate limited" });
    }
    if (e instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${e.status}:`, e.message);
      return res.status(502).json({ error: "Upstream API error" });
    }
    console.error("Unexpected error:", e);
    return res.status(500).json({ error: "Internal server error" });
  }
}
