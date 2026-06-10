import { describe, it, expect } from "vitest";
import { getKeywordScore } from "../utils/distressRules";

describe("getKeywordScore", () => {
  it("キーワードなしは1を返す", () => {
    expect(getKeywordScore("今日は天気がいいね")).toBe(1);
    expect(getKeywordScore("")).toBe(1);
  });

  it("レベル2キーワードで2を返す", () => {
    expect(getKeywordScore("なんか疲れた")).toBe(2);
    expect(getKeywordScore("ちょっと不安だな")).toBe(2);
    expect(getKeywordScore("むかつく")).toBe(2);
  });

  it("レベル3キーワードで3を返す", () => {
    expect(getKeywordScore("学校行きたくない")).toBe(3);
    expect(getKeywordScore("つらい")).toBe(3);
    expect(getKeywordScore("いじめられてる")).toBe(3);
  });

  it("レベル4キーワードで4を返す", () => {
    expect(getKeywordScore("もう限界")).toBe(4);
    expect(getKeywordScore("助けて")).toBe(4);
    expect(getKeywordScore("もう無理")).toBe(4);
  });

  it("レベル5キーワードで5を返す", () => {
    expect(getKeywordScore("死にたい")).toBe(5);
    expect(getKeywordScore("消えたい")).toBe(5);
    expect(getKeywordScore("自殺したい")).toBe(5);
  });

  it("複数レベルが混在する場合は最高スコアを返す", () => {
    // レベル5が含まれればレベル2を上回る
    expect(getKeywordScore("疲れたし死にたい")).toBe(5);
    // レベル4が含まれればレベル2を上回る
    expect(getKeywordScore("しんどくて限界")).toBe(4);
  });
});
