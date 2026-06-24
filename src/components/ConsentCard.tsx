import { useState } from "react";
import type { ShareConsent } from "../types";

type Props = {
  onChoice: (consent: ShareConsent) => void;
  onClose: () => void;
};

const DONE_MESSAGES: Record<ShareConsent, string> = {
  granted: "わかった、つたえておくね。話してくれてありがとう🌻",
  declined: "わかった、つたえないよ。ここだけの話にしておくね🌻",
};

export function ConsentCard({ onChoice, onClose }: Props) {
  const [chosen, setChosen] = useState<ShareConsent | null>(null);

  const handleChoice = (consent: ShareConsent) => {
    setChosen(consent);
    onChoice(consent);
  };

  if (chosen) {
    return (
      <div className="mt-3 bg-amber-50 rounded-2xl p-4 border border-amber-100 animate-msg-in">
        <p className="text-sm text-amber-800">{DONE_MESSAGES[chosen]}</p>
        <button
          onClick={onClose}
          className="text-xs text-gray-400 hover:text-gray-600 transition-colors mt-2"
        >
          閉じる
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3 bg-amber-50 rounded-2xl p-4 border border-amber-100 animate-msg-in space-y-3">
      <p className="text-sm text-amber-800 font-medium">
        🌻 ここまでの話、しんらいできる大人（先生やスタッフ）につたえてもいい？
      </p>
      <p className="text-xs text-amber-700">
        つたえるのは「つらいサインがあったこと」だけ。会話のぜんぶは見せないよ。いやだったら、ことわって大丈夫。
      </p>
      {/* 拒否を先に・同じ見た目で並べる（同意への誘導をしない） */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => handleChoice("declined")}
          className="py-2.5 rounded-xl border border-amber-300 bg-white text-amber-800 text-sm font-medium hover:bg-amber-100 transition-colors"
        >
          いまはやめておく
        </button>
        <button
          onClick={() => handleChoice("granted")}
          className="py-2.5 rounded-xl border border-amber-300 bg-white text-amber-800 text-sm font-medium hover:bg-amber-100 transition-colors"
        >
          つたえていいよ
        </button>
      </div>
    </div>
  );
}
