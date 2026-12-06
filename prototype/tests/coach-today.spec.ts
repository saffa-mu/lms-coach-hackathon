import { expect, test, type Page } from "@playwright/test";

/** Fresh state for each test: clear storage before any app script runs. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("__pw_init")) {
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem("__pw_init", "1");
    }
  });
});

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

const panel = (page: Page) => page.getByTestId("todo-panel");

/** Go to a page and wait until React has hydrated (clicks before that can't be handled by any SSR app). */
async function gotoReady(page: Page, url: string) {
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
}
const tab = (page: Page, name: string) => page.getByTestId(`todo-tab-${name}`);

test.describe("S1 · Dashboard: what matters", () => {
  test("loads with no blocking modal and no console errors", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/");
    await expect(panel(page)).toBeVisible();
    await expect(page.getByTestId("action-required-modal")).toHaveCount(0);
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    await expect(page.getByTestId("today-strip")).toContainText("Next class in 20 min");
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("Today tab is default and shows the team card as done", async ({ page }) => {
    await page.goto("/");
    await expect(tab(page, "today")).toHaveAttribute("aria-selected", "true");
    const team = page.getByTestId("task-card-dm-group-1");
    await expect(team).toContainText(/Submitted by Riya/);
    await expect(team).toContainText(/counts for you/i);
    await expect(page.getByTestId("task-card-pg-s6-research")).toContainText(/Counts 10%/);
  });

  test("Upcoming ranks graded work, Capstone (45%) first", async ({ page }) => {
    await page.goto("/");
    await tab(page, "upcoming").click();
    const cards = panel(page).locator('[data-testid^="task-card-"]');
    await expect(cards.first()).toHaveAttribute("data-testid", "task-card-pg-capstone");
    await expect(panel(page)).not.toContainText("HROS");
  });

  test("Overdue is honest: only Reflection Journal; Exam 1 and Term 2 are quiet", async ({ page }) => {
    await page.goto("/");
    await tab(page, "overdue").click();
    const cards = panel(page).locator('[data-testid^="task-card-"]');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toHaveAttribute("data-testid", "task-card-pg-reflection");
    await expect(panel(page)).toContainText(/Taken in class: result pending/);
    await expect(panel(page)).toContainText(/Archived from Term 2 \(3\)/);
    await expect(panel(page).getByTestId("task-card-dm-group-1")).toHaveCount(0);
  });

  test("Banner: Remind me tomorrow persists and Undo restores", async ({ page }) => {
    await page.goto("/");
    const banner = page.getByTestId("forms-banner");
    await expect(banner).toContainText(/2 required forms/);
    await banner.getByRole("button", { name: /Remind me tomorrow/i }).click();
    await expect(banner).toHaveCount(0);
    await page.getByTestId("toast").getByRole("button", { name: "Undo" }).click();
    await expect(page.getByTestId("forms-banner")).toBeVisible();
    await page.getByTestId("forms-banner").getByRole("button", { name: /Remind me tomorrow/i }).click();
    await page.reload();
    await expect(panel(page)).toBeVisible();
    await expect(page.getByTestId("forms-banner")).toHaveCount(0);
  });
});

test.describe("S2 · Forms", () => {
  test("optional forms are never red; I didn't attend removes with Undo", async ({ page }) => {
    await page.goto("/forms");
    const hros = page.getByTestId("form-card-f-hros");
    await expect(hros).toContainText(/Optional/);
    // never the overdue red
    const reds = await page.locator('[data-testid^="form-card-"] .bg-overdue').count();
    expect(reds).toBe(0);
    await hros.getByRole("button", { name: /I didn.t attend/i }).click();
    await expect(page.getByTestId("form-card-f-hros")).toHaveCount(0);
    await page.getByTestId("toast").getByRole("button", { name: "Undo" }).click();
    await expect(page.getByTestId("form-card-f-hros")).toBeVisible();
  });

  test("hidden forms footer toggles the 3 events you didn't attend", async ({ page }) => {
    await page.goto("/forms");
    await expect(page.getByTestId("form-card-f-focos")).toHaveCount(0);
    await page.getByRole("button", { name: /3 hidden/i }).click();
    const hidden = page.getByTestId("form-hidden-f-focos");
    await expect(hidden).toBeVisible();
    await hidden.getByRole("button", { name: "Restore" }).click();
    await expect(page.getByTestId("form-card-f-focos")).toBeVisible();
    await page.reload();
    await expect(page.getByTestId("form-card-f-focos")).toBeVisible();
    // optional, restored or not: still never red
    await expect(page.getByTestId("form-card-f-focos").locator(".bg-overdue")).toHaveCount(0);
  });

  test("Forms tab inside the To-Do panel works", async ({ page }) => {
    await page.goto("/");
    await tab(page, "forms").click();
    await expect(panel(page)).toContainText("Course feedback: Product Growth (mid-term)");
  });

  test("one-time coach mark on the Forms tab: Got it hides it for good", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("forms-coach-mark")).toContainText("All forms now live here");
    await page.getByTestId("forms-coach-mark-dismiss").click();
    await expect(page.getByTestId("forms-coach-mark")).toHaveCount(0);
    await page.reload();
    await expect(panel(page)).toBeVisible();
    await expect(page.getByTestId("forms-coach-mark")).toHaveCount(0);
  });

  test("opening the Forms tab also retires the coach mark", async ({ page }) => {
    await page.goto("/");
    await tab(page, "forms").click();
    await expect(page.getByTestId("forms-coach-mark")).toHaveCount(0);
  });

  test("To-Do tabs: arrow keys, Home and End move between tabs", async ({ page }) => {
    await page.goto("/");
    await tab(page, "today").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "upcoming")).toHaveAttribute("aria-selected", "true");
    await expect(tab(page, "upcoming")).toBeFocused();
    await page.keyboard.press("End");
    await expect(tab(page, "concern")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "today")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowLeft");
    await expect(tab(page, "concern")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(tab(page, "today")).toBeFocused();
    // only the active tab sits in the Tab order
    await expect(tab(page, "upcoming")).toHaveAttribute("tabindex", "-1");
  });
});

test.describe("S3 · Calendar keeps my place", () => {
  test("Back button returns to the same view and week", async ({ page }) => {
    await page.goto("/");
    await page.goto("/schedule?view=week&date=2026-12-08&filter=all");
    await page.getByTestId("schedule-view-week").click();
    await page.getByTestId("schedule-next").click();
    await expect(page).toHaveURL(/date=2026-12-14/);
    await expect(page.getByTestId("schedule-range")).toContainText("Dec 14");
    await expect(page.getByTestId("viewing-status")).toContainText(/14.20 Dec/);
    await page.getByTestId("schedule-next").click();
    await page.getByTestId("schedule-prev").click();
    await expect(page).toHaveURL(/date=2026-12-14/);
    // open an event → course page
    await page.locator('[data-testid^="cal-event-"]').filter({ hasText: "B2B" }).first().click();
    await expect(page).toHaveURL(/\/courses\//);
    await expect(page.getByTestId("back-to-schedule")).toContainText(/14.20 Dec/);
    await page.goBack();
    await expect(page).toHaveURL(/view=week/);
    await expect(page).toHaveURL(/date=2026-12-14/);
    await expect(page.getByTestId("schedule-range")).toContainText("Dec 14");
  });

  test("fast ‹ › clicks on a slow network land on the right week", async ({ page }) => {
    // Delay any server round trip, as on a real network. Week changes must not depend on one.
    await page.route(/_rsc=/, async (r) => {
      await new Promise((res) => setTimeout(res, 1200));
      await r.continue();
    });
    await page.goto("/schedule?view=week&date=2026-12-14&filter=all");
    await expect(page.getByTestId("schedule-range")).toContainText("Dec 14");
    await page.getByTestId("schedule-next").click();
    await page.getByTestId("schedule-next").click();
    await page.getByTestId("schedule-prev").click();
    await expect(page).toHaveURL(/date=2026-12-21/);
    await expect(page.getByTestId("schedule-range")).toContainText("Dec 21");
  });

  test("a click right after load wins over the URL repair (slow network)", async ({ page }) => {
    let n = 0;
    await page.route(/_rsc=/, async (r) => {
      // first round trip (the canonical-URL repair) is the slowest, so it lands last
      await new Promise((res) => setTimeout(res, n++ === 0 ? 2000 : 300));
      await r.continue();
    });
    await page.goto("/schedule?view=week&date=2026-12-08&filter=all");
    await page.getByTestId("schedule-next").click();
    await expect(page.getByTestId("schedule-range")).toContainText("Dec 14");
    await expect(page).toHaveURL(/date=2026-12-14/, { timeout: 10_000 });
    await page.waitForTimeout(2500);
    await expect(page).toHaveURL(/date=2026-12-14/);
    await expect(page.getByTestId("schedule-range")).toContainText("Dec 14");
  });

  test("router.replace: one Back leaves the schedule (no week-by-week history)", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("rail-schedule").click();
    await expect(page).toHaveURL(/\/schedule/);
    await page.getByTestId("schedule-next").click();
    await page.getByTestId("schedule-next").click();
    await page.goBack();
    await expect(page).toHaveURL(/^https?:\/\/[^/]+\/$/);
  });

  test("left rail restores last view from sessionStorage", async ({ page }) => {
    await page.goto("/schedule?view=month&date=2026-12-14&filter=sessions");
    await expect(page.getByTestId("schedule-view-month")).toHaveAttribute("aria-checked", "true");
    await page.getByTestId("rail-dashboard").click();
    await page.getByTestId("rail-schedule").click();
    await expect(page).toHaveURL(/view=month/);
    await expect(page).toHaveURL(/filter=sessions/);
  });

  test("keyboard: → next week, T today", async ({ page }) => {
    await page.goto("/schedule?view=week&date=2026-12-07&filter=all");
    await page.locator("body").click({ position: { x: 5, y: 300 } });
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/date=2026-12-14/);
    await page.keyboard.press("t");
    await expect(page).toHaveURL(/date=2026-12-0[78]/);
  });

  test("overlapping events on 18 Dec are all visible side by side", async ({ page }) => {
    await page.goto("/schedule?view=week&date=2026-12-14&filter=all");
    for (const id of ["b2b-1218", "immersion-info", "growth-talk"]) {
      await expect(page.getByTestId(`cal-event-${id}`)).toBeVisible();
    }
    const boxes = await Promise.all(
      ["b2b-1218", "immersion-info", "growth-talk"].map((id) => page.getByTestId(`cal-event-${id}`).boundingBox()),
    );
    const xs = boxes.map((b) => Math.round(b!.x));
    expect(new Set(xs).size).toBe(3);
  });

  test("invalid params fall back safely", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/schedule?view=banana&date=not-a-date&filter=zzz");
    await expect(page.getByTestId("schedule-range")).toBeVisible();
    expect(errors.filter((e) => !e.includes("favicon"))).toEqual([]);
  });
});

test.describe("S4 · Team submission", () => {
  test("team-submitted assignment shows Riya, upload disabled, replace needs confirm", async ({ page }) => {
    await page.goto("/assignments/dm-group-1");
    await expect(page.getByTestId("team-status")).toContainText(/Riya/);
    await expect(page.getByTestId("team-block")).toContainText(/Counts for everyone in Team Nimbus/);
    await expect(page.getByTestId("upload-button")).toBeDisabled();
    await page.getByTestId("replace-button").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("claim fallback: Riya succeeds and card turns green on dashboard", async ({ page }) => {
    await page.goto("/assignments/dm-group-1");
    await page.getByTestId("mode-sheet").click();
    await page.getByTestId("claim-button").click();
    await page.getByTestId("claim-pick-riya").click();
    await expect(page.getByTestId("claim-checking")).toBeVisible();
    await expect(page.getByTestId("claim-success")).toContainText(/You.re covered/);
    await page.goto("/");
    await expect(page.getByTestId("task-card-dm-group-1")).toContainText(/Riya/);
  });

  test("claim fallback: Dev shows plain-language error with two fixes", async ({ page }) => {
    await page.goto("/assignments/dm-group-1");
    await page.getByTestId("mode-sheet").click();
    await page.getByTestId("claim-button").click();
    await page.getByTestId("claim-pick-dev").click();
    const err = page.getByTestId("claim-error");
    await expect(err).toContainText(/couldn.t find a submission from Dev/);
    await expect(page.getByRole("button", { name: /Ask Dev to upload/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Upload it yourself/ })).toBeVisible();
  });

  test("unclaimed sheet mode never puts the team card in Overdue", async ({ page }) => {
    await page.goto("/assignments/dm-group-1");
    await page.getByTestId("mode-sheet").click();
    await page.goto("/");
    await tab(page, "overdue").click();
    await expect(panel(page).getByTestId("task-card-dm-group-1")).toHaveCount(0);
  });

  test("join a team with a 6-character code", async ({ page }) => {
    await page.goto("/assignments/cep-teardown");
    await expect(page.getByTestId("team-block")).toContainText(/NIM8Q4/);
  });

  test("a team you create is saved and survives a reload", async ({ page }) => {
    await page.goto("/assignments/cep-teardown");
    await page.getByTestId("leave-team-button").click();
    await page.getByTestId("leave-confirm").click();
    await page.getByTestId("create-join-button").click();
    await page.getByRole("tab", { name: "Create team" }).click();
    await page.getByTestId("team-name-input").fill("Teardown Crew");
    await page.getByTestId("create-submit").click();
    const code = (await page.getByTestId("created-code").textContent())?.trim() ?? "";
    expect(code).toMatch(/^[A-Z0-9]{6}$/);
    await page.getByRole("button", { name: "Back to assignment" }).click();
    await page.reload();
    const block = page.getByTestId("team-block");
    await expect(block).toContainText("Teardown Crew");
    await expect(block).toContainText(code);
  });

  test("unknown assignment shows a friendly message", async ({ page }) => {
    await page.goto("/assignments/nope");
    await expect(page.locator("main")).toContainText(/couldn.t find|not found/i);
  });
});

test.describe("P1 · Judge mode, Before/After, notifications, class hub", () => {
  test("J toggles judge pins; Current Coach shows the blocking modal and red overdue", async ({ page }) => {
    await page.goto("/");
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press("j");
    await expect(page.getByTestId("judge-bar")).toBeVisible();
    await expect(page.locator('[data-testid^="judge-pin-"]').first()).toBeVisible();
    await page.getByTestId("judge-pin-ranking").click();
    await expect(page.getByRole("dialog", { name: /Judge note/ })).toContainText(/Build effort/);
    await page.keyboard.press("Escape");
    await page.getByRole("radio", { name: "Current Coach" }).click();
    await expect(page.getByTestId("action-required-modal")).toBeVisible();
    await page.getByRole("button", { name: "Skip for Now" }).click();
    await tab(page, "overdue").click();
    await expect(panel(page)).toContainText("Metrics Submission");
    await page.getByRole("radio", { name: "Coach Today" }).click();
    await expect(page.getByTestId("action-required-modal")).toHaveCount(0);
  });

  test("notifications grouped with the 643 → 3 stat", async ({ page }) => {
    await page.goto("/notifications");
    await expect(page.getByTestId("notif-stat")).toContainText("643 unread");
    await expect(page.getByTestId("notif-stat")).toContainText("3 need you today");
    await page.getByTestId("notif-section-act").getByRole("button", { name: /Mark section as read/ }).click();
    await expect(page.getByTestId("notif-stat")).toContainText("0 need you today");
  });

  test("class hub shows materials and linked assignment", async ({ page }) => {
    await page.goto("/sessions/pg-s6");
    await expect(page.locator("main")).toContainText("Pricing & packaging pre-read");
    await expect(page.locator("main")).toContainText("Session 6 Independent Research");
  });

  test("Today strip opens the Class Hub drawer; Esc closes it and focus returns", async ({ page }) => {
    const errors = collectErrors(page);
    await gotoReady(page, "/");
    const opener = page.getByTestId("today-open-pg-s6");
    await opener.click();
    const drawer = page.getByTestId("class-hub-drawer");
    await expect(drawer).toBeVisible();
    await expect(page).toHaveURL(/\/$/); // stays on the dashboard
    await expect(drawer).toContainText("Pricing & packaging pre-read");
    await expect(drawer).toContainText("Session 6 Independent Research");
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    await expect(opener).toBeFocused();
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("drawer: material chip jumps to its section; concern dialog closes on its own Esc", async ({ page }) => {
    await gotoReady(page, "/");
    await page.getByTestId("today-card-pg-s6").getByRole("link", { name: /^Lens notes/ }).click();
    const drawer = page.getByTestId("class-hub-drawer");
    await expect(drawer.locator("#hub-notes")).toBeFocused();
    await drawer.getByRole("button", { name: "Raise attendance concern" }).click();
    const concern = page.getByRole("dialog", { name: "Raise attendance concern" });
    await expect(concern).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(concern).toHaveCount(0);
    await expect(drawer).toBeVisible(); // only the inner dialog closed
    await page.getByTestId("class-hub-full-page").click();
    await expect(page).toHaveURL(/\/sessions\/pg-s6$/);
    await expect(page.getByTestId("class-hub-drawer")).toHaveCount(0);
    await expect(page.locator("main")).toContainText("Pricing & packaging pre-read");
  });

  test("drawer closes on the backdrop and on ✕", async ({ page }) => {
    await gotoReady(page, "/");
    await page.getByTestId("today-open-pg-s6").click();
    await page.getByTestId("class-hub-close").click();
    await expect(page.getByTestId("class-hub-drawer")).toHaveCount(0);
    await page.getByTestId("today-open-pg-s6").click();
    await page.mouse.click(20, 400);
    await expect(page.getByTestId("class-hub-drawer")).toHaveCount(0);
  });

  test("Ctrl+K quick find opens and navigates", async ({ page }) => {
    await page.goto("/");
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press("Control+k");
    await page.getByRole("textbox", { name: /Search tasks/ }).fill("capstone boardroom");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/assignments\/pg-capstone/);
  });

  test("pitch page renders counters", async ({ page }) => {
    await page.goto("/pitch");
    await expect(page.locator("main")).toContainText("Show what matters, mark it honestly, keep my place.");
  });
});

test.describe("Mobile 390×844", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("greeting card, Today-first content, no modal", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Hello Aarav!")).toBeVisible();
    await expect(page.getByTestId("action-required-modal")).toHaveCount(0);
    await expect(page.getByTestId("today-strip")).toBeVisible();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(392);
  });
});
