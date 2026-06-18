// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MarkdownText } from "./MarkdownText";

describe("MarkdownText", () => {
  it("renders lightweight Markdown with semantic emphasis", () => {
    render(<MarkdownText>当前策略的 **风险收益** 保持稳定。</MarkdownText>);

    expect(screen.getByText("风险收益").tagName).toBe("STRONG");
  });

  it("does not render raw HTML", () => {
    const { container } = render(
      <MarkdownText>{'安全文本<img src="invalid" onerror="alert(1)">'}</MarkdownText>,
    );

    expect(container.querySelector("img")).toBeNull();
  });

  it("preserves link labels without creating navigation", () => {
    const { container } = render(
      <MarkdownText>[查看外部报告](https://example.com)</MarkdownText>,
    );

    expect(screen.getByText("查看外部报告")).toBeTruthy();
    expect(container.querySelector("a")).toBeNull();
  });
});
