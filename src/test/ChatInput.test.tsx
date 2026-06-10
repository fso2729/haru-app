import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatInput } from "../components/ChatInput";

describe("ChatInput", () => {
  it("テキスト入力で送信ボタンが有効になる", async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();

    await userEvent.type(screen.getByRole("textbox"), "こんにちは");
    expect(btn).not.toBeDisabled();
  });

  it("送信ボタンクリックでonSendが呼ばれテキストがクリアされる", async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);

    await userEvent.type(screen.getByRole("textbox"), "テスト送信");
    fireEvent.click(screen.getByRole("button"));

    expect(onSend).toHaveBeenCalledWith("テスト送信");
    expect(screen.getByRole("textbox")).toHaveValue("");
  });

  it("Enterキーのみでは送信されない（改行扱い）", async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);

    await userEvent.type(screen.getByRole("textbox"), "エンターテスト{Enter}");
    expect(onSend).not.toHaveBeenCalled();
  });

  it("Ctrl+Enterで送信される", async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);

    await userEvent.type(
      screen.getByRole("textbox"),
      "エンターテスト{Control>}{Enter}{/Control}",
    );
    expect(onSend).toHaveBeenCalledWith("エンターテスト");
  });

  it("Shift+Enterは送信されない", async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);

    await userEvent.type(
      screen.getByRole("textbox"),
      "改行{Shift>}{Enter}{/Shift}",
    );
    expect(onSend).not.toHaveBeenCalled();
  });

  it("空白のみは送信されない", async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);

    await userEvent.type(
      screen.getByRole("textbox"),
      "   {Control>}{Enter}{/Control}",
    );
    expect(onSend).not.toHaveBeenCalled();
  });

  it("disabled=trueのとき送信できない", async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} disabled={true} />);

    const textarea = screen.getByRole("textbox");
    expect(textarea).toBeDisabled();
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("hasError=trueのときリトライバーが表示される", () => {
    const onRetry = vi.fn();
    render(<ChatInput onSend={vi.fn()} hasError={true} onRetry={onRetry} />);
    expect(screen.getByText("送信できなかったよ")).toBeInTheDocument();
    expect(screen.getByText("もう一度送る")).toBeInTheDocument();
  });

  it("リトライボタンクリックでonRetryが呼ばれる", async () => {
    const onRetry = vi.fn();
    render(<ChatInput onSend={vi.fn()} hasError={true} onRetry={onRetry} />);
    fireEvent.click(screen.getByText("もう一度送る"));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("hasError=falseのときリトライバーは表示されない", () => {
    render(<ChatInput onSend={vi.fn()} hasError={false} />);
    expect(screen.queryByText("送信できなかったよ")).not.toBeInTheDocument();
  });
});
