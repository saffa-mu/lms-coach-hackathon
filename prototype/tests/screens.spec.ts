import { test, expect } from "@playwright/test";
import path from "node:path";

/** Generates deliverables/screens/*.png at the repo root. Run: npx playwright test screens */
const OUT = path.resolve(__dirname, "../../deliverables/screens");
const shot = (name: string) => path.join(OUT, name);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("__pw_init")) {
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem("__pw_init", "1");
    }
  });
});

test("01 dashboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("todo-panel")).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot("01-coach-today-dashboard.png") });
});

test("02 forms tab", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("todo-tab-forms").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot("02-forms-tab.png") });
});

test("03 overdue honest", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("todo-tab-overdue").click();
  const archived = page.getByRole("button", { name: /Archived from Term 2/ });
  if (await archived.count()) await archived.first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot("03-overdue-honest.png") });
});

test("04 team submitted", async ({ page }) => {
  await page.goto("/assignments/dm-group-1");
  await expect(page.getByTestId("team-block")).toBeVisible();
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot("04-team-submitted.png") });
});

test("05 team claim error", async ({ page }) => {
  await page.goto("/assignments/dm-group-1");
  await page.getByTestId("mode-sheet").click();
  await page.getByTestId("claim-button").click();
  await page.getByTestId("claim-pick-dev").click();
  await expect(page.getByTestId("claim-error")).toBeVisible();
  await page.screenshot({ path: shot("05-team-claim-error.png") });
});

test("06 calendar week kept", async ({ page }) => {
  await page.goto("/schedule?view=week&date=2026-12-14&filter=all");
  await expect(page.getByTestId("schedule-range")).toBeVisible();
  await page.evaluate(() => {
    // scroll only the calendar's own scroll area so the header stays in view
    let el = document.querySelector('[data-testid="cal-event-growth-talk"]')?.parentElement ?? null;
    while (el && !(el.scrollHeight > el.clientHeight + 4 && getComputedStyle(el).overflowY !== "visible")) el = el.parentElement;
    if (el && el !== document.documentElement && el !== document.body) el.scrollTop = 160;
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot("06-calendar-week-kept.png") });
});

test("07 notifications", async ({ page }) => {
  await page.goto("/notifications");
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot("07-notifications.png") });
});

test("08 mobile home", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.getByText("Hello Aarav!")).toBeVisible();
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot("08-mobile-home.png") });
  await ctx.close();
});

test("00 before current coach", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("todo-panel")).toBeVisible();
  await page.keyboard.press("j");
  await page.getByRole("radio", { name: "Current Coach" }).click();
  await page.getByRole("button", { name: "Skip for Now" }).click();
  await page.getByTestId("todo-tab-upcoming").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot("00-before-current-coach.png") });
});

test("09 judge mode", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("todo-panel")).toBeVisible();
  await page.keyboard.press("j");
  await page.getByTestId("judge-pin-team-card").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot("09-judge-mode.png") });
});
