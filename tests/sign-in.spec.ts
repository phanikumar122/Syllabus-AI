import { test, expect } from "@playwright/test";

test("landing sign-in exposes both providers on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Continue with GitHub" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await dialog.getByRole("button", { name: "Close sign-in dialog" }).click();
  await expect(dialog).not.toBeVisible();
});

for (const provider of ["Google", "GitHub"]) {
  test(`chooses ${provider} and blocks competing sign-in attempts`, async ({
    page,
  }) => {
    await page.goto("/tests/fixtures/sign-in.html");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog
      .getByRole("button", { name: `Continue with ${provider}` })
      .click();
    await expect(page.getByLabel("Chosen provider")).toHaveText(
      provider.toLowerCase(),
    );
    await expect(
      dialog.getByRole("button", { name: "Continue with Google" }),
    ).toBeDisabled();
    await expect(
      dialog.getByRole("button", { name: "Continue with GitHub" }),
    ).toBeDisabled();
    await expect(dialog.getByRole("status")).toContainText("Connecting");
  });
}

test("unconfigured sign-in explains setup and allows keyboard dismissal", async ({
  page,
}) => {
  await page.goto("/tests/fixtures/sign-in.html?unconfigured");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("button", { name: "Continue with GitHub" }),
  ).toBeDisabled();
  await expect(
    dialog.getByRole("button", { name: "Continue with Google" }),
  ).toBeDisabled();
  await expect(dialog).toContainText("Firebase");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
});
