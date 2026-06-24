# ハル（haru-app）

学校や生活の悩みを抱える小中学生に寄り添うAIチャットアプリ。

不登校支援の研究テーマ「権利意識のない子に支援を届ける（プッシュ型支援）」の実装例として開発。「どう感じる？」と質問を重ねるのではなく、言葉にできない子どもの代わりにAI（ハル）が解釈の選択肢を提示する設計が特徴。

**本番URL**: https://haru-app-drab.vercel.app

## 主な機能

| 画面             | 内容                                                                |
| ---------------- | ------------------------------------------------------------------- |
| オンボーディング | ニックネーム登録（3ステップ）                                       |
| チャット         | ハルとの会話。文体をユーザーに合わせて自動調整                      |
| きもちのきろく   | 会話から推定した「辛さレベル（1〜5）」の推移グラフ（recharts）      |
| せってい         | ニックネーム変更・緊急相談窓口・プライバシー/利用規約・データ全削除 |
| 支援者（見守り） | 本人が共有に同意したサインと対応状況のみ表示（会話本文は非表示）    |

### 同意ベース見守り（学校・フリースクール導入向け Phase 1）

研究テーマ「権利意識のない子へのプッシュ型支援」の実装。会話プライバシーを守ったまま、**本人の同意を起点に**辛さのサインだけを支援者へ届ける。

- 辛さレベル4以上を検知すると、ハルが会話内で「信頼できる大人に伝えてもいい？」と本人に確認
- 拒否しても会話は通常通り続き、不利益がない（拒否ボタンを先に・同じ見た目で提示し誘導しない）
- 同意したサインだけが支援者画面に表示される。非同意は件数のみ記録し内容は保持しない（**見守りと監視の境界**）
- 詳細: `docs/requirements-school.md`

### 安全設計

- **緊急時対応**: 「死にたい」等のキーワードを検知すると、よりそいホットライン・チャイルドラインなどの相談窓口カードを表示
- **辛さレベル判定の二段構え**: キーワードルール（即時）＋ Claude Haiku によるAI評価（文脈考慮）
- **プライバシー**: 会話・記録はすべて端末の localStorage のみに保存。サーバーには保存しない
- **APIキー保護**: Anthropic APIキーはVercel Functions のサーバー環境変数に隔離
- **プロンプト注入対策**: モデル・max_tokens・**システムプロンプトをすべてサーバー側で構築**。クライアントは nickname と messages のみ送信でき、任意のプロンプトを注入できない
- **レート制限**: Upstash Redis による IP ベースのスライディングウィンドウ制限（30リクエスト/分/IP、環境変数未設定時はスキップ）
- **クラッシュ耐性**: ErrorBoundary で画面エラーをキャッチし、子どもが安心できる復帰画面＋相談窓口を表示。localStorage 書き込みは容量超過でもアプリを落とさない

## 技術スタック

- **フロントエンド**: React 19 + TypeScript + Tailwind CSS v4 + Vite
- **ルーティング**: react-router-dom v7（補助ページは React.lazy で遅延読み込み）
- **AI**: Anthropic Claude API（会話: Claude Sonnet 4.6 / 辛さ判定: Claude Haiku 4.5）
- **バックエンド**: Vercel Functions（`api/chat.ts` — `@anthropic-ai/sdk` 使用）
- **レート制限**: Upstash Redis（`@upstash/ratelimit`）
- **PWA**: manifest + maskable アイコン（ホーム画面へのインストール対応）
- **テスト**: Vitest + React Testing Library（単体・結合 86本）、Playwright（E2E）
- **デプロイ**: Vercel

## アーキテクチャ

```
ブラウザ (React)
  ├─ useChat ──────┐
  │                ├─ POST /api/chat { task, nickname?, messages }
  ├─ useDistress ──┘        │
  │                         ▼
  │                Vercel Function (api/chat.ts)
  │                  ・IPレート制限（Upstash Redis）
  │                  ・task別にモデル/max_tokensを固定
  │                  ・ボディ検証（role/文字数/件数）
  │                  ・システムプロンプトをサーバー側で構築
  │                  ・ANTHROPIC_API_KEY はサーバー環境変数
  │                         │
  │                         ▼
  │                Anthropic Claude API
  └─ localStorage（会話・きもちログ・プロフィール・見守りサイン）
```

APIコントラクト:

```
POST /api/chat
リクエスト:  { task: "chat" | "distress", nickname?: string, messages: {role, content}[] }
レスポンス:  { text: string }
```

※ システムプロンプトはサーバー側で構築するため、クライアントからは送信できない（プロンプト注入対策）。

## 開発

```bash
npm install

# UIのみ（API呼び出しは失敗するがUI確認は可能）
npm run dev

# API込みのローカル開発（.env.local の ANTHROPIC_API_KEY を読み込む）
vercel dev
```

### 環境変数

| 変数名                     | 場所                                      | 用途                                                                              |
| -------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY`        | Vercel環境変数 / `.env.local`（ローカル） | Claude API認証。**`VITE_`プレフィックスは付けない**（クライアントに露出するため） |
| `UPSTASH_REDIS_REST_URL`   | Vercel環境変数（任意）                    | レート制限用 Redis の URL。未設定ならレート制限はスキップ                         |
| `UPSTASH_REDIS_REST_TOKEN` | Vercel環境変数（任意）                    | レート制限用 Redis のトークン                                                     |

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
