import { useNavigate } from "react-router-dom";

export function TermsPage() {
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
        <h1 className="font-bold text-gray-800 text-base">利用規約</h1>
      </div>

      <div className="flex-1 px-4 py-6 space-y-6">
        <p className="text-xs text-gray-400">最終更新：2026年6月24日</p>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">
            1. サービスについて
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            ハル（以下「本アプリ」）は、学校や生活の悩みを抱える子どもたちに寄り添うことを目的とした
            AI
            チャットアプリです。不登校支援の研究活動の一環として開発・提供しています。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">2. 利用対象</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            本アプリは小中学生を主な対象としています。
            ご利用にあたっては、保護者の方の同意と監督をお願いします。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">3. 提供する機能</h2>
          <ul className="space-y-1 text-sm text-gray-600">
            <li className="flex gap-2">
              <span className="text-violet-400">•</span>AI
              との会話によるこころのサポート
            </li>
            <li className="flex gap-2">
              <span className="text-violet-400">•</span>
              きもちの変化の記録・グラフ表示
            </li>
            <li className="flex gap-2">
              <span className="text-violet-400">•</span>緊急時の相談窓口案内
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">4. 提供しないもの</h2>
          <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
            <p className="text-sm text-amber-800 leading-relaxed">
              本アプリは医療・心理・法的アドバイスを提供するものではありません。
              深刻な悩みや緊急の状況では、必ず専門の支援機関にご相談ください。
            </p>
          </div>
          <div className="bg-white rounded-xl p-3 border border-gray-100 space-y-1 text-sm text-gray-600">
            <p className="font-medium text-teal-700">緊急相談窓口</p>
            <p>よりそいホットライン：0120-279-338（24時間・無料）</p>
            <p>チャイルドライン：0120-99-7777（毎日16〜21時）</p>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">5. 禁止事項</h2>
          <ul className="space-y-1 text-sm text-gray-600">
            <li className="flex gap-2">
              <span className="text-red-400">•</span>
              他者への誹謗中傷・差別的な内容の入力
            </li>
            <li className="flex gap-2">
              <span className="text-red-400">•</span>
              サービスへの不正アクセス・負荷をかける行為
            </li>
            <li className="flex gap-2">
              <span className="text-red-400">•</span>商業目的での利用
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">6. 免責事項</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            AI が生成する回答の正確性・完全性を保証するものではありません。
            本アプリの利用によって生じた損害について、開発者は責任を負いません。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">
            7. サービスの変更・終了
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            本アプリの内容は予告なく変更・一時停止・終了する場合があります。
            あらかじめご了承ください。
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-gray-700">8. お問い合わせ</h2>
          <p className="text-sm text-gray-600">
            ご質問・ご意見は{" "}
            <a
              href="mailto:mgr.syg729@gmail.com"
              className="text-violet-600 underline"
            >
              mgr.syg729@gmail.com
            </a>{" "}
            までお送りください。
          </p>
        </section>

        <div className="h-8" />
      </div>
    </div>
  );
}
