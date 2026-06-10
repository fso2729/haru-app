import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { OnboardingPage } from "../pages/OnboardingPage";
import { loadProfile } from "../lib/storage";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useNavigate: () => mockNavigate };
});

beforeEach(() => {
  localStorage.clear();
  mockNavigate.mockClear();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <OnboardingPage />
    </MemoryRouter>,
  );
}

describe("OnboardingPage", () => {
  it("最初にintroステップが表示される", () => {
    renderPage();
    expect(screen.getByText("はじめまして！")).toBeInTheDocument();
    expect(screen.getByText(/ぼくはハル/)).toBeInTheDocument();
  });

  it("「つぎへ」でnameステップへ進む", () => {
    renderPage();
    fireEvent.click(screen.getByText("つぎへ →"));
    expect(screen.getByText("きみのなまえは？")).toBeInTheDocument();
  });

  it("nameステップで名前を入力してつぎへ進むとreadyステップになる", async () => {
    renderPage();
    fireEvent.click(screen.getByText("つぎへ →"));

    await userEvent.type(screen.getByRole("textbox"), "テストくん");
    fireEvent.click(screen.getByText("つぎへ →"));

    expect(screen.getByText("よろしくね、テストくん！")).toBeInTheDocument();
  });

  it("名前未入力のままつぎへ進むと「きみ」で表示される", () => {
    renderPage();
    fireEvent.click(screen.getByText("つぎへ →"));
    fireEvent.click(screen.getByText("つぎへ →"));
    expect(screen.getByText("よろしくね、きみ！")).toBeInTheDocument();
  });

  it("readyステップで「ハルとはなす」をクリックするとprofileが保存され/chatへ移動", async () => {
    renderPage();
    fireEvent.click(screen.getByText("つぎへ →"));
    await userEvent.type(screen.getByRole("textbox"), "ハナコ");
    fireEvent.click(screen.getByText("つぎへ →"));
    fireEvent.click(screen.getByText("ハルとはなす 🌻"));

    const profile = loadProfile();
    expect(profile?.nickname).toBe("ハナコ");
    expect(mockNavigate).toHaveBeenCalledWith("/chat");
  });

  it("nameステップでEnterキーを押すとreadyステップに進む", async () => {
    renderPage();
    fireEvent.click(screen.getByText("つぎへ →"));
    await userEvent.type(screen.getByRole("textbox"), "タロウ{Enter}");
    expect(screen.getByText("よろしくね、タロウ！")).toBeInTheDocument();
  });
});
