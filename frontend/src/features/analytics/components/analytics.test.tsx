import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { AnalyticsMetrics } from "./AnalyticsMetrics";
import { CategoryBreakdownCard } from "./CategoryBreakdownCard";
import { CategoryDonutChart } from "./CategoryDonutChart";
import { NextChargesList } from "./NextChargesList";
import { SavingsSimulator } from "./SavingsSimulator";
import { SpendingBarChart } from "./SpendingBarChart";
import { renderWithRouter } from "../../../test/renderWithRouter";

describe("AnalyticsMetrics component", () => {
  it("renders three financial metric cards", () => {
    render(<AnalyticsMetrics />);
    const section = screen.getByRole("region", { name: "Financial overview" });
    expect(section.querySelectorAll("article")).toHaveLength(3);
    expect(screen.getByText("Average Monthly Cost")).toBeInTheDocument();
    expect(screen.getByText("Save 24%")).toBeInTheDocument();
  });
});

describe("CategoryBreakdownCard component", () => {
  it("renders total and category legend", () => {
    render(<CategoryBreakdownCard />);
    expect(screen.getByRole("heading", { name: "Expenses by Category" })).toBeInTheDocument();
    expect(screen.getByText("562.50 UAH")).toBeInTheDocument();
    expect(screen.getByText("45%")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "More options" })).toBeInTheDocument();
  });
});

describe("CategoryDonutChart component", () => {
  it("uses default total amount", () => {
    render(<CategoryDonutChart />);
    expect(screen.getByTestId("category-card")).toHaveTextContent((1250).toLocaleString());
  });

  it("formats custom total amount", () => {
    render(<CategoryDonutChart totalAmount={12345} />);
    const total = screen.getByTestId("category-card").querySelector("strong");
    expect(total?.textContent).toBe((12345).toLocaleString());
    expect(screen.getByText("Netflix, Spotify")).toBeInTheDocument();
  });
});

describe("NextChargesList component", () => {
  it("renders default charges with tomorrow highlight", () => {
    renderWithRouter(<NextChargesList />);
    expect(screen.getByText("Netflix")).toBeInTheDocument();
    expect(screen.getByText("Tomorrow").className).toMatch(/tomorrow/);
    expect(screen.getByText("In 3 days").className).toBe("");
    expect(screen.getByRole("link", { name: /view all/i })).toHaveAttribute("href", "/calendar");
  });

  it("renders custom charges with unknown tone", () => {
    renderWithRouter(
      <NextChargesList
        charges={[
          {
            name: "Patreon",
            category: "Donations",
            price: "150 UAH",
            dueText: "In 10 days",
            logo: "P",
            tone: "unknown",
          },
        ]}
      />
    );
    const card = screen.getByTestId("charges-card");
    expect(within(card).getByText("Patreon")).toBeInTheDocument();
    expect(within(card).queryByText("Netflix")).not.toBeInTheDocument();
  });
});

describe("SavingsSimulator component", () => {
  it("calculates savings for the first service by default", () => {
    render(<SavingsSimulator />);
    expect(screen.getByText(/12 months without Netflix/)).toBeInTheDocument();
    expect(screen.getByText("2,400")).toBeInTheDocument();
    expect(screen.getByText("12,000")).toBeInTheDocument();
  });

  it("recalculates when another service is selected", () => {
    render(<SavingsSimulator />);
    fireEvent.change(screen.getByLabelText("Subscription"), { target: { value: "SportLife" } });
    expect(screen.getByText(/12 months without SportLife/)).toBeInTheDocument();
    expect(screen.getByText("9,600")).toBeInTheDocument();
  });

  it("falls back to first service for unknown value", () => {
    render(
      <SavingsSimulator
        services={[
          { name: "A", monthly: 10 },
          { name: "B", monthly: 20 },
        ]}
      />
    );
    const select = screen.getByLabelText("Subscription");
    fireEvent.change(select, { target: { value: "B" } });
    expect(screen.getByText(/without B/)).toBeInTheDocument();
    const option = document.createElement("option");
    option.value = "Z";
    select.appendChild(option);
    fireEvent.change(select, { target: { value: "Z" } });
    expect(screen.getByText(/without A/)).toBeInTheDocument();
  });

  it("toggles simulation state and resets it on service change", () => {
    render(<SavingsSimulator />);
    const button = screen.getByTestId("simulate-btn");
    fireEvent.click(button);
    expect(button).toHaveTextContent("Simulation Active");
    expect(screen.getByTestId("savings-calculator").className).toMatch(/simulated/);
    fireEvent.change(screen.getByLabelText("Subscription"), { target: { value: "Spotify" } });
    expect(button).toHaveTextContent("Simulate Cancellation");
  });
});

describe("SpendingBarChart component", () => {
  it("renders 12 months with peak labels", () => {
    render(<SpendingBarChart />);
    expect(screen.getByText("Jan")).toBeInTheDocument();
    expect(screen.getByText("Dec")).toBeInTheDocument();
    expect(screen.getByText("1,840")).toBeInTheDocument();
    expect(screen.getByText("1,660")).toBeInTheDocument();
  });

  it("renders custom data with bar heights", () => {
    render(
      <SpendingBarChart
        data={[
          { label: "Q1", value: 40 },
          { label: "Q2", value: 80, peak: true },
        ]}
      />
    );
    const q1 = screen.getByText("Q1").previousElementSibling as HTMLElement;
    expect(q1).toHaveStyle({ height: "40%" });
    expect(screen.queryByText("Jan")).not.toBeInTheDocument();
  });
});
