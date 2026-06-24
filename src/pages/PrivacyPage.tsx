import { useNavigate } from "react-router-dom";

export function PrivacyPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-dvh bg-gray-50 max-w-md mx-auto">
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100 shadow-sm safe-top sticky top-0 z-10">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-500 hover:text-gray-700 text-sm font-medium px-2 py-1 -ml-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          ← 戻る
        </button>
        <h1 className="font-bold text-gray-800 text-base">
          プライバシーポリシー
        </h1>
      </div>

      <div className="flex-1 px-4 py-6 space-y-6">
        <p className="text-xs text-gray-400">最終更新：2026年6月24日</p>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">1. 基本方針</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            ハル（以下「本アプリ」）は、子どもたちのプライバシーを最優先に設計しています。
            取得した情報は、AI との会話機能の提供のみに使用します。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">2. 取得する情報</h2>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex gap-2">
              <span className="text-violet-400 mt-0.5">•</span>
              <span>
                <strong>ニックネーム</strong>
                ：オンボーディング時に入力するお名前（任意）
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-violet-400 mt-0.5">•</span>
              <span>
                <strong>会話ログ</strong>：ハルとの対話内容
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-violet-400 mt-0.5">•</span>
              <span>
                <strong>きもちのきろく</strong>
                ：会話から推定した辛さレベル（1〜5）の履歴
              </span>
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">3. 情報の保存場所</h2>
          <div className="bg-violet-50 rounded-xl p-3 border border-violet-100">
            <p className="text-sm text-violet-800 leading-relaxed">
              <strong>
                すべてのデータはお使いの端末のブラウザ内（localStorage）にのみ保存されます。
              </strong>
              本アプリのサーバーやデータベースには一切保存されません。
            </p>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">
            4. 外部サービスへの送信
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            AI 応答を生成するため、会話メッセージは Anthropic 社の Claude API
            に送信されます。
            送信されるのは会話内容のみであり、ニックネームや個人を特定できる情報は含まれません。
          </p>
          <p className="text-sm text-gray-500">
            Anthropic 社のプライバシーポリシー：
            <a
              href="https://www.anthropic.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-600 underline ml-1"
            >
              anthropic.com/privacy
            </a>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">5. 第三者への提供</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            上記 Anthropic
            社への送信を除き、取得した情報を第三者に提供・販売・共有することはありません。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">
            6. Cookie・アクセス解析
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            本アプリは Cookie やアクセス解析ツールを使用していません。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">7. 対象年齢</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            本アプリは小中学生を主な対象としています。
            13歳未満のお子さんが利用される場合は、保護者の方の同意と監督のもとでご利用ください。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">8. データの削除</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            「せってい」ページの「すべてのデータを削除する」から、端末内のすべてのデータをいつでも削除できます。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">9. お問い合わせ</h2>
          <p className="text-sm text-gray-600">
            プライバシーに関するご質問は{" "}
            <a
              href="mailto:mgr.syg729@gmail.com"
              className="text-violet-600 underline"
            >
              mgr.syg729@gmail.com
            </a>{" "}
            までご連絡ください。
          </p>
        </section>

        <div className="h-8" />
      </div>
    </div>
  );
}
