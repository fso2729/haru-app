import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { SupportCard } from "../components/SupportCard";
import type { SupportResource } from "../types";

describe("SupportCard", () => {
  it("phone タイプで電話番号と📞アイコンが表示される", () => {
    const resource: SupportResource = {
      id: "test-phone",
      name: "テストホットライン",
      description: "24時間対応",
      contact: "0120-000-000",
      type: "phone",
    };
    render(<SupportCard resource={resource} />);
    expect(screen.getByText("テストホットライン")).toBeInTheDocument();
    expect(screen.getByText("24時間対応")).toBeInTheDocument();
    expect(screen.getByText("0120-000-000")).toBeInTheDocument();
    expect(screen.getByText("📞")).toBeInTheDocument();
  });

  it("npo タイプで🤝アイコンが表示される", () => {
    const resource: SupportResource = {
      id: "test-npo",
      name: "テストNPO",
      description: "支援団体",
      url: "https://example.com",
      type: "npo",
    };
    render(<SupportCard resource={resource} />);
    expect(screen.getByText("🤝")).toBeInTheDocument();
  });

  it("web タイプで🌐アイコンが表示される", () => {
    const resource: SupportResource = {
      id: "test-web",
      name: "テストサイト",
      description: "ウェブ支援",
      url: "https://example.com",
      type: "web",
    };
    render(<SupportCard resource={resource} />);
    expect(screen.getByText("🌐")).toBeInTheDocument();
  });

  it("url がある場合リンクが表示される", () => {
    const resource: SupportResource = {
      id: "test-link",
      name: "リンク付き",
      description: "説明",
      url: "https://example.com",
      type: "npo",
    };
    render(<SupportCard resource={resource} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("contact がない場合電話番号は表示されない", () => {
    const resource: SupportResource = {
      id: "test-no-contact",
      name: "電話なし",
      description: "説明",
      type: "npo",
    };
    render(<SupportCard resource={resource} />);
    expect(screen.queryByText(/\d{4}-/)).not.toBeInTheDocument();
  });
});
