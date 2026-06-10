import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useChat } from "../hooks/useChat";
import { loadMessages } from "../lib/storage";
import type { DistressLevel, Message } from "../types";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

function makeFetchOk(text: string) {
  mockFetch.mockResolvedValue({
    ok: true,
    json: async () => ({ text }),
  });
}

const noopDistress = vi.fn(
  async (_t: string, _m: Message[], _id: string): Promise<DistressLevel> => 1,
);

beforeEach(() => {
  localStorage.clear();
  mockFetch.mockReset();
  noopDistress.mockClear();
});

describe("useChat", () => {
  it("初期メッセージが正しく設定される", () => {
    const initial: Message[] = [
      {
        id: "i1",
        role: "assistant",
        content: "こんにちは",
        timestamp: new Date().toISOString(),
      },
    ];
    const { result } = renderHook(() =>
      useChat("テスト", initial, noopDistress),
    );
    expect(result.current.messages).toHaveLength(1);
  });

  it("sendMessage でユーザーメッセージが追加される", async () => {
    makeFetchOk("ハルの返答");
    const { result } = renderHook(() => useChat("テスト", [], noopDistress));

    await act(async () => {
      await result.current.sendMessage("こんにちは！");
    });

    const msgs = result.current.messages;
    expect(msgs[0].role).toBe("user");
    expect(msgs[0].content).toBe("こんにちは！");
    expect(msgs[1].role).toBe("assistant");
    expect(msgs[1].content).toBe("ハルの返答");
  });

  it("送信後にlocalStorageへ保存される", async () => {
    makeFetchOk("返答");
    const { result } = renderHook(() => useChat("テスト", [], noopDistress));

    await act(async () => {
      await result.current.sendMessage("テスト送信");
    });

    const saved = loadMessages();
    expect(saved.length).toBeGreaterThanOrEqual(1);
    expect(saved[0].content).toBe("テスト送信");
  });

  it("API失敗でfailedTextがセットされる", async () => {
    mockFetch.mockResolvedValue({ ok: false, text: async () => "error" });
    const { result } = renderHook(() => useChat("テスト", [], noopDistress));

    await act(async () => {
      await result.current.sendMessage("失敗するメッセージ");
    });

    expect(result.current.failedText).toBe("失敗するメッセージ");
    expect(result.current.isLoading).toBe(false);
  });

  it("retry()でfailedTextが再送される", async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: false, text: async () => "error" })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ text: "リトライ成功" }),
      });

    const { result } = renderHook(() => useChat("テスト", [], noopDistress));

    await act(async () => {
      await result.current.sendMessage("リトライ前");
    });
    expect(result.current.failedText).toBe("リトライ前");

    await act(async () => {
      await result.current.retry();
    });

    expect(result.current.failedText).toBeNull();
    const msgs = result.current.messages;
    expect(msgs.at(-1)?.content).toBe("リトライ成功");
  });

  it("送信中はisLoading=true", async () => {
    let resolveReq!: (v: Response) => void;
    mockFetch.mockReturnValue(
      new Promise<Response>((res) => {
        resolveReq = res;
      }),
    );
    const { result } = renderHook(() => useChat("テスト", [], noopDistress));

    act(() => {
      result.current.sendMessage("送信中テスト");
    });
    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      resolveReq({
        ok: true,
        json: async () => ({ text: "OK" }),
      } as unknown as Response);
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("sendMessage中にonDistressCheckが呼ばれる", async () => {
    makeFetchOk("返答");
    const { result } = renderHook(() => useChat("テスト", [], noopDistress));

    await act(async () => {
      await result.current.sendMessage("つらい");
    });

    expect(noopDistress).toHaveBeenCalledOnce();
    expect(noopDistress.mock.calls[0][0]).toBe("つらい");
  });
});
