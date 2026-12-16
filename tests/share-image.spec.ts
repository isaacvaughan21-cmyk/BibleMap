import { expect, test } from "@playwright/test";

/** The share card honours the paper and text-colour choices. */
test("share image: transparent paper and text colour", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "hodos.account",
      JSON.stringify({
        email: "ci@hodos.test",
        guest: false,
        plan: "beta",
        createdAt: 0,
      }),
    );
  });
  await page.goto("/app");
  await page.getByRole("button", { name: "Maybe later" }).click();

  const row = { mapId: "root", createdAt: 1, updatedAt: 1 };
  const map = {
    version: 1,
    exportedAt: "2026-01-01",
    name: "The Word made flesh",
    nodes: [
      {
        ...row,
        id: "a",
        type: "question",
        content: "Who is the Word?",
        position: { x: 0, y: 0 },
      },
      {
        ...row,
        id: "b",
        type: "verse",
        verseRef: "John 1:14",
        verseText:
          "The Word became flesh and made His dwelling among us. We have seen His glory, the glory of the one and only Son from the Father, full of grace and truth.",
        highlights: ["became flesh"],
        position: { x: 380, y: 60 },
      },
    ],
    edges: [{ ...row, id: "e", source: "a", target: "b", kind: "manual" }],
  };
  await page.getByRole("button", { name: "More options" }).click();
  await page.locator('input[type="file"]').setInputFiles({
    name: "map.hodos.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(map)),
  });
  await page.getByRole("button", { name: "Replace" }).click();
  await expect(page.locator(".react-flow__node")).toHaveCount(2);
  const share = page.getByText(/as (an )?image/i).first();
  if (!(await share.isVisible()))
    await page.getByRole("button", { name: "More options" }).click();
  await share.click();
  await page.getByRole("button", { name: /Your map/ }).click();

  /** Corner alpha, and how many pixels are exactly the given colour. */
  const card = page.locator("canvas[role=img]");
  const read = (rgb: number[]) =>
    card.evaluate((el, [r, g, b]) => {
      const c = el as HTMLCanvasElement;
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let hits = 0;
      for (let i = 0; i < d.length; i += 4)
        if (d[i] === r && d[i + 1] === g && d[i + 2] === b && d[i + 3] === 255)
          hits++;
      return { corner: d[3], hits };
    }, rgb);

  expect((await read([22, 32, 43])).corner).toBe(255);
  await page.getByRole("button", { name: /^Transparent/ }).click();
  await expect.poll(async () => (await read([0, 0, 0])).corner).toBe(0);

  await page.getByRole("button", { name: "White text" }).click();
  await expect
    .poll(async () => (await read([255, 255, 255])).hits)
    .toBeGreaterThan(5000);
  if (process.env.SHOTS)
    await page.screenshot({ path: `${process.env.SHOTS}/white.png` });

  await page.getByLabel("Custom text colour").fill("#c2185b");
  await expect
    .poll(async () => (await read([194, 24, 91])).hits)
    .toBeGreaterThan(5000);
  if (process.env.SHOTS) {
    await page.getByRole("button", { name: /^Paper/ }).click();
    await page.screenshot({ path: `${process.env.SHOTS}/custom.png` });
  }
});
