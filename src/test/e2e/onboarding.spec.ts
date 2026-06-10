import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // テストごとにlocalStorageをクリア
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/onboarding");
});

test.describe("オンボーディング", () => {
  test("introステップが最初に表示される", async ({ page }) => {
    await expect(page.getByText("はじめまして！")).toBeVisible();
    await expect(page.getByText(/ぼくはハル/)).toBeVisible();
  });

  test("つぎへボタンでnameステップへ進む", async ({ page }) => {
    await page.getByText("つぎへ →").click();
    await expect(page.getByText("きみのなまえは？")).toBeVisible();
  });

  test("名前入力→完了でチャット画面へ遷移する", async ({ page }) => {
    await page.getByText("つぎへ →").click();
    await page.getByPlaceholder("なまえをいれてね").fill("テストくん");
    await page.getByText("つぎへ →").click();

    await expect(page.getByText("よろしくね、テストくん！")).toBeVisible();
    await page.getByText("ハルとはなす 🌻").click();

    await expect(page).toHaveURL("/chat");
  });

  test("名前未入力でもチャット画面へ進める", async ({ page }) => {
    await page.getByText("つぎへ →").click();
    await page.getByText("つぎへ →").click();
    await page.getByText("ハルとはなす 🌻").click();

    await expect(page).toHaveURL("/chat");
  });
});
