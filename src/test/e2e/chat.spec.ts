import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // /onboarding に直接行ってからクリア（/ は自動リダイレクトするためcontext破壊が起きる）
  await page.goto("/onboarding");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByText("つぎへ →").click();
  await page.getByPlaceholder("なまえをいれてね").fill("E2Eくん");
  await page.getByText("つぎへ →").click();
  await page.getByText("ハルとはなす 🌻").click();
  await expect(page).toHaveURL("/chat");
});

test.describe("チャット画面", () => {
  test("ハルの挨拶メッセージが表示される", async ({ page }) => {
    await expect(page.getByText(/E2Eくん/)).toBeVisible();
  });

  test("送信ボタンが最初は無効", async ({ page }) => {
    const sendBtn = page
      .locator("button")
      .filter({ has: page.locator("svg") })
      .last();
    await expect(sendBtn).toBeDisabled();
  });

  test("テキスト入力で送信ボタンが有効になる", async ({ page }) => {
    const textarea = page.getByPlaceholder("なんでも話してね…");
    await textarea.fill("テスト");
    const sendBtn = page
      .locator("button")
      .filter({ has: page.locator("svg") })
      .last();
    await expect(sendBtn).toBeEnabled();
  });

  test("メッセージを送信するとユーザーバブルが表示される", async ({ page }) => {
    const textarea = page.getByPlaceholder("なんでも話してね…");
    await textarea.fill("こんにちは！");
    await textarea.press("Enter");
    await expect(page.getByText("こんにちは！")).toBeVisible();
  });

  test("BottomNavでムードページへ移動できる", async ({ page }) => {
    await page.getByRole("link", { name: /きろく/ }).click();
    await expect(page).toHaveURL("/mood");
  });
});
