import {
  loadMessages,
  loadMoodLog,
  loadProfile,
  clearAll,
} from "../lib/storage";

const LEVEL_LABELS: Record<number, string> = {
  1: "ふつう",
  2: "すこし気になる",
  3: "注意",
  4: "かなり辛そう",
  5: "危機的",
};

const LEVEL_COLORS: Record<number, string> = {
  1: "#34D399",
  2: "#FCD34D",
  3: "#FB923C",
  4: "#F87171",
  5: "#EF4444",
};

export function AdminPage() {
  const profile = loadProfile();
  const messages = loadMessages();
  const moodLog = loadMoodLog();

  const alerts = moodLog.filter((e) => e.score >= 4);
  const recentAlerts = alerts.slice(-10).reverse();

  const userMessages = messages.filter((m) => m.role === "user");
  const avgScore =
    moodLog.length > 0
      ? (moodLog.reduce((s, e) => s + e.score, 0) / moodLog.length).toFixed(1)
      : "—";

  const handleClear = () => {
    if (window.confirm("全データを削除しますか？この操作は元に戻せません。")) {
      clearAll();
      window.location.href = "/";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto">
      {/* ヘッダー */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <h1 className="font-bold text-gray-800 text-lg">
          管理者ダッシュボード
        </h1>
        <p className="text-xs text-gray-400 mt-0.5">
          ※ 表示されるのはこの端末（ブラウザ）に保存されたデータのみです
        </p>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* ユーザー情報 */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-600 mb-3">
            ユーザー情報
          </h2>
          <div className="space-y-1 text-sm">
            <p>
              <span className="text-gray-400">ニックネーム：</span>
              <span className="font-medium">
                {profile?.nickname ?? "未設定"}
              </span>
            </p>
            <p>
              <span className="text-gray-400">登録日：</span>
              <span>
                {profile
                  ? new Date(profile.createdAt).toLocaleDateString("ja-JP")
                  : "—"}
              </span>
            </p>
          </div>
        </div>

        {/* サマリー */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "総メッセージ", value: userMessages.length, unit: "件" },
            {
              label: "記録日数",
              value: new Set(moodLog.map((e) => e.date)).size,
              unit: "日",
            },
            { label: "平均スコア", value: avgScore, unit: "/ 5" },
          ].map(({ label, value, unit }) => (
            <div
              key={label}
              className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center"
            >
              <p className="text-[10px] text-gray-400">{label}</p>
              <p className="text-xl font-bold text-gray-800 mt-1">{value}</p>
              <p className="text-[10px] text-gray-400">{unit}</p>
            </div>
          ))}
        </div>

        {/* アラート */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-600 mb-3">
            ⚠️ 辛さレベル4以上のアラート（直近10件）
          </h2>
          {recentAlerts.length === 0 ? (
            <p className="text-sm text-gray-400">アラートなし</p>
          ) : (
            <div className="space-y-2">
              {recentAlerts.map((entry) => {
                const msg = messages.find((m) => m.id === entry.messageId);
                return (
                  <div
                    key={entry.messageId}
                    className="flex items-start gap-3 p-2 rounded-xl bg-red-50 border border-red-100"
                  >
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full text-white flex-shrink-0 mt-0.5"
                      style={{ background: LEVEL_COLORS[entry.score] }}
                    >
                      Lv{entry.score}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400">{entry.date}</p>
                      <p className="text-sm text-gray-700 truncate">
                        {msg?.content ?? "（メッセージが見つかりません）"}
                      </p>
                      <p className="text-[10px] text-red-500 mt-0.5">
                        {LEVEL_LABELS[entry.score]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 最近の会話ログ */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-600 mb-3">
            最近の会話（直近10件）
          </h2>
          <div className="space-y-2">
            {messages
              .slice(-10)
              .reverse()
              .map((m) => (
                <div key={m.id} className="flex gap-2 text-sm">
                  <span
                    className={`flex-shrink-0 text-xs font-medium ${m.role === "user" ? "text-violet-600" : "text-amber-600"}`}
                  >
                    {m.role === "user" ? "ユーザー" : "ハル"}
                  </span>
                  <p className="text-gray-600 truncate">{m.content}</p>
                </div>
              ))}
          </div>
        </div>

        {/* データ削除 */}
        <button
          onClick={handleClear}
          className="w-full py-3 border border-red-200 text-red-500 rounded-2xl text-sm hover:bg-red-50 transition-colors"
        >
          全データを削除する
        </button>
      </div>
    </div>
  );
}
