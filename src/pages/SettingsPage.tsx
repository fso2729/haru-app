import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HaruAvatar } from "../components/HaruAvatar";
import { BottomNav } from "../components/BottomNav";
import { loadProfile, saveProfile, clearAll } from "../lib/storage";

export function SettingsPage() {
  const navigate = useNavigate();
  const profile = loadProfile();
  const [nickname, setNickname] = useState(profile?.nickname ?? "");
  const [saved, setSaved] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSaveNickname = () => {
    const trimmed = nickname.trim();
    if (!trimmed) return;
    saveProfile({
      nickname: trimmed,
      createdAt: profile?.createdAt ?? new Date().toISOString(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDeleteAll = () => {
    clearAll();
    navigate("/onboarding");
  };

  return (
    <div className="flex flex-col h-dvh bg-gray-50 max-w-md mx-auto">
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100 shadow-sm safe-top">
        <HaruAvatar size={36} />
        <h1 className="font-bold text-gray-800 text-base">せってい</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* プロフィール */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
          <h2 className="text-sm font-bold text-gray-600">プロフィール</h2>
          <div className="space-y-2">
            <label className="text-xs text-gray-400">ニックネーム</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  setSaved(false);
                }}
                maxLength={20}
                placeholder="なまえをいれてね"
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-100 bg-gray-50"
              />
              <button
                onClick={handleSaveNickname}
                disabled={!nickname.trim()}
                className="px-4 py-2 bg-violet-500 text-white text-sm font-medium rounded-xl hover:bg-violet-600 active:scale-95 disabled:opacity-40 transition-all"
              >
                {saved ? "✓" : "保存"}
              </button>
            </div>
          </div>
        </section>

        {/* アプリについて */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
          <h2 className="text-sm font-bold text-gray-600">アプリについて</h2>
          <div className="space-y-2 text-sm text-gray-500">
            <div className="flex justify-between">
              <span>アプリ名</span>
              <span className="font-medium text-gray-700">ハル</span>
            </div>
            <div className="flex justify-between">
              <span>バージョン</span>
              <span className="font-medium text-gray-700">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span>AI モデル</span>
              <span className="font-medium text-gray-700">
                Claude Sonnet 4.6
              </span>
            </div>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed pt-1 border-t border-gray-100">
            ハルは学校や生活の悩みを抱える子どもたちに寄り添うAIサポーターです。
            深刻な悩みには専門の支援機関をご利用ください。
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate("/privacy")}
              className="text-xs text-violet-500 hover:underline"
            >
              プライバシーポリシー
            </button>
            <button
              onClick={() => navigate("/terms")}
              className="text-xs text-violet-500 hover:underline"
            >
              利用規約
            </button>
          </div>
        </section>

        {/* 相談窓口 */}
        <section className="bg-teal-50 rounded-2xl p-4 border border-teal-100 space-y-3">
          <h2 className="text-sm font-bold text-teal-700">
            💚 いざというときの相談先
          </h2>
          <div className="space-y-2">
            {[
              {
                name: "よりそいホットライン",
                tel: "0120-279-338",
                note: "24時間・無料",
              },
              {
                name: "チャイルドライン",
                tel: "0120-99-7777",
                note: "毎日16〜21時",
              },
            ].map((r) => (
              <div
                key={r.name}
                className="bg-white rounded-xl p-3 border border-teal-100"
              >
                <p className="text-sm font-semibold text-teal-800">{r.name}</p>
                <p className="text-xs text-teal-600">{r.note}</p>
                <a
                  href={`tel:${r.tel.replace(/-/g, "")}`}
                  className="text-sm font-mono font-bold text-teal-700 mt-1 block"
                >
                  {r.tel}
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* 管理者 */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
          <h2 className="text-sm font-bold text-gray-600">その他</h2>
          <button
            onClick={() => navigate("/admin")}
            className="w-full text-left text-sm text-gray-600 py-2 flex items-center justify-between"
          >
            <span>管理者ページ</span>
            <span className="text-gray-300">›</span>
          </button>
        </section>

        {/* データ削除 */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-red-100 space-y-3">
          <h2 className="text-sm font-bold text-red-500">危険ゾーン</h2>
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full py-2.5 text-sm text-red-500 border border-red-200 rounded-xl hover:bg-red-50 active:scale-95 transition-all"
            >
              すべてのデータを削除する
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-red-500">
                会話・きろく・プロフィールがすべて消えます。もとに戻せません。
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  キャンセル
                </button>
                <button
                  onClick={handleDeleteAll}
                  className="flex-1 py-2 text-sm text-white bg-red-500 rounded-xl hover:bg-red-600 active:scale-95 transition-all"
                >
                  削除する
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <BottomNav />
    </div>
  );
}
