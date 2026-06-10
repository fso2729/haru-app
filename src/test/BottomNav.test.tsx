import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BottomNav } from "../components/BottomNav";

function renderNav(initialPath = "/chat") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <BottomNav />
    </MemoryRouter>,
  );
}

describe("BottomNav", () => {
  it("チャットときろくの2タブが表示される", () => {
    renderNav();
    expect(screen.getByText("チャット")).toBeInTheDocument();
    expect(screen.getByText("きろく")).toBeInTheDocument();
  });

  it("/chat にいるとき「チャット」リンクが /chat を指す", () => {
    renderNav("/chat");
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/chat");
    expect(links[1]).toHaveAttribute("href", "/mood");
  });

  it("/mood にいるとき「きろく」がアクティブクラスを持つ", () => {
    renderNav("/mood");
    const moodLink = screen.getByText("きろく").closest("a");
    expect(moodLink?.className).toContain("text-violet-600");
  });

  it("/chat にいるとき「チャット」がアクティブクラスを持つ", () => {
    renderNav("/chat");
    const chatLink = screen.getByText("チャット").closest("a");
    expect(chatLink?.className).toContain("text-violet-600");
  });
});
