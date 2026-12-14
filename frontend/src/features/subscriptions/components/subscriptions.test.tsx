import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AddSubscriptionModal } from "./AddSubscriptionModal";
import { SubscriptionRow } from "./SubscriptionRow";
import { SubscriptionTable } from "./SubscriptionTable";
import { SummaryGrid } from "./SummaryGrid";
import { Subscription } from "../../../types";

const SUB: Subscription = {
  id: "s1",
  name: "Netflix",
  category: "Entertainment",
  price: 1200,
  currency: "UAH",
  billingCycle: "monthly",
  nextPaymentDate: "2026-10-02",
  icon: "spark",
  tone: "coral",
  status: "active",
};

describe("SubscriptionRow component", () => {
  it("renders subscription data for monthly active item", () => {
    render(<SubscriptionRow subscription={SUB} />);
    expect(screen.getByText("Netflix")).toBeInTheDocument();
    expect(screen.getByText("1,200 UAH")).toBeInTheDocument();
    expect(screen.getByText("/ mo")).toBeInTheDocument();
    expect(screen.getByText(/Active/)).toBeInTheDocument();
  });

  it("renders yearly paused item with fallback tone", () => {
    render(
      <SubscriptionRow
        subscription={{
          ...SUB,
          billingCycle: "yearly",
          status: "paused",
          tone: "unknown" as Subscription["tone"],
        }}
      />
    );
    expect(screen.getByText("/ yr")).toBeInTheDocument();
    expect(screen.getByText(/paused/)).toBeInTheDocument();
  });

  it("calls edit and delete callbacks", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    render(<SubscriptionRow subscription={SUB} onEdit={onEdit} onDelete={onDelete} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit Netflix" }));
    fireEvent.click(screen.getByTestId("delete-subscription-s1"));
    expect(onEdit).toHaveBeenCalledWith(SUB);
    expect(onDelete).toHaveBeenCalledWith("s1");
  });

  it("does not fail without callbacks", () => {
    render(<SubscriptionRow subscription={SUB} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit Netflix" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete Netflix" }));
    expect(screen.getByTestId("subscription-row-s1")).toBeInTheDocument();
  });
});

describe("SubscriptionTable component", () => {
  const baseProps = {
    searchQuery: "",
    selectedCategory: "all",
    totalCount: 5,
  };

  it("renders rows and footer counter", () => {
    render(
      <SubscriptionTable
        {...baseProps}
        subscriptions={[SUB, { ...SUB, id: "s2", name: "Spotify" }]}
        onSearchChange={() => {}}
        onCategoryChange={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByText("Spotify")).toBeInTheDocument();
    expect(screen.getByText("Showing 2 of 5 subscriptions")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "All categories" })).toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(
      <SubscriptionTable
        {...baseProps}
        subscriptions={[]}
        onSearchChange={() => {}}
        onCategoryChange={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByText(/no subscriptions found/i)).toBeInTheDocument();
  });

  it("propagates search, filter and delete events", () => {
    const onSearch = vi.fn();
    const onCategory = vi.fn();
    const onDelete = vi.fn();
    render(
      <SubscriptionTable
        {...baseProps}
        subscriptions={[SUB]}
        onSearchChange={onSearch}
        onCategoryChange={onCategory}
        onDelete={onDelete}
      />
    );
    fireEvent.change(screen.getByTestId("search-subscriptions-input"), {
      target: { value: "net" },
    });
    fireEvent.change(screen.getByTestId("category-filter-select"), { target: { value: "Work" } });
    fireEvent.click(screen.getByTestId("delete-subscription-s1"));
    expect(onSearch).toHaveBeenCalledWith("net");
    expect(onCategory).toHaveBeenCalledWith("Work");
    expect(onDelete).toHaveBeenCalledWith("s1");
  });
});

describe("SummaryGrid component", () => {
  it("formats totals and active count", () => {
    render(<SummaryGrid monthlyTotal={1250} yearlyTotal={15000} activeCount={7} />);
    expect(screen.getByTestId("metric-monthly")).toHaveTextContent("1,250");
    expect(screen.getByTestId("metric-yearly")).toHaveTextContent("15,000");
    expect(screen.getByTestId("metric-yearly")).toHaveTextContent("7 active subscriptions");
    expect(screen.getByTestId("metric-upcoming")).toHaveTextContent("Netflix");
  });
});

describe("AddSubscriptionModal component", () => {
  const setup = () => {
    const onAdd = vi.fn();
    const onClose = vi.fn();
    render(<AddSubscriptionModal isOpen onClose={onClose} onAdd={onAdd} />);
    return { onAdd, onClose };
  };

  it("does not render when closed", () => {
    render(<AddSubscriptionModal isOpen={false} onClose={() => {}} onAdd={() => {}} />);
    expect(screen.queryByTestId("add-subscription-form")).not.toBeInTheDocument();
  });

  it("validates empty name", () => {
    const { onAdd } = setup();
    fireEvent.click(screen.getByTestId("btn-submit-subscription"));
    expect(screen.getByText("Please enter a service name")).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("validates invalid price and clears error on typing", () => {
    setup();
    fireEvent.change(screen.getByTestId("input-sub-name"), { target: { value: "YouTube" } });
    fireEvent.change(screen.getByTestId("input-sub-price"), { target: { value: "-5" } });
    fireEvent.click(screen.getByTestId("btn-submit-subscription"));
    expect(screen.getByText("Please enter a valid price")).toBeInTheDocument();
    fireEvent.change(screen.getByTestId("input-sub-price"), { target: { value: "99" } });
    expect(screen.queryByText("Please enter a valid price")).not.toBeInTheDocument();
  });

  it("submits valid subscription and closes", () => {
    const { onAdd, onClose } = setup();
    fireEvent.change(screen.getByTestId("input-sub-name"), { target: { value: "  YouTube  " } });
    fireEvent.change(screen.getByTestId("select-sub-category"), { target: { value: "Work" } });
    fireEvent.change(screen.getByTestId("input-sub-price"), { target: { value: "149.5" } });
    fireEvent.change(screen.getByTestId("select-sub-cycle"), { target: { value: "yearly" } });
    fireEvent.click(screen.getByTestId("btn-submit-subscription"));
    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "YouTube",
        category: "Work",
        price: 149.5,
        billingCycle: "yearly",
        currency: "UAH",
        status: "active",
      })
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("cancels via cancel button", () => {
    const { onClose } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
