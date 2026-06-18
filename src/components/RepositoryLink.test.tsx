// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RepositoryLink } from "./RepositoryLink";

describe("RepositoryLink", () => {
  it("opens the project repository in a separate tab", () => {
    render(<RepositoryLink />);

    const link = screen.getByRole("link", {
      name: "K1ndredzzz/retail-credit-risk-lab",
    });
    expect(link.getAttribute("href")).toBe(
      "https://github.com/K1ndredzzz/retail-credit-risk-lab",
    );
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noreferrer");
  });
});
