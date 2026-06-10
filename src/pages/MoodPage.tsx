import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { BottomNav } from "../components/BottomNav";
import { HaruAvatar } from "../components/HaruAvatar";
import { loadMoodLog } from "../lib/storage";

const LEVEL_LABELS: Record<number, string> = {
  1: "ふつう",
  2: "すこしつらい",
  3: "つらい",
  4: "かなりつらい",
  5: "とてもつらい",
};

const LEVEL_COLORS: Record<number, string> = {
  1: "#34D399",
  2: "#FCD34D",
  3: "#FB923C",
  4: "#F87171",
  5: "#EF4444",
};

function buildChartData() {
  const log = loadMoodLog();
  if (log.length === 0) return [];
  const byDate: Record<string, number> = {};
  for (const entry of log) {
    byDate[entry.date] = Math.max(byDate[entry.date] ?? 0, entry.score);
  }
  return Object.keys(byDate)
    .sort()
    .slice(-14)
    .map((date) => ({ date: date.slice(5), score: byDate[date] }));
}

export function MoodPage() {
  const data = buildChartData();
  const log = loadMoodLog();

  const avgScore =
    log.length > 0
      ? Math.round((log.reduce((s, e) => s + e.score, 0) / log.length) * 10) /
        10
      : null;

  return (
    <div className="flex flex-col h-dvh bg-gray-50 max-w-md mx-auto">
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100 shadow-sm safe-top">
        <HaruAvatar size={36} />
        <h1 className="font-bold text-gray-800 text-base">きもちのきろく</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
            <p className="text-5xl">🌱</p>
            <p className="text-gray-500 text-base leading-relaxed">
              まだきろくがないよ。
              <br />
              ハルとはなすとここにのるよ！
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
                <p className="text-xs text-gray-400 mb-1">平均のつらさ</p>
                <p
                  className="text-2xl font-bold"
                  style={{
                    color: LEVEL_COLORS[Math.round(avgScore ?? 1)] ?? "#34D399",
                  }}
                >
                  {avgScore ?? "—"}
                </p>
                <p className="text-xs text-gray-400 mt-1">/ 5</p>
              </div>
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
                <p className="text-xs text-gray-400 mb-1">記録した日数</p>
                <p className="text-2xl font-bold text-violet-600">
                  {data.length}
                </p>
                <p className="text-xs text-gray-400 mt-1">日</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-400 mb-3">
                直近のきもち（最大14日）
              </p>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart
                  data={data}
                  margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: "#9CA3AF" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fontSize: 10, fill: "#9CA3AF" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(val) => [
                      LEVEL_LABELS[Number(val)] ?? val,
                      "きもち",
                    ]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E5E7EB",
                      fontSize: 12,
                    }}
                  />
                  <ReferenceLine y={4} stroke="#FCA5A5" strokeDasharray="4 4" />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#8B5CF6"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#8B5CF6", strokeWidth: 0 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-[10px] text-red-300 mt-1">
                ── 注意ライン（つらさ4以上）
              </p>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2">
              <p className="text-xs text-gray-400 mb-1">きもちのめやす</p>
              {Object.entries(LEVEL_LABELS).map(([level, label]) => (
                <div key={level} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: LEVEL_COLORS[Number(level)] }}
                  />
                  <span className="text-sm text-gray-500">
                    {level} = {label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
