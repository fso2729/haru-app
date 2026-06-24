import { useState } from "react";
import {
  loadMoodLog,
  loadProfile,
  loadShareAlerts,
  updateShareAlert,
  clearAll,
} from "../lib/storage";
import type { AlertStatus } from "../types";

// 支援者（見守り）ダッシュボード。
// 表示するのは「本人が共有に同意したサイン」と統計のみで、会話本文は見せない
// （見守りと監視の境界の実装。docs/requirements-school.md 参照）。
// ルートとファイル名は歴史的経緯で admin のまま。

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

const STATUS_LABELS: Record<AlertStatus, string> = {
  open: "未対応",
  in_progress: "対応中",
  resolved: "対応済み",
};

export function AdminPage() {
  const profile = loadProfile();
  const moodLog = loadMoodLog();
  const [alerts, setAlerts] = useState(loadShareAlerts);

  const refresh = () => setAlerts(loadShareAlerts());

  const sharedAlerts = alerts
    .filter((a) => a.consent === "granted")
    .slice()
    .reverse();
  const declinedCount = alerts.filter((a) => a.consent === "declined").length;
  const openCount = sharedAlerts.filter((a) => a.status === "open").length;

  const avgScore =
    moodLog.length > 0
      ? (moodLog.reduce((s, e) => s + e.score, 0) / moodLog.length).toFixed(1)
      : "—";

  const handleStatusChange = (id: string, status: AlertStatus) => {
    updateShareAlert(id, { status });
    refresh();
  };

  const handleNoteSave = (id: string, note: string) => {
    updateShareAlert(id, { note });
    refresh();
  };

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
          支援者ダッシュボード（見守り）
        </h1>
        <p className="text-xs text-gray-400 mt-0.5">
          表示されるのは本人が共有に同意したサインのみ。会話の本文は見られません
        </p>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* 未対応アラートの注意喚起 */}
        {openCount > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-3">
            <p className="text-sm font-semibold text-red-600">
              ⚠️ 未対応のサインが {openCount} 件あります
            </p>
          </div>
        )}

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
            {
              label: "記録日数",
              value: new Set(moodLog.map((e) => e.date)).size,
              unit: "日",
            },
            { label: "平均スコア", value: avgScore, unit: "/ 5" },
            { label: "共有サイン", value: sharedAlerts.length, unit: "件" },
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

        {/* 共有OKのサイン */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-600 mb-3">
            💬 本人が「つたえていいよ」と言ったサイン
          </h2>
          {sharedAlerts.length === 0 ? (
            <p className="text-sm text-gray-400">
              共有されたサインはありません
            </p>
          ) : (
            <div className="space-y-3">
              {sharedAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-xl border ${
                    alert.status === "resolved"
                      ? "bg-gray-50 border-gray-100"
                      : "bg-red-50 border-red-100"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ background: LEVEL_COLORS[alert.score] }}
                    >
                      Lv{alert.score}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(alert.createdAt).toLocaleString("ja-JP")}
                    </span>
                    <span className="text-[10px] text-red-500">
                      {LEVEL_LABELS[alert.score]}
                    </span>
                  </div>
                  {alert.excerpt && (
                    <p className="text-sm text-gray-700 mt-2">
                      「{alert.excerpt}」
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <label className="text-[10px] text-gray-400">
                      対応状況
                    </label>
                    <select
                      value={alert.status}
                      onChange={(e) =>
                        handleStatusChange(
                          alert.id,
                          e.target.value as AlertStatus,
                        )
                      }
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white"
                    >
                      {(
                        Object.entries(STATUS_LABELS) as [AlertStatus, string][]
                      ).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    defaultValue={alert.note ?? ""}
                    placeholder="対応メモ（誰がどう対応したか）"
                    onBlur={(e) => handleNoteSave(alert.id, e.target.value)}
                    className="w-full mt-2 text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white placeholder:text-gray-300"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 共有されなかったサイン（件数のみ） */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h2 className="text-sm font-semibold text-gray-600 mb-2">
            🔒 共有を選ばなかったサイン
          </h2>
          <p className="text-2xl font-bold text-gray-800">
            {declinedCount}
            <span className="text-sm font-normal text-gray-400 ml-1">件</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">
            本人のプライバシー保護のため、内容は記録・表示されません。件数が多い場合は、日々の声かけなど会話以外の形での見守りを検討してください
          </p>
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
