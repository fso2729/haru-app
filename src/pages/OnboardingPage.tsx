import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HaruAvatar } from "../components/HaruAvatar";
import { saveProfile } from "../lib/storage";

type Step = "intro" | "name" | "ready";

export function OnboardingPage() {
  const [step, setStep] = useState<Step>("intro");
  const [nickname, setNickname] = useState("");
  const navigate = useNavigate();

  const displayName = nickname.trim() || "きみ";

  const handleStart = () => {
    saveProfile({ nickname: displayName, createdAt: new Date().toISOString() });
    navigate("/chat");
  };

  return (
    <div className="flex flex-col items-center justify-center h-dvh bg-amber-50 px-6 max-w-md mx-auto safe-top safe-bottom">
      {step === "intro" && (
        <div className="flex flex-col items-center gap-8 text-center animate-fade-in w-full">
          <HaruAvatar size={128} />
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-amber-800">
              はじめまして！
            </h1>
            <p className="text-gray-600 leading-relaxed text-base">
              ぼくはハル🌻
              <br />
              学校のこと、友達のこと、
              <br />
              なんでも話してね。
              <br />
              いつでもそばにいるよ。
            </p>
          </div>
          <button
            onClick={() => setStep("name")}
            className="w-full py-4 bg-amber-400 hover:bg-amber-500 active:scale-95 text-amber-900 font-bold rounded-2xl transition-all text-base"
          >
            つぎへ →
          </button>
        </div>
      )}

      {step === "name" && (
        <div className="flex flex-col items-center gap-8 text-center w-full animate-fade-in">
          <HaruAvatar size={88} />
          <div className="space-y-1 w-full">
            <h2 className="text-xl font-bold text-amber-800">
              きみのなまえは？
            </h2>
            <p className="text-gray-500 text-sm">ニックネームでもOKだよ</p>
            <div className="mt-4">
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && setStep("ready")}
                placeholder="なまえをいれてね"
                maxLength={20}
                className="w-full text-center text-xl border-b-2 border-amber-300 focus:border-amber-500 focus:outline-none bg-transparent py-3 text-gray-700 placeholder-gray-300"
                autoFocus
              />
            </div>
          </div>
          <button
            onClick={() => setStep("ready")}
            className="w-full py-4 bg-amber-400 hover:bg-amber-500 active:scale-95 text-amber-900 font-bold rounded-2xl transition-all text-base"
          >
            つぎへ →
          </button>
        </div>
      )}

      {step === "ready" && (
        <div className="flex flex-col items-center gap-8 text-center w-full animate-fade-in">
          <HaruAvatar size={128} />
          <div className="w-full space-y-4">
            <h2 className="text-2xl font-bold text-amber-800">
              よろしくね、{displayName}！
            </h2>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-amber-100 space-y-3 text-left">
              {[
                { emoji: "🌻", text: "いつでも話しかけてね" },
                { emoji: "🔒", text: "ひみつは守るよ" },
                { emoji: "💚", text: "つらい時はすぐ教えてね" },
              ].map(({ emoji, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <span className="text-2xl">{emoji}</span>
                  <span className="text-gray-700 text-base">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={handleStart}
            className="w-full py-4 bg-violet-500 hover:bg-violet-600 active:scale-95 text-white font-bold rounded-2xl transition-all text-base"
          >
            ハルとはなす 🌻
          </button>
        </div>
      )}
    </div>
  );
}
