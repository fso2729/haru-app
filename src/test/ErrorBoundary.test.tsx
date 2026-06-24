import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorBoundary } from "../components/ErrorBoundary";

// エラーを投げるテスト用コンポーネント
function Bomb(): never {
  throw new Error("テスト用エラー");
}

describe("ErrorBoundary", () => {
  beforeEach(() => {
    // componentDidCatch の console.error を抑制
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("子コンポーネントが正常なときはそのまま表示する", () => {
    render(
      <ErrorBoundary>
        <p>正常なコンテンツ</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText("正常なコンテンツ")).toBeInTheDocument();
  });

  it("子がクラッシュしたら復帰画面を表示する", () => {
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(
      screen.getByText("ごめんね、ちょっと調子がわるいみたい"),
    ).toBeInTheDocument();
  });

  it("復帰画面に相談窓口を表示する", () => {
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByText(/よりそいホットライン/)).toBeInTheDocument();
  });

  it("「もういちど開く」ボタンが表示される", () => {
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(
      screen.getByRole("button", { name: "もういちど開く" }),
    ).toBeInTheDocument();
  });
});
