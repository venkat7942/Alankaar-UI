/**
 * The motions that follow the pointer or the scroll. They hang on class names and use no framework, so the website and
 * the Shopify theme run the same file. For people who asked for less movement, only zoom and the menus remain.
 */
export function startEffects(doc: Document = document) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"),
    stop = new AbortController(),
    on = <K extends keyof DocumentEventMap>(kind: K, run: (e: DocumentEventMap[K]) => void, more = {}) =>
      doc.addEventListener(kind, run, { signal: stop.signal, passive: true, ...more }),
    near = (e: Event, what: string) => (e.target instanceof Element ? e.target.closest<HTMLElement>(what) : null),
    place = (box: Element, e: { clientX: number; clientY: number }) => {
      const r = box.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as const;
    };

  // Zoom: the picture grows under the pointer. A finger taps to open and to close it, and moves inside it.
  const zoom = (box: HTMLElement, e: PointerEvent | MouseEvent) => {
    const [x, y] = place(box, e);
    box.style.setProperty("--zx", `${Math.round(x * 100)}%`);
    box.style.setProperty("--zy", `${Math.round(y * 100)}%`);
  };
  on("pointermove", (e) => {
    const box = near(e, ".s-lens");
    if (box && (e.pointerType === "mouse" || box.classList.contains("zoomed"))) {
      zoom(box, e);
      if (e.pointerType === "mouse") box.classList.add("zoomed");
    }
    // Light that follows the pointer over tiles and panels.
    const lit = near(e, ".s-glow");
    if (lit && e.pointerType === "mouse") {
      const r = lit.getBoundingClientRect();
      lit.style.setProperty("--mx", `${Math.round(e.clientX - r.left)}px`);
      lit.style.setProperty("--my", `${Math.round(e.clientY - r.top)}px`);
    }
    // The floating pictures lean a little away from the pointer.
    const hero = near(e, ".s-hero");
    if (hero && !calm.matches && e.pointerType === "mouse") {
      const [x, y] = place(hero, e);
      hero.style.setProperty("--px", (x - 0.5).toFixed(3));
      hero.style.setProperty("--py", (y - 0.5).toFixed(3));
    }
  });
  on("pointerout", (e) => {
    const box = near(e, ".s-lens");
    if (box && e.pointerType === "mouse" && !box.contains(e.relatedTarget as Node | null))
      box.classList.remove("zoomed");
  });
  let touch = false;
  on("pointerdown", (e) => void (touch = e.pointerType !== "mouse"));

  // Petals fly from a button that put something into the bag.
  const petals = (from: Element) => {
    if (calm.matches) return;
    const r = from.getBoundingClientRect(),
      home = from.closest("dialog") ?? doc.body;
    for (let i = 0; i < 14; i++) {
      const p = doc.createElement("i"),
        turn = (Math.PI * 2 * i) / 14 + 0.2,
        far = 60 + ((i * 37) % 50);
      p.className = "s-petal";
      p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${["#e9b949", "#a5173c", "#f3d27c"][i % 3]}`;
      home.append(p);
      p.animate(
        [
          { transform: "translate(-50%,-50%) scale(.6)", opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(turn) * far}px),calc(-50% + ${Math.sin(turn) * far - 20}px)) rotate(${120 + i * 40}deg)`,
            opacity: 1,
            offset: 0.55,
          },
          {
            transform: `translate(calc(-50% + ${Math.cos(turn) * far * 1.15}px),calc(-50% + ${Math.sin(turn) * far + 70}px)) rotate(${260 + i * 40}deg)`,
            opacity: 0,
          },
        ],
        { duration: 1000 + (i % 4) * 90, easing: "cubic-bezier(.16,1,.3,1)" },
      ).onfinish = () => p.remove();
    }
  };
  doc.addEventListener("alankar:added", (e) => e.target instanceof Element && petals(e.target), {
    signal: stop.signal,
  });

  // The menu opens under the pointer. A click keeps it open, and the keyboard works as with any details element.
  let wait = 0;
  const open = (d: HTMLDetailsElement | null) =>
    doc.querySelectorAll<HTMLDetailsElement>(".s-nav details[open]").forEach((x) => x !== d && (x.open = false));
  on("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const d = near(e, ".s-nav details") as HTMLDetailsElement | null,
      nav = near(e, ".s-nav");
    if (d) {
      clearTimeout(wait);
      if (d.open) return;
      open(d);
      d.open = true;
      d.dataset.hover = "1";
    } else if (nav) open(null);
  });
  on("pointerout", (e) => {
    const nav = near(e, ".s-nav");
    if (!nav || e.pointerType !== "mouse" || nav.contains(e.relatedTarget as Node | null)) return;
    clearTimeout(wait);
    wait = window.setTimeout(() => open(null), 180);
  });
  doc.addEventListener(
    "click",
    (e) => {
      const d = near(e, ".s-nav summary")?.parentElement as HTMLDetailsElement | undefined;
      // The pointer has opened it already, so the first click must not close it.
      if (d?.dataset.hover && e.detail > 0) {
        e.preventDefault();
        delete d.dataset.hover;
      }
      const box = near(e, ".s-lens");
      if (box && touch) {
        zoom(box, e);
        box.classList.toggle("zoomed");
      }
    },
    { signal: stop.signal },
  );
  doc.addEventListener(
    "toggle",
    (e) => e.target instanceof HTMLElement && !(e.target as HTMLDetailsElement).open && delete e.target.dataset.hover,
    {
      capture: true,
      signal: stop.signal,
    },
  );

  // Tiles fly in and snap into place, once, when they come into view. What is in view already never moves.
  const seen = new IntersectionObserver(
      (all) =>
        all.forEach((x) => {
          if (!x.isIntersecting) return;
          x.target.classList.replace("waits", "comes");
          seen.unobserve(x.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    ),
    watch = () =>
      doc.querySelectorAll<HTMLElement>(".s-snap:not(.waits, .comes, .stays)").forEach((x) => {
        if (calm.matches || x.getBoundingClientRect().top < innerHeight) return x.classList.add("stays");
        x.classList.add("waits");
        seen.observe(x);
      }),
    fresh = new MutationObserver(watch);
  watch();
  fresh.observe(doc.body, { childList: true, subtree: true });
  return () => {
    stop.abort();
    seen.disconnect();
    fresh.disconnect();
    doc.querySelectorAll(".s-snap.waits").forEach((x) => x.classList.replace("waits", "stays"));
  };
}
