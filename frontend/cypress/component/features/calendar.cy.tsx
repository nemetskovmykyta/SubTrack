import { CalendarGrid, CalendarSidebar, CalendarDayItem } from "../../../src/features/calendar";
import { CALENDAR_CATEGORIES, INITIAL_CALENDAR_PAYMENTS } from "../../../src/services/calendarData";
import { CalendarView } from "../../../src/types";

const DAYS: CalendarDayItem[] = [
  { day: 30, month: 8, year: 2026, currentMonth: false },
  ...Array.from({ length: 34 }, (_, i) => ({
    day: i + 1,
    month: 9,
    year: 2026,
    currentMonth: i < 31,
  })),
];

function mountGrid(view: CalendarView, isCurrent = true, categories = CALENDAR_CATEGORIES) {
  const onPrev = cy.spy().as("prev");
  const onNext = cy.spy().as("next");
  const onView = cy.spy().as("view");
  cy.mount(
    <CalendarGrid
      days={DAYS}
      payments={INITIAL_CALENDAR_PAYMENTS}
      view={view}
      onViewChange={onView}
      monthName="October"
      year={2026}
      onPrevMonth={onPrev}
      onNextMonth={onNext}
      selectedCategories={categories}
      isCurrentDisplayMonth={isCurrent}
    />
  );
}

describe("Calendar feature components", () => {
  it("CalendarGrid month view shows payments and today", () => {
    mountGrid("Month");
    cy.contains("October 2026");
    cy.contains("TODAY");
    cy.contains("Netflix");
    cy.get("[data-testid=prev-month-btn]").click();
    cy.get("[data-testid=next-month-btn]").click();
    cy.get("[data-testid=view-toggle-week]").click();
    cy.get("@prev").should("have.been.calledOnce");
    cy.get("@next").should("have.been.calledOnce");
    cy.get("@view").should("have.been.calledWith", "Week");
  });

  it("CalendarGrid hides payments for other months and filtered categories", () => {
    mountGrid("Month", false);
    cy.contains("Netflix").should("not.exist");
    mountGrid("Month", true, ["Work"]);
    cy.contains("Netflix").should("not.exist");
  });

  it("CalendarGrid week and list views", () => {
    mountGrid("Week");
    cy.get("[class*=calendarDay]").should("have.length", 7);
    mountGrid("List");
    cy.contains("Day 2 · Entertainment");
    cy.contains("200 UAH");
  });

  it("CalendarSidebar toggles categories", () => {
    const onToggle = cy.spy().as("toggle");
    cy.mount(
      <CalendarSidebar
        categories={CALENDAR_CATEGORIES}
        selectedCategories={["Work"]}
        onToggleCategory={onToggle}
      />
    );
    cy.contains("Total Due This Month");
    cy.contains("button", "Work")
      .invoke("attr", "class")
      .should("match", /active/);
    cy.contains("button", "Sport").click();
    cy.get("@toggle").should("have.been.calledWith", "Sport");
  });
});
