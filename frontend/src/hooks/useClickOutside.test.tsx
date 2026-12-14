import { describe, it, expect, vi } from "vitest";
import { useRef } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { useClickOutside } from "./useClickOutside";

function Box({ handler, active = true }: { handler: () => void; active?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, handler, active);
  return (
    <div>
      <div ref={ref} data-testid="inside">
        Inside
      </div>
      <span data-testid="outside">Outside</span>
    </div>
  );
}

describe("useClickOutside hook", () => {
  it("ignores clicks inside and fires on outside clicks", () => {
    const handler = vi.fn();
    render(<Box handler={handler} />);
    fireEvent.mouseDown(screen.getByTestId("inside"));
    expect(handler).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByTestId("outside"));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("fires on Escape only", () => {
    const handler = vi.fn();
    render(<Box handler={handler} />);
    fireEvent.keyDown(document, { key: "a" });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("does nothing when inactive", () => {
    const handler = vi.fn();
    render(<Box handler={handler} active={false} />);
    fireEvent.mouseDown(screen.getByTestId("outside"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(handler).not.toHaveBeenCalled();
  });
});
