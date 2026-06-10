import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
});

test.describe("きもちのきろくページ", () => {
  test("記録なしのとき空状態メッセージが表示される", async ({ page }) => {
    await page.goto("/mood");
    await expect(page.getByText("まだきろくがないよ。")).toBeVisible();
  });

  test("moodエントリがあるとグラフと統計が表示される", async ({ page }) => {
    // localStorageにmoodデータを直接注入
    await page.evaluate(() => {
      const entries = [
        { date: "2026-05-24", score: 2, messageId: "m1" },
        { date: "2026-05-25", score: 3, messageId: "m2" },
        { date: "2026-05-26", score: 2, messageId: "m3" },
      ];
      localStorage.setItem("haru:mood_log", JSON.stringify(entries));
    });

    await page.goto("/mood");
    await expect(page.getByText("平均のつらさ")).toBeVisible();
    await expect(page.getByText("記録した日数")).toBeVisible();
    // 3日分のデータ（「記録した日数」カードの数値）
    const daysCard = page.locator(".bg-white.rounded-2xl", {
      hasText: "記録した日数",
    });
    await expect(daysCard.getByText("3")).toBeVisible();
  });

  test("BottomNavでチャットに戻れる", async ({ page }) => {
    // オンボーディングを完了させてからムードページへ
    await page.goto("/onboarding");
    await page.getByText("つぎへ →").click();
    await page.getByText("つぎへ →").click();
    await page.getByText("ハルとはなす 🌻").click();
    await expect(page).toHaveURL("/chat");

    await page.getByRole("link", { name: /きろく/ }).click();
    await expect(page).toHaveURL("/mood");

    await page.getByRole("link", { name: /チャット/ }).click();
    await expect(page).toHaveURL("/chat");
  });
});
