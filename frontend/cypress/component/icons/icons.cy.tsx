import {
  AppleIcon,
  BrandMark,
  EyeIcon,
  GoogleIcon,
  Icon,
  LockIcon,
  MailIcon,
} from "../../../src/components/icons";
import { IconName } from "../../../src/types";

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

describe("Icons", () => {
  it("renders every Icon name", () => {
    cy.mount(
      <div>
        {ICONS.map((name) => (
          <Icon key={name} name={name} className="test-icon" />
        ))}
      </div>
    );
    cy.get("svg.test-icon").should("have.length", ICONS.length);
    ICONS.forEach((name) => {
      cy.get(`[data-testid=icon-${name}]`).children().should("have.length.greaterThan", 0);
    });
  });

  it("renders auth icons and EyeIcon states", () => {
    cy.mount(
      <div>
        <BrandMark />
        <MailIcon />
        <LockIcon />
        <GoogleIcon />
        <AppleIcon />
        <EyeIcon hidden={false} />
      </div>
    );
    cy.get(".brand-mark").should("exist");
    cy.get(".eye-slash").should("not.exist");
    cy.mount(<EyeIcon hidden />);
    cy.get(".eye-slash").should("exist");
  });
});
