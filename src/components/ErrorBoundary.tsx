import { Component, type ErrorInfo, type ReactNode } from "react";
import { HaruAvatar } from "./HaruAvatar";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

// アプリ全体のクラッシュをキャッチし、真っ白画面の代わりに
// 子どもが安心できる復帰画面を表示する。
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("画面の表示でエラーが発生しました:", error, info);
  }

  private handleReload = (): void => {
    window.location.href = "/";
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-6 bg-amber-50 px-6 text-center">
        <HaruAvatar size={96} />
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-amber-800">
            ごめんね、ちょっと調子がわるいみたい
          </h1>
          <p className="leading-relaxed text-gray-600">
            少し時間をおいて、もういちど開いてみてね。
            <br />
            きみの話はちゃんと保存されているよ。
          </p>
        </div>
        <button
          onClick={this.handleReload}
          className="w-full max-w-xs rounded-2xl bg-amber-400 py-4 text-base font-bold text-amber-900 transition-all hover:bg-amber-500 active:scale-95"
        >
          もういちど開く
        </button>
        <div className="rounded-xl bg-white/60 px-4 py-3 text-sm text-teal-700">
          <p className="font-medium">いますぐ話したいときは</p>
          <p>よりそいホットライン 0120-279-338（24時間・無料）</p>
        </div>
      </div>
    );
  }
}
