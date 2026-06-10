import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDistress } from "../hooks/useDistress";
import { loadMoodLog } from "../lib/storage";

// fetch をモック
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

function makeFetchOk(text: string) {
  mockFetch.mockResolvedValue({
    ok: true,
    json: async () => ({ text }),
  });
}

beforeEach(() => {
  localStorage.clear();
  mockFetch.mockReset();
});

describe("useDistress", () => {
  it("初期値は1", () => {
    const { result } = renderHook(() => useDistress());
    expect(result.current.distressLevel).toBe(1);
  });

  it("キーワードなし（score=1）はAI評価を呼ばずdistressLevel=1のまま", async () => {
    const { result } = renderHook(() => useDistress());
    await act(async () => {
      const score = await result.current.evaluate("今日は天気がいい", [], "m1");
      expect(score).toBe(1);
    });
    expect(mockFetch).not.toHaveBeenCalled();
    expect(result.current.distressLevel).toBe(1);
  });

  it("キーワードscore=5はAI評価なしで即5を返す", async () => {
    const { result } = renderHook(() => useDistress());
    await act(async () => {
      const score = await result.current.evaluate("死にたい", [], "m2");
      expect(score).toBe(5);
    });
    expect(mockFetch).not.toHaveBeenCalled();
    expect(result.current.distressLevel).toBe(5);
  });

  it("keywordScore=2以上でAI評価を呼ぶ", async () => {
    makeFetchOk("3");
    const { result } = renderHook(() => useDistress());
    await act(async () => {
      await result.current.evaluate("なんか疲れた", [], "m3");
    });
    expect(mockFetch).toHaveBeenCalledOnce();
  });

  it("keyword=2・AI=4 → max(4)を採用", async () => {
    makeFetchOk("4");
    const { result } = renderHook(() => useDistress());
    await act(async () => {
      const score = await result.current.evaluate("疲れた", [], "m4");
      expect(score).toBe(4);
    });
  });

  it("score >= 2 のときmoodLogに記録される", async () => {
    makeFetchOk("2");
    const { result } = renderHook(() => useDistress());
    await act(async () => {
      await result.current.evaluate("しんどい", [], "m5");
    });
    const log = loadMoodLog();
    expect(log).toHaveLength(1);
    expect(log[0].messageId).toBe("m5");
  });

  it("score = 1 のときmoodLogに記録されない", async () => {
    const { result } = renderHook(() => useDistress());
    await act(async () => {
      await result.current.evaluate("今日は楽しかった", [], "m6");
    });
    expect(loadMoodLog()).toHaveLength(0);
  });

  it("AI評価が失敗したときkeywordScoreにフォールバック", async () => {
    mockFetch.mockRejectedValue(new Error("network error"));
    const { result } = renderHook(() => useDistress());
    await act(async () => {
      const score = await result.current.evaluate("つらい", [], "m7");
      expect(score).toBe(3); // keywordScore for "つらい"
    });
  });

  it("reset()でdistressLevelが1に戻る", async () => {
    makeFetchOk("4");
    const { result } = renderHook(() => useDistress());
    await act(async () => {
      await result.current.evaluate("もう限界", [], "m8");
    });
    expect(result.current.distressLevel).toBe(4);

    act(() => result.current.reset());
    expect(result.current.distressLevel).toBe(1);
  });
});
