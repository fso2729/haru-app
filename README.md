# ハル（haru-app）

学校や生活の悩みを抱える小中学生に寄り添うAIチャットアプリ。

不登校支援の研究テーマ「権利意識のない子に支援を届ける（プッシュ型支援）」の実装例として開発。「どう感じる？」と質問を重ねるのではなく、言葉にできない子どもの代わりにAI（ハル）が解釈の選択肢を提示する設計が特徴。

**本番URL**: https://haru-app-drab.vercel.app

## 主な機能

| 画面             | 内容                                                           |
| ---------------- | -------------------------------------------------------------- |
| オンボーディング | ニックネーム登録（3ステップ）                                  |
| チャット         | ハルとの会話。文体をユーザーに合わせて自動調整                 |
| きもちのきろく   | 会話から推定した「辛さレベル（1〜5）」の推移グラフ（recharts） |
| せってい         | ニックネーム変更・緊急相談窓口・データ全削除                   |
| 管理者           | 辛さレベル4以上のアラート一覧・会話ログ（端末内データのみ）    |

### 安全設計

- **緊急時対応**: 「死にたい」等のキーワードを検知すると、よりそいホットライン・チャイルドラインなどの相談窓口カードを表示
- **辛さレベル判定の二段構え**: キーワードルール（即時）＋ Claude Haiku によるAI評価（文脈考慮）
- **プライバシー**: 会話・記録はすべて端末の localStorage のみに保存。サーバーには保存しない
- **APIキー保護**: Anthropic APIキーはVercel Functions のサーバー環境変数に隔離。プロキシはタスク別にモデル・max_tokens を固定し、リクエストボディを検証してから転送（任意モデル指定によるAPI悪用を防止）

## 技術スタック

- **フロントエンド**: React 19 + TypeScript + Tailwind CSS v4 + Vite
- **ルーティング**: react-router-dom v7
- **AI**: Anthropic Claude API（会話: Claude Sonnet 4.6 / 辛さ判定: Claude Haiku 4.5）
- **バックエンド**: Vercel Functions（`api/chat.ts` — `@anthropic-ai/sdk` 使用）
- **テスト**: Vitest + React Testing Library（単体・結合）、Playwright（E2E）
- **デプロイ**: Vercel

## アーキテクチャ

```
ブラウザ (React)
  ├─ useChat ──────┐
  │                ├─ POST /api/chat { task, system?, messages }
  ├─ useDistress ──┘        │
  │                         ▼
  │                Vercel Function (api/chat.ts)
  │                  ・task別にモデル/max_tokensを固定
  │                  ・ボディ検証（role/文字数/件数）
  │                  ・ANTHROPIC_API_KEY はサーバー環境変数
  │                         │
  │                         ▼
  │                Anthropic Claude API
  └─ localStorage（会話・きもちログ・プロフィール）
```

APIコントラクト:

```
POST /api/chat
リクエスト:  { task: "chat" | "distress", system?: string, messages: {role, content}[] }
レスポンス:  { text: string }
```

## 開発

```bash
npm install

# UIのみ（API呼び出しは失敗するがUI確認は可能）
npm run dev

# API込みのローカル開発（.env.local の ANTHROPIC_API_KEY を読み込む）
vercel dev
```

### 環境変数

| 変数名              | 場所                                      | 用途                                                                              |
| ------------------- | ----------------------------------------- | --------------------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY` | Vercel環境変数 / `.env.local`（ローカル） | Claude API認証。**`VITE_`プレフィックスは付けない**（クライアントに露出するため） |

### テスト

```bash
npm run test:run      # Vitest（単体・結合）
npm run test:coverage # カバレッジ付き
npm run test:e2e      # Playwright E2E
npm run lint          # ESLint
```

### デプロイ

```bash
vercel        # プレビュー
vercel --prod # 本番
```

## 設計上の意図的な選択

- **モデルの使い分け**: 会話は複雑なプロンプト遵守が必要なため Sonnet、辛さ判定は数字1文字を返す軽いタスクのため低コストな Haiku（詳細: `~/.claude/reflections/2026-05-26_haru-app-technical-decisions.md`）
- **localStorageのみのデータ保存**: 子どものプライバシー保護を最優先し、会話をクラウドに送信しない
- **Enterは改行・Ctrl/Cmd+Enterで送信**: スマホでの誤送信防止
- **プロンプト設計**: フェーズ分け型を廃止し「ゴール宣言＋行動パターン例示」型に一本化。「言語化できない子ども」にはAIが解釈候補を提示する
