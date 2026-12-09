import { test, expect } from "@playwright/test";

test("the sample planner filters sessions, tracks progress across views, and resets", async ({
  page,
}) => {
  await page.goto("/");
  const preview = page.getByRole("region", {
    name: "Interactive sample workspace",
  });
  await page
    .getByRole("button", { name: "Preview Mathematics", exact: true })
    .click();
  await expect(preview).toContainText("Differentiation");
  await preview.getByRole("button", { name: /Thursday, 19 November/ }).click();
  await expect(preview.locator(".preview-plan-list")).toContainText("Integration");
  await expect(preview.locator(".preview-plan-list")).not.toContainText(
    "Differentiation",
  );
  const integration = preview.getByRole("button", {
    name: "Mark Integration complete",
  });
  await integration.click();
  await expect(integration).toHaveAttribute("aria-pressed", "true");
  await expect(preview).toContainText("2 of 3 topics complete");
  await page
    .getByRole("button", { name: "Topic progress", exact: true })
    .click();
  await expect(page.locator(".preview-topic-list")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Topic progress", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(integration).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Weekly plan", exact: true }).click();
  await expect(page.locator(".preview-plan-list")).toBeVisible();
  await preview.getByRole("button", { name: "Reset sample planner" }).click();
  await expect(preview).toContainText("Operating Systems");
  await expect(preview).toContainText("1 of 3 topics complete");
  await page.screenshot({
    animations: "disabled",
    path: "output/playwright/premium-landing-desktop.png",
    fullPage: true,
  });
  for (const width of [320, 375, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBeTruthy();
  }
  await page.screenshot({
    animations: "disabled",
    path: "output/playwright/premium-landing-tablet.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.screenshot({
    animations: "disabled",
    path: "output/playwright/premium-landing-mobile.png",
    fullPage: true,
  });
});

test("landing navigation, FAQ and sign-in remain keyboard accessible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto("/");
  await expect(page.locator(".saas-site")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Sample week", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await page
    .getByRole("navigation", { name: "Website navigation" })
    .getByRole("link", { name: "Questions" })
    .click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  const question = page.locator(".saas-faq summary").first();
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".saas-faq details").first()).toHaveAttribute(
    "open",
    "",
  );
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeFocused();
});

test("the HTML entry point opens the planner and offers local setup from sign-in", async ({
  page,
}) => {
  await page.goto("/index.html");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Your syllabus",
  );
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("button", { name: "Continue locally" }).click();
  await expect(
    page.getByRole("textbox", { name: "Subject 1 name" }),
  ).toBeVisible();
  await expect(page.locator(".setup-steps [aria-current=step]")).toContainText(
    "Subjects",
  );
});

test("premium entrances finish and live reduced motion keeps content visible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".saas-hero h1")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".saas-hero h1")
        .evaluate((element) => Number(getComputedStyle(element).opacity)),
    )
    .toBe(1);
  await page.locator(".saas-workflow").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator(".saas-workflow")
        .evaluate((element) => Number(getComputedStyle(element).opacity)),
    )
    .toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page
    .getByRole("button", { name: "Explore the dashboard", exact: true })
    .click();
  await expect(page.locator(".dashboard-page")).toBeVisible();
  expect(
    await page
      .locator(".dashboard-focus-card")
      .evaluate((element) => getComputedStyle(element).animationName),
  ).toBe("none");
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBeTruthy();
  }
});

test("reduced motion keeps navigation and dialogs usable on a small phone", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the dashboard", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(
    await page
      .locator(".workspace-page-transition")
      .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration)),
  ).toBeLessThan(0.001);
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Study Planner", exact: true })
    .click();
  await page.getByRole("button", { name: "Add session", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("button", { name: "Close dialog", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.screenshot({
    animations: "disabled",
    path: "output/playwright/premium-workspace-mobile.png",
    fullPage: true,
  });
});
