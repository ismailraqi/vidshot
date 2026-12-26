import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

for (const viewport of [
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "desktop", width: 1440, height: 1000 },
]) {
  test(`${viewport.name}: layout, images, FAQs, navigation`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400)
        errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Browse. Watch. Organize.", level: 1 }),
    ).toBeVisible();
    await expect(
      page.getByText("Coming soon on the App Store").first(),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator(".feature-card")).toHaveCount(6);
    await expect(page.locator('img[src*="saved"], img[src*="vault"], .screenshot-gallery')).toHaveCount(0);
    await expect(page.getByText("Website video, audio, and image saving and video imports are not offered.")).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
    });
    await page.evaluate(() => document.fonts.ready);
    await mkdir("reports", { recursive: true });
    await page.screenshot({
      path: `reports/${viewport.name}.png`,
      fullPage: true,
    });
    await page
      .locator("summary")
      .filter({ hasText: "Can I watch without an internet connection?" })
      .click();
    await expect(
      page.getByText("See the existing-file playback guide."),
    ).toBeVisible();
    await page.getByText("See the existing-file playback guide.").click();
    await expect(
      page.getByRole("heading", {
        name: "How to play existing videos",
        exact: true,
      }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("keyboard access, placeholders, guide links and 404", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  const faq = page
    .locator("details")
    .filter({ hasText: "Can I watch without an internet connection?" });
  await faq.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(faq).toHaveAttribute("open", "");
  await page.goto("/guides/");
  for (const slug of [
    "save-supported-videos",
    "watch-offline",
    "organize-downloads",
  ]) {
    await page.locator(`a[href="/guides/${slug}/"]`).click();
    await expect(page.locator("h1")).toBeVisible();
    await page.getByRole("link", { name: "← All guides" }).click();
  }
  for (const path of ["support"]) {
    await page.goto(`/${path}/`);
    if (process.env.SUPPORT_EMAIL?.trim()) {
      await expect(page.getByText("Placeholder — publication pending")).toHaveCount(0);
      await expect(page.locator(`a[href="mailto:${process.env.SUPPORT_EMAIL.trim()}"]`)).toBeVisible();
    } else {
      await expect(page.getByText("Placeholder — publication pending")).toBeVisible();
    }
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, follow",
    );
  }
  const response = await page.goto("/a-page-that-does-not-exist/");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "This one isn’t in the library." }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Back to VidShot/ }).click();
  await expect(page.locator("h1")).toHaveText("Browse. Watch.Organize.");
});

for (const viewport of [
  { name: "phone", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 1000 },
]) {
  for (const policy of [
    { path: "privacy", title: "Privacy policy" },
    { path: "terms", title: "Terms of service" },
  ]) {
    test(`${viewport.name}: ${policy.title} navigation and contents`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      await page
        .getByRole("navigation", { name: "Footer navigation" })
        .locator(`a[href="/${policy.path}/"]`)
        .click();
      await expect(
        page.getByRole("heading", { name: policy.title, exact: true }),
      ).toBeVisible();
      const hasContact = Boolean(process.env.SUPPORT_EMAIL?.trim());
      if (hasContact) {
        await expect(page.getByText("Pre-launch policy — contact details pending")).toHaveCount(0);
      } else {
        await expect(page.getByText("Pre-launch policy — contact details pending")).toBeVisible();
      }
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        process.env.VERCEL_ENV === "production" && hasContact ? "index, follow" : "noindex, follow",
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const contents = page.getByRole("navigation", {
        name: `${policy.title} contents`,
      });
      const targets = await contents
        .locator("a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
      for (const target of targets) {
        expect(target).toMatch(/^#[a-z-]+$/);
        await expect(page.locator(target!)).toHaveCount(1);
      }
      await page.evaluate(() => document.fonts.ready);
      await mkdir("reports", { recursive: true });
      await page.screenshot({
        path: `reports/${policy.path}-${viewport.name}.png`,
      });
      await contents.screenshot({
        path: `reports/${policy.path}-${viewport.name}-contents.png`,
      });
      await contents.locator('a[href="#contact"]').focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("#contact h2")).toBeInViewport();
      if (hasContact) {
        await expect(page.locator("#contact").locator(`a[href="mailto:${process.env.SUPPORT_EMAIL!.trim()}"]`)).toBeVisible();
      } else {
        await page.locator("#contact").getByRole("link", { name: "support page" }).click();
        await expect(page.getByRole("heading", { name: "Support", exact: true })).toBeVisible();
      }
    });
  }
}
