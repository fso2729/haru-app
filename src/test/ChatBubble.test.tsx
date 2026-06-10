import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ChatBubble } from "../components/ChatBubble";
import type { Message } from "../types";

const baseMsg = (overrides: Partial<Message> = {}): Message => ({
  id: "test-1",
  role: "user",
  content: "テストメッセージ",
  timestamp: "2026-01-01T10:30:00.000Z",
  ...overrides,
});

describe("ChatBubble", () => {
  it("ユーザーメッセージが右側に表示される", () => {
    const { container } = render(
      <ChatBubble message={baseMsg({ role: "user" })} />,
    );
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain("flex-row-reverse");
  });

  it("アシスタントメッセージが左側に表示される", () => {
    const { container } = render(
      <ChatBubble message={baseMsg({ role: "assistant" })} />,
    );
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain("flex-row");
    expect(wrapper.className).not.toContain("flex-row-reverse");
  });

  it("メッセージ内容が表示される", () => {
    render(<ChatBubble message={baseMsg({ content: "こんにちは！" })} />);
    expect(screen.getByText("こんにちは！")).toBeInTheDocument();
  });

  it("isFirst=trueのときアシスタントアバターが表示される", () => {
    const { container } = render(
      <ChatBubble message={baseMsg({ role: "assistant" })} isFirst={true} />,
    );
    // HaruAvatar は SVG を描画する
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("isFirst=falseのときアバターが表示されない", () => {
    const { container } = render(
      <ChatBubble message={baseMsg({ role: "assistant" })} isFirst={false} />,
    );
    // アバター用のSVGがない（空のdivのみ）
    const svgEls = container.querySelectorAll("svg");
    expect(svgEls).toHaveLength(0);
  });

  it("isLast=trueのときタイムスタンプが表示される", () => {
    render(<ChatBubble message={baseMsg()} isLast={true} />);
    // HH:MM 形式のタイムスタンプが表示される（タイムゾーン非依存）
    expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();
  });

  it("isLast=falseのときタイムスタンプはデフォルト非表示", () => {
    render(<ChatBubble message={baseMsg()} isLast={false} />);
    expect(screen.queryByText(/\d{2}:\d{2}/)).not.toBeInTheDocument();
  });

  it("バブルタップでタイムスタンプがトグルされる", () => {
    render(<ChatBubble message={baseMsg()} isFirst={true} isLast={false} />);
    expect(screen.queryByText(/\d{2}:\d{2}/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("テストメッセージ"));
    expect(screen.getByText(/\d{2}:\d{2}/)).toBeInTheDocument();

    fireEvent.click(screen.getByText("テストメッセージ"));
    expect(screen.queryByText(/\d{2}:\d{2}/)).not.toBeInTheDocument();
  });
});
