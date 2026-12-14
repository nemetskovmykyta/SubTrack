import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CalendarGrid, CalendarDayItem } from "./CalendarGrid";
import { CalendarSidebar } from "./CalendarSidebar";
import { CALENDAR_CATEGORIES, INITIAL_CALENDAR_PAYMENTS } from "../../../services";
import { CalendarView } from "../../../types";

const DAYS: CalendarDayItem[] = [
  { day: 30, month: 8, year: 2026, currentMonth: false },
  ...Array.from({ length: 34 }, (_, i) => ({
    day: i + 1,
    month: 9,
    year: 2026,
    currentMonth: i < 31,
  })),
];

function renderGrid(overrides: Partial<Parameters<typeof CalendarGrid>[0]> = {}) {
  const props = {
    days: DAYS,
    payments: INITIAL_CALENDAR_PAYMENTS,
    view: "Month" as CalendarView,
    onViewChange: vi.fn(),
    monthName: "October",
    year: 2026,
    onPrevMonth: vi.fn(),
    onNextMonth: vi.fn(),
    selectedCategories: CALENDAR_CATEGORIES,
    isCurrentDisplayMonth: true,
    ...overrides,
  };
  render(<CalendarGrid {...props} />);
  return props;
}

describe("CalendarGrid component", () => {
  it("renders month view with weekdays, today and payments", () => {
    renderGrid();
    expect(screen.getByText("October 2026")).toBeInTheDocument();
    expect(screen.getByText("Mon")).toBeInTheDocument();
    expect(screen.getByText("TODAY")).toBeInTheDocument();
    expect(screen.getByText("Netflix")).toBeInTheDocument();
    expect(screen.getByText("Netflix").closest("div[class*='paymentBadge']")?.className).toMatch(
      /highlighted/
    );
  });

  it("hides payments when month is not current", () => {
    renderGrid({ isCurrentDisplayMonth: false });
    expect(screen.queryByText("Netflix")).not.toBeInTheDocument();
    expect(screen.queryByText("TODAY")).not.toBeInTheDocument();
  });

  it("filters payments by selected categories", () => {
    renderGrid({ selectedCategories: ["Work"] });
    expect(screen.queryByText("Netflix")).not.toBeInTheDocument();
  });

  it("shows only first week in week view", () => {
    const { container } = render(
      <CalendarGrid
        days={DAYS}
        payments={[]}
        view="Week"
        onViewChange={() => {}}
        monthName="October"
        year={2026}
        onPrevMonth={() => {}}
        onNextMonth={() => {}}
        selectedCategories={CALENDAR_CATEGORIES}
        isCurrentDisplayMonth
      />
    );
    expect(container.querySelectorAll("[class*='calendarDay']")).toHaveLength(7);
  });

  it("renders list view with payment details", () => {
    renderGrid({
      view: "List",
      payments: [
        ...INITIAL_CALENDAR_PAYMENTS,
        { day: 9, name: "Custom", amount: 10, category: "Work", logo: "C", tone: "none" },
      ],
    });
    expect(screen.getByText("Day 2 · Entertainment")).toBeInTheDocument();
    expect(screen.getByText("200 UAH")).toBeInTheDocument();
    expect(screen.getByText("Custom")).toBeInTheDocument();
  });

  it("invokes navigation and view callbacks", () => {
    const props = renderGrid();
    fireEvent.click(screen.getByTestId("prev-month-btn"));
    fireEvent.click(screen.getByTestId("next-month-btn"));
    fireEvent.click(screen.getByTestId("view-toggle-list"));
    expect(props.onPrevMonth).toHaveBeenCalledTimes(1);
    expect(props.onNextMonth).toHaveBeenCalledTimes(1);
    expect(props.onViewChange).toHaveBeenCalledWith("List");
    expect(screen.getByTestId("view-toggle-month").className).toMatch(/active/);
  });
});

describe("CalendarSidebar component", () => {
  it("renders due summary and upcoming payments", () => {
    render(
      <CalendarSidebar
        categories={CALENDAR_CATEGORIES}
        selectedCategories={CALENDAR_CATEGORIES}
        onToggleCategory={() => {}}
      />
    );
    expect(screen.getByText("Total Due This Month")).toBeInTheDocument();
    expect(screen.getByText("Due soon")).toBeInTheDocument();
    expect(screen.getByText("Spotify")).toBeInTheDocument();
  });

  it("marks selected categories and toggles on click", () => {
    const onToggle = vi.fn();
    render(
      <CalendarSidebar
        categories={CALENDAR_CATEGORIES}
        selectedCategories={["Work"]}
        onToggleCategory={onToggle}
      />
    );
    expect(screen.getByRole("button", { name: "Work" }).className).toMatch(/active/);
    expect(screen.getByRole("button", { name: "Sport" }).className).not.toMatch(/active/);
    fireEvent.click(screen.getByRole("button", { name: "Sport" }));
    expect(onToggle).toHaveBeenCalledWith("Sport");
  });
});
