import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Modal } from "./Modal";

describe("Modal component", () => {
  it("renders nothing when closed", () => {
    render(
      <Modal isOpen={false} onClose={() => {}} title="Hidden">
        Content
      </Modal>
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders title, icon, content and custom width when open", () => {
    render(
      <Modal
        isOpen
        onClose={() => {}}
        title="Dialog title"
        icon={<span data-testid="modal-icon" />}
        maxWidth="600px"
      >
        Dialog body
      </Modal>
    );
    expect(screen.getByRole("dialog", { name: "Dialog title" })).toHaveStyle({
      maxWidth: "600px",
    });
    expect(screen.getByTestId("modal-icon")).toBeInTheDocument();
    expect(screen.getByText("Dialog body")).toBeInTheDocument();
  });

  it("closes on Escape but ignores other keys", () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} title="Esc">
        Body
      </Modal>
    );
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on overlay click but not on dialog click", () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} title="Overlay">
        Body
      </Modal>
    );
    fireEvent.mouseDown(screen.getByRole("dialog"));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByRole("presentation"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
