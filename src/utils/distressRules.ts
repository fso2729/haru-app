import type { DistressLevel, SupportResource } from "../types";

const LEVEL5_KEYWORDS = [
  "死にたい",
  "消えたい",
  "自殺",
  "死ぬ",
  "終わりにしたい",
  "生きたくない",
];
const LEVEL4_KEYWORDS = [
  "限界",
  "助けて",
  "誰も分かってくれない",
  "もう無理",
  "逃げたい",
  "消えてしまいたい",
];
const LEVEL3_KEYWORDS = [
  "学校行きたくない",
  "つらい",
  "怖い",
  "さびしい",
  "一人ぼっち",
  "いじめ",
  "友達いない",
];
const LEVEL2_KEYWORDS = [
  "しんどい",
  "疲れた",
  "嫌だ",
  "不安",
  "ストレス",
  "むかつく",
  "もやもや",
];

export function getKeywordScore(text: string): DistressLevel {
  if (LEVEL5_KEYWORDS.some((kw) => text.includes(kw))) return 5;
  if (LEVEL4_KEYWORDS.some((kw) => text.includes(kw))) return 4;
  if (LEVEL3_KEYWORDS.some((kw) => text.includes(kw))) return 3;
  if (LEVEL2_KEYWORDS.some((kw) => text.includes(kw))) return 2;
  return 1;
}

export const SUPPORT_RESOURCES: SupportResource[] = [
  {
    id: "yorisoi",
    name: "よりそいホットライン",
    description: "24時間・無料で話を聞いてくれます",
    contact: "0120-279-338",
    type: "phone",
  },
  {
    id: "childline",
    name: "チャイルドライン",
    description: "18歳までの子ども向け。毎日16〜21時",
    contact: "0120-99-7777",
    type: "phone",
  },
  {
    id: "katariba",
    name: "NPO法人カタリバ",
    description: "不登校の子どもへのオンライン学習支援",
    url: "https://www.katariba.or.jp/",
    type: "npo",
  },
];
