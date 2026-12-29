/** The slides at the top of the home page: they move sideways, start again, stop when asked and work without a mouse. */
import type { Page } from "playwright";
import type { Check } from "./catalog";

export async function hero(p: Page, app: string, check: Check) {
  const c = await p
      .context()
      .browser()!
      .newContext({ viewport: { width: 1280, height: 900 } }),
    g = await c.newPage(),
    box = g.getByRole("region", { name: "Our collections" }),
    now = () => g.locator(".s-slide.on").getAttribute("aria-label"),
    at = (n: number) => g.locator(`.s-slide.on[aria-label^="${n} of 5"]`).waitFor({ timeout: 9000 }),
    left = (n: number) =>
      g
        .locator(".s-slide")
        .nth(n)
        .evaluate((x) => Math.round(x.getBoundingClientRect().left)),
    top = (n: number) =>
      g
        .locator(".s-slide")
        .nth(n)
        .evaluate((x) => Math.round(x.getBoundingClientRect().top)),
    settled = () => g.waitForTimeout(1900);
  await g.goto(app);
  check(
    "hero: five slides stand side by side",
    (await g.locator(".s-slide").count()) === 5 && (await top(0)) === (await top(1)),
  );
  check("hero: the next slide waits at the right", (await left(0)) === 0 && (await left(1)) >= 1200, await left(1));
  await box.getByRole("button", { name: "Next slide" }).click();
  await g.waitForTimeout(350);
  const [out, into] = [await left(0), await left(1)];
  check("hero: the old slide leaves to the left while the new one comes in", out < 0 && into > 0 && into < 1280, [
    out,
    into,
  ]);
  await at(2);
  for (let n = 3; n <= 5; n++) {
    await box.getByRole("button", { name: "Next slide" }).click();
    await at(n);
  }
  await settled();
  await box.getByRole("button", { name: "Next slide" }).click();
  await g.waitForTimeout(350);
  check("hero: after the last slide the first one comes from the right", (await left(0)) > 0 && (await left(4)) < 0);
  await at(1);
  await settled();
  // The pointer is on the arrows, so nothing may move. Away from the hero the next slide comes by itself.
  await g.waitForTimeout(5500);
  check("hero: it waits while the pointer is over it", (await now())?.startsWith("1 of 5"), await now());
  await g.mouse.move(640, 5);
  await at(2);
  check("hero: the next slide comes by itself", true);
  await box.getByRole("button", { name: "Pause the slides" }).click();
  await g.mouse.move(640, 5);
  await g.waitForTimeout(8000);
  check("hero: the pause button stops it", (await now())?.startsWith("2 of 5"), await now());
  await box.getByRole("button", { name: "Play the slides" }).focus();
  await g.keyboard.press("ArrowRight");
  await at(3);
  await g.keyboard.press("ArrowLeft");
  await at(2);
  check("hero: the arrow keys work", true);
  check(
    "hero: only the slide in view can be reached",
    await g.locator(".s-slide").evaluateAll((all) => all.filter((x) => !(x as HTMLElement).inert).length === 1),
  );
  check(
    "hero: every button leads to a page",
    await g.locator(".s-slide a").evaluateAll(async (all) => {
      const found = await Promise.all((all as HTMLAnchorElement[]).map((a) => fetch(a.href).then((r) => r.ok)));
      return found.length === 5 && found.every(Boolean);
    }),
  );
  await c.close();
  // A phone: a swipe. And a device that asked for less movement.
  const phone = await p
      .context()
      .browser()!
      .newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }),
    m = await phone.newPage();
  await m.goto(app);
  await m.locator(".s-slide.on .btn").waitFor();
  check(
    "hero: heading and button are in view on a phone",
    await m.locator(".s-slide.on .btn").evaluate((x) => x.getBoundingClientRect().bottom <= innerHeight),
  );
  const touch = await phone.newCDPSession(m),
    finger = (type: "touchStart" | "touchMove" | "touchEnd", x: number) =>
      touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: 380 }] });
  await finger("touchStart", 330);
  for (let x = 300; x >= 60; x -= 30) await finger("touchMove", x);
  await finger("touchEnd", 60);
  await m.locator('.s-slide.on[aria-label^="2 of 5"]').waitFor({ timeout: 5000 });
  check("hero: a swipe brings the next slide", true);
  await phone.close();
  const calm = await p.context().browser()!.newContext({ reducedMotion: "reduce" }),
    q = await calm.newPage();
  await q.goto(app);
  await q.waitForTimeout(8000);
  check(
    "hero: it stands still for people who asked for less movement",
    (await q.locator(".s-slide.on").getAttribute("aria-label"))?.startsWith("1 of 5"),
  );
  await calm.close();
}

/** The header, and the coming pieces with their zoom and colors, in a shop without products. */
export async function look(p: Page, app: string, check: Check) {
  const c = await p
      .context()
      .browser()!
      .newContext({ viewport: { width: 1280, height: 850 } }),
    g = await c.newPage();
  await g.goto(app);
  const nav = g.locator(".s-nav"),
    menu = nav.locator("details", { hasText: "Divine Essentials" }),
    line = () =>
      nav.locator(".s-links > a", { hasText: "Festive Gifts" }).evaluate(async (a) => {
        await Promise.all(a.getAnimations({ subtree: true }).map((x) => x.finished));
        return getComputedStyle(a.querySelector("span")!, "::before").transform;
      });
  await g.locator(".s-hero").waitFor();
  await g.waitForTimeout(1500);
  check("header: no line below an item at rest", (await line()).startsWith("matrix(0"));
  await nav.getByRole("link", { name: "Festive Gifts" }).hover();
  check("header: a gold line grows under the pointer", (await line()) === "matrix(1, 0, 0, 1, 0, 0)");
  await menu.locator("summary").hover();
  check("header: the menu opens under the pointer", await menu.getByRole("link", { name: "Idols" }).isVisible());
  await menu.locator("summary").click();
  check(
    "header: a click does not close what the pointer opened",
    await menu.evaluate((d) => (d as HTMLDetailsElement).open),
  );
  await g.mouse.move(640, 800);
  await menu.getByRole("link", { name: "Idols" }).waitFor({ state: "hidden" });
  check("header: it closes when the pointer leaves", true);
  check(
    "home: coming pieces say Coming soon and cannot be bought",
    (await g.locator(".s-card .s-state.soon").count()) > 10 && !(await g.getByRole("button", { name: /^Add/ }).count()),
  );
  const wide: number[] = [];
  for (const width of [320, 390, 768, 1000, 1025, 1159, 1160, 1175, 1220, 1920]) {
    await g.setViewportSize({ width, height: 850 });
    await g.waitForTimeout(150);
    const ends = await g.locator(".s-nav .s-links").evaluate((x) => {
      const r = x.getBoundingClientRect(),
        all = [...x.children].map((c) => c.getBoundingClientRect());
      return r.width
        ? Math.min(...all.map((c) => c.left)) >= 0 && Math.max(...all.map((c) => c.right)) <= innerWidth
        : true;
    });
    if (!ends || (await g.evaluate(() => document.documentElement.scrollWidth > innerWidth))) wide.push(width);
  }
  check(`header: it fits every width${wide.length ? `, but not ${wide}` : ""}`, !wide.length);
  await g.setViewportSize({ width: 1280, height: 850 });
  await g.goto(`${app}/products/kanchipuram-heritage-saree`);
  const photo = g.locator(".s-lens"),
    src = () => photo.locator("img").first().getAttribute("src");
  await photo.waitFor();
  await g.waitForTimeout(1000);
  const first = await src();
  await g.locator(".s-option label", { hasText: "Emerald" }).click();
  await g.waitForTimeout(700);
  check(
    "product: another color shows another picture",
    first !== (await src()) && !!(await src())?.includes("emerald"),
  );
  await photo.hover();
  await g.waitForTimeout(600);
  check(
    "product: the picture grows under the pointer",
    (
      await photo
        .locator("img")
        .first()
        .evaluate((i) => getComputedStyle(i).transform)
    ).startsWith("matrix(2.4"),
  );
  check("product: a coming piece has no bag button", !(await g.getByRole("button", { name: /bag/i }).count()));
  await c.close();
}
