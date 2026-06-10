import Anthropic from "@anthropic-ai/sdk";
import type { VercelRequest, VercelResponse } from "@vercel/node";

// Anthropic API への安全なプロキシ
// - APIキーはサーバーサイドの環境変数からのみ読む（ブラウザに露出しない）
// - モデル・max_tokens はタスクごとにサーバー側で固定（クライアントから任意指定させない）
// - リクエストボディを検証してから転送する

// 技術選定メモ：モデルは用途別に固定。会話は複雑なプロンプト遵守が必要なため
// Sonnet、辛さ判定は数字1文字を返すだけの軽いタスクなので低コストな Haiku を使う
const TASKS = {
  chat: { model: "claude-sonnet-4-6", maxTokens: 500 },
  distress: { model: "claude-haiku-4-5", maxTokens: 10 },
} as const;

type Task = keyof typeof TASKS;

const MAX_MESSAGES = 60;
const MAX_CONTENT_LENGTH = 12000;
const MAX_SYSTEM_LENGTH = 8000;

// 辛さ判定のシステムプロンプトはサーバー側で固定（クライアントから差し替え不可）
const DISTRESS_SYSTEM =
  "子どもの会話から辛さのレベルを1〜5で評価してください。1=普通、2=少し気になる、3=注意が必要、4=かなり辛そう、5=危機的。数字のみ返答してください。";

type IncomingMessage = { role: "user" | "assistant"; content: string };

type ValidatedBody = {
  task: Task;
  system?: string;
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

  let system: string | undefined;
  if (b.system !== undefined) {
    if (typeof b.system !== "string" || b.system.length > MAX_SYSTEM_LENGTH) {
      return null;
    }
    system = b.system;
  }

  return { task: b.task, system, messages };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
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
  // 辛さ判定はサーバー固定のプロンプトを使う（クライアントのsystemは無視）
  const system =
    validated.task === "distress" ? DISTRESS_SYSTEM : validated.system;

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
