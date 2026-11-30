import { test, expect } from "@playwright/test";

const mark = (page, id: string) =>
  page.locator(`mark[data-flag-ids~="${id}"]`).first();

test("zoom path: portfolio → contract → first clause", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("list").getByRole("link").first().click();

  await expect(page).toHaveURL(/\/c\/c\d{3}$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Start with the first flag" }).click();
  await expect(page).toHaveURL(/flag=c\d{3}-f001/);
  await expect(page.getByText(/^Flag 1 of \d+$/)).toBeVisible();
});

test("keyboard: n moves through flags and focuses the highlight", async ({
  page,
}) => {
  await page.goto("/c/c187");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();

  for (let i = 0; i < 3; i++) await page.keyboard.press("n");

  await expect(page).toHaveURL(/flag=c187-f003/);
  await expect(mark(page, "c187-f003")).toBeFocused();
  await expect(page.locator('[aria-live="polite"].sr-only')).toHaveText(
    /Flag 3 of 13: Exclusivity/,
  );

  await page.keyboard.press("Escape");
  await expect(page).not.toHaveURL(/flag=/);
});

test("deep link scrolls to a clause far down the contract", async ({
  page,
}) => {
  await page.goto("/c/c443?flag=c443-f005"); // paragraph 664 of 1,605
  await expect(mark(page, "c443-f005")).toBeInViewport();
  await expect(page.getByText(/^Flag 5 of 10$/)).toBeVisible();
});
