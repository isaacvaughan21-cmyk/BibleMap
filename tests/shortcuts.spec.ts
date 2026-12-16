import { expect, test, type Page } from "@playwright/test";

/** Text formatting and bubble clipboard, driven with real key presses. */

const node = (page: Page, text: string) =>
  page.locator(".react-flow__node", { hasText: text });

async function addNote(page: Page, x: number, y: number) {
  await page.mouse.dblclick(x, y);
  await page.getByRole("menuitem", { name: /Note/ }).click();
  await expect(page.locator(".node-editor")).toBeFocused();
}

/** Click bare canvas — drops the selection and closes any editor. */
const clickAway = (page: Page) => page.mouse.click(150, 700);

test.beforeEach(async ({ page }) => {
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
  await expect(page.getByText("Double-click anywhere to begin")).toBeVisible();
  // The guided tour greets a first visit; these tests aren't about it.
  await page.getByRole("button", { name: "Maybe later" }).click();
});

test("bold, italic and underline survive autocorrect and a reload", async ({
  page,
}) => {
  await addNote(page, 400, 400);
  // "teh" is corrected at commit and before it; the marks must stay put.
  await page.keyboard.type("teh word ");
  await page.keyboard.press("Control+b");
  await page.keyboard.type("became");
  await page.keyboard.press("Control+b");
  await page.keyboard.type(" flesh ");
  await page.keyboard.press("Control+u");
  await page.keyboard.type("alot");
  await page.keyboard.press("Control+u");
  await page.keyboard.press("Control+i");
  await page.keyboard.type(" upright");
  await page.keyboard.press("Escape");

  const check = async () => {
    const n = node(page, "The word became flesh a lot upright");
    await expect(n).toBeVisible();
    await expect(n.locator(".font-bold")).toHaveText("became");
    await expect(n.locator(".underline")).toHaveText("a lot");
    await expect(n.locator(".not-italic")).toHaveText(" upright");
  };
  await check();
  await page.waitForTimeout(900);
  await page.reload();
  await check();
});

test("editor keeps line breaks, undo and the autocorrect escape hatch", async ({
  page,
}) => {
  await addNote(page, 400, 400);
  const editor = page.locator(".node-editor");
  await page.keyboard.type("teh ");
  await expect(editor).toHaveText("The ", { useInnerText: true });
  await page.keyboard.press("Backspace");
  expect(await editor.evaluate((e) => e.textContent)).toMatch(/^teh\s$/);
  await page.keyboard.press("End");
  await page.keyboard.type("one");
  await page.keyboard.press("Enter");
  await page.keyboard.type("two");
  expect(await editor.evaluate((e) => (e as HTMLElement).innerText)).toContain(
    "one\ntwo",
  );
  await page.keyboard.press("Control+z");
  expect(await editor.evaluate((e) => e.textContent)).not.toContain("two");
});

test("copy, paste, cut, duplicate and whole-bubble bold", async ({ page }) => {
  await addNote(page, 400, 400);
  await page.keyboard.type("Alpha");
  // Caret in the editor, nothing highlighted: copy means the whole bubble.
  await page.keyboard.press("Control+c");
  await expect(page.locator(".node-editor")).toHaveCount(0);
  await page.keyboard.press("Control+v");
  await expect(node(page, "Alpha")).toHaveCount(2);
  await page.keyboard.press("Control+v");
  await expect(node(page, "Alpha")).toHaveCount(3);
  await page.keyboard.press("Control+z");
  await expect(node(page, "Alpha")).toHaveCount(2);

  await page.keyboard.press("Control+a");
  await page.keyboard.press("Control+b");
  await expect(page.locator(".react-flow__node .font-bold")).toHaveCount(2);
  await page.keyboard.press("Control+b");
  await expect(page.locator(".react-flow__node .font-bold")).toHaveCount(0);

  await page.keyboard.press("Control+d");
  await expect(node(page, "Alpha")).toHaveCount(4);
  await page.keyboard.press("Control+x");
  await expect(node(page, "Alpha")).toHaveCount(2);
  await page.mouse.move(800, 300);
  await page.keyboard.press("Control+v");
  await expect(node(page, "Alpha")).toHaveCount(4);

  await page.waitForTimeout(900);
  await page.reload();
  await expect(node(page, "Alpha")).toHaveCount(4);
});

test("highlighted words copy as words, and paste into an editor as text", async ({
  page,
}) => {
  await addNote(page, 400, 400);
  await page.keyboard.type("Grace");
  await page.keyboard.press("Control+a");
  await page.keyboard.press("Control+c");
  await page.keyboard.press("End");
  await page.keyboard.press("Control+v");
  await page.keyboard.press("Escape");
  await expect(node(page, "GraceGrace")).toHaveCount(1);
  await clickAway(page);
  await page.keyboard.press("Control+v"); // text alone never makes a bubble
  await expect(page.locator(".react-flow__node")).toHaveCount(1);
});
