import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Icon } from "./Icon";
import { AppleIcon, BrandMark, EyeIcon, GoogleIcon, LockIcon, MailIcon } from "./AuthIcons";
import { IconName } from "../../types";

const ICONS: IconName[] = [
  "bell",
  "calendar",
  "chevron",
  "cloud",
  "edit",
  "heart",
  "help",
  "logout",
  "more",
  "search",
  "security",
  "settings",
  "sliders",
  "spark",
  "sport",
  "trash",
  "upload",
  "user",
  "wallet",
];

describe("Icon component", () => {
  it.each(ICONS)("renders '%s' icon with svg content", (name) => {
    render(<Icon name={name} className="icon-class" />);
    const svg = screen.getByTestId(`icon-${name}`);
    expect(svg).toHaveClass("icon-class");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg.childElementCount).toBeGreaterThan(0);
  });
});

describe("Auth icons", () => {
  it("renders brand mark and social icons", () => {
    const { container } = render(
      <>
        <BrandMark />
        <MailIcon />
        <LockIcon />
        <GoogleIcon />
        <AppleIcon />
      </>
    );
    expect(container.querySelector(".brand-mark")).toBeInTheDocument();
    expect(container.querySelectorAll("svg")).toHaveLength(5);
  });

  it("draws slash on EyeIcon only when hidden", () => {
    const { container, rerender } = render(<EyeIcon hidden={false} />);
    expect(container.querySelector(".eye-slash")).toBeNull();
    rerender(<EyeIcon hidden />);
    expect(container.querySelector(".eye-slash")).toBeInTheDocument();
  });
});
