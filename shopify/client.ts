import EmblaCarousel from "embla-carousel";
import { startEffects } from "../apps/web/src/components/shop/motion";

/** The behavior of the Shopify theme. Zoom, menu, floating pictures and petals are the website's own file. */
const all = <T extends Element = HTMLElement>(what: string, root: ParentNode = document) => [
    ...root.querySelectorAll<T>(what),
  ],
  quick = () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  hit = (e: Event, what: string) => (e.target instanceof Element ? e.target.closest<HTMLElement>(what) : null),
  added = (from: Element) => from.dispatchEvent(new CustomEvent("alankar:added", { bubbles: true })),
  page = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(String(r.status));
    return new DOMParser().parseFromString(await r.text(), "text/html");
  };

function hero(root: HTMLElement) {
  if (root.dataset.ready) return;
  root.dataset.ready = "1";
  const slides = all(".s-slide", root),
    dots = all(".s-dot", root),
    stop = root.querySelector<HTMLElement>(".s-stop")!,
    track = root.querySelector(".s-track")!,
    embla = EmblaCarousel(root.querySelector<HTMLElement>(".s-view")!, { loop: true, duration: 55 });
  let [stopped, over, inside] = [false, false, false];
  const rest = () => {
      const still = stopped || over || inside;
      root.classList.toggle("still", still);
      track.setAttribute("aria-live", still ? "polite" : "off");
      stop.setAttribute("aria-label", stopped ? "Play the slides" : "Pause the slides");
      stop.querySelector("path")!.setAttribute("d", stopped ? "M8 5v14l11-7z" : "M8 5v14M16 5v14");
    },
    chosen = () => {
      const now = embla.selectedScrollSnap();
      slides.forEach((s, i) => {
        s.classList.toggle("on", i === now);
        s.toggleAttribute("inert", i !== now);
      });
      dots.forEach((d, i) => {
        d.toggleAttribute("aria-current", i === now);
        // The gold bar of the current slide is the clock.
        const bar = d.firstElementChild!;
        if (i !== now) bar.replaceChildren();
        else if (!bar.firstChild) {
          const clock = document.createElement("i");
          clock.addEventListener("animationend", () => embla.scrollNext(quick()));
          bar.append(clock);
        }
      });
    },
    shift = () => {
      const { left, width } = root.getBoundingClientRect(),
        places = slides.map((n) => (n.getBoundingClientRect().left - left) / (width || 1));
      slides.forEach((n, i) => n.style.setProperty("--shift", String(Math.max(-1, Math.min(1, places[i]!)))));
    };
  all("[data-back]", root).forEach((b) => b.addEventListener("click", () => embla.scrollPrev(quick())));
  all("[data-next]", root).forEach((b) => b.addEventListener("click", () => embla.scrollNext(quick())));
  dots.forEach((d, i) => {
    d.firstElementChild!.replaceChildren();
    d.addEventListener("click", () => embla.scrollTo(i, quick()));
  });
  stop.addEventListener("click", () => {
    stopped = !stopped;
    if (!stopped) over = inside = false;
    rest();
  });
  root.addEventListener("pointerenter", (e) => {
    over = e.pointerType === "mouse";
    rest();
  });
  root.addEventListener("pointerleave", () => {
    over = false;
    rest();
  });
  root.addEventListener("focusin", (e) => {
    inside ||= (e.target as Element).matches(":focus-visible");
    rest();
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) inside = false;
    rest();
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") embla.scrollNext(quick());
    if (e.key === "ArrowLeft") embla.scrollPrev(quick());
  });
  embla.on("select", chosen).on("reInit", chosen).on("scroll", shift).on("reInit", shift);
  chosen();
}

/* The wishlist of this browser, by the address of the product. */
const KEY = "alankaar-wishlist";
let memory: string[] = [];
const wishes = (): string[] => {
    try {
      const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
    } catch {
      return memory;
    }
  },
  count = (link: Element | null, word: string, n: number) => {
    if (!link) return;
    link.setAttribute("aria-label", `${word} (${n})`);
    link.querySelector("b")?.remove();
    if (!n) return;
    const b = document.createElement("b");
    b.ariaHidden = "true";
    b.textContent = String(n);
    link.append(b);
  },
  hearts = () => {
    const list = wishes(),
      link = document.querySelector("[data-wishlist]");
    if (link?.getAttribute("aria-label") !== `Wishlist (${list.length})`) count(link, "Wishlist", list.length);
    all("[data-wish]").forEach((b) => {
      const on = list.includes(b.dataset.wish!),
        words = b.querySelector("[data-words]");
      b.setAttribute("aria-pressed", String(on));
      if (words) words.textContent = on ? "In your wishlist" : "Save to wishlist";
      else
        b.setAttribute("aria-label", `${on ? "Remove" : "Save"} ${b.dataset.name} ${on ? "from" : "to"} your wishlist`);
    });
  };
async function kept(box: HTMLElement) {
  const list = wishes(),
    said = box.querySelector("[role=status]")!;
  if (!list.length) {
    said.remove();
    box.querySelector<HTMLElement>(".s-none")!.hidden = false;
    return;
  }
  const cards = await Promise.all(
    list.map((h) =>
      page(`/products/${encodeURIComponent(h)}?section_id=card`).then(
        (d) => d.querySelector(".s-card"),
        () => null,
      ),
    ),
  );
  const found = cards.filter((x) => x !== null);
  box.querySelector(".s-cards")!.append(...found);
  said.textContent =
    found.length < list.length ? `${list.length - found.length} you saved can no longer be bought here.` : "";
  hearts();
}

/* The bag */
const recount = async () => {
    const r = await fetch("/cart.js");
    if (r.ok)
      count(document.querySelector("[data-bag]"), "Bag", ((await r.json()) as { item_count: number }).item_count);
  },
  add = async (id: string, quantity: string) => {
    const r = await fetch("/cart/add.js", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ items: [{ id: Number(id), quantity: Math.max(1, Number(quantity) || 1) }] }),
      }),
      answer = (await r.json()) as { description?: string };
    if (!r.ok) return answer.description || "That did not work. Please try again.";
    void recount();
    return "";
  };
async function line(button: HTMLElement) {
  const box = document.querySelector("[data-cart]")!;
  box.setAttribute("aria-busy", "true");
  let wrong = "That did not work. Please try again.";
  try {
    const r = await fetch("/cart/change.js", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ id: button.dataset.line, quantity: Number(button.dataset.to) }),
    });
    wrong = r.ok ? "" : (((await r.json()) as { description?: string }).description ?? wrong);
    const fresh = (await page("/cart?section_id=main-cart")).querySelector("[data-cart]");
    if (fresh) box.replaceChildren(...fresh.childNodes);
    void recount();
  } catch {
    /* The message below says it. */
  }
  box.removeAttribute("aria-busy");
  const said = box.querySelector("[data-said]");
  if (said) said.textContent = wrong;
}

/* One product: another choice changes picture, price, stock and code. */
type Variant = {
  id: number;
  options: string[];
  can: boolean;
  sku: string;
  image: number | null;
  cost: string;
  state: string;
};
function shoot(box: Element, thumb: HTMLElement) {
  const photo = box.querySelector<HTMLElement>(".s-photo")!,
    old = photo.querySelector("img");
  if (!old || thumb.getAttribute("aria-pressed") === "true") return;
  all(".s-thumbs button", box).forEach((b) => b.setAttribute("aria-pressed", String(b === thumb)));
  const next = new Image();
  next.src = thumb.dataset.photo!;
  next.alt = thumb.dataset.alt ?? "";
  next.width = old.width;
  next.height = old.height;
  // The last photo stays below while the next one is drawn over it.
  photo.style.backgroundImage = `url("${old.currentSrc || old.src}")`;
  old.replaceWith(next);
}
function choose(box: HTMLElement, input: HTMLInputElement) {
  const variants = JSON.parse(box.querySelector("[data-variants]")!.textContent!) as Variant[],
    at = Number(input.dataset.option) - 1,
    wanted = all<HTMLInputElement>("[data-option]:checked", box).map((x) => x.value),
    v =
      variants.find((x) => x.options.every((o, i) => o === wanted[i])) ??
      variants.find((x) => x.options[at] === input.value && x.can) ??
      variants.find((x) => x.options[at] === input.value);
  if (!v) return;
  all<HTMLInputElement>("[data-option]", box).forEach(
    (x) => (x.checked = v.options[Number(x.dataset.option) - 1] === x.value),
  );
  all("[data-chosen]", box).forEach((x, i) => (x.textContent = v.options[i] ?? ""));
  box.querySelector<HTMLInputElement>("[name=id]")!.value = String(v.id);
  box.querySelector("[data-cost]")!.innerHTML = v.cost;
  box.querySelector("[data-state]")!.innerHTML = v.state;
  const code = box.querySelector("[data-sku]"),
    buy = box.querySelector<HTMLElement>("[data-buy]"),
    thumb = v.image && box.querySelector<HTMLElement>(`[data-id="${v.image}"]`);
  if (code) code.textContent = v.sku;
  if (buy) buy.hidden = !v.can;
  if (thumb) shoot(box, thumb);
  if (!box.closest("dialog")) history.replaceState(null, "", `${location.pathname}?variant=${v.id}`);
}

function ready() {
  startEffects();
  all("[data-hero]").forEach(hero);
  all("[data-kept]").forEach((b) => void kept(b));
  hearts();
}
document.addEventListener("shopify:section:load", () => {
  all("[data-hero]").forEach(hero);
  hearts();
});
addEventListener("storage", (e) => e.key === KEY && hearts());
const look = () => document.querySelector<HTMLDialogElement>(".s-look")!;
document.addEventListener("click", (e) => {
  const on = (what: string, run: (x: HTMLElement) => void) => {
    const x = hit(e, what);
    if (x) run(x);
  };
  // Only one list of the menu is open at a time.
  all<HTMLDetailsElement>(".s-links details[open]").forEach((d) => !d.contains(e.target as Node) && (d.open = false));
  on("[data-ticker]", (b) => {
    const still = b.parentElement!.classList.toggle("still");
    b.setAttribute("aria-pressed", String(still));
    b.firstElementChild!.textContent = still ? "▶" : "❚❚";
  });
  on("[data-drawer]", () => document.querySelector<HTMLDialogElement>(".s-drawer")!.showModal());
  on("[data-close]", (b) => b.closest("dialog")!.close());
  on(".s-toggle", (b) => {
    const open = document.getElementById("Filters")!.classList.toggle("open");
    b.setAttribute("aria-expanded", String(open));
  });
  on("[data-wish]", (b) => {
    const list = wishes(),
      h = b.dataset.wish!;
    memory = (list.includes(h) ? list.filter((x) => x !== h) : [h, ...list]).slice(0, 60);
    try {
      localStorage.setItem(KEY, JSON.stringify(memory));
    } catch {
      /* Private windows may refuse. The list then lasts until the page is left. */
    }
    hearts();
  });
  on("[data-line]", (b) => void line(b));
  on("[data-photo]", (b) => shoot(b.closest("[data-product]")!, b));
  on("[data-add]", (b) => {
    const said = b.nextElementSibling!;
    void add(b.dataset.add!, "1").then(
      (wrong) => {
        said.textContent = wrong || "Added to your bag";
        if (!wrong) {
          b.classList.add("did");
          added(b);
        }
      },
      () => (said.textContent = "No connection. Please try again."),
    );
  });
  on("[data-quick]", (b) => {
    const d = look(),
      box = d.firstElementChild!;
    d.setAttribute("aria-label", b.dataset.name!);
    box.innerHTML =
      '<div class="row between"><a>Open the full page</a><button type="button" class="btn plain" data-close>Close</button></div><p role="status">Loading</p>';
    box.querySelector("a")!.href = b.dataset.quick!;
    d.showModal();
    page(`${b.dataset.quick!.split("?")[0]}?section_id=quick`).then(
      (p) => {
        box.querySelector("[role=status]")?.replaceWith(p.querySelector("[data-product]")!);
        hearts();
      },
      () => (box.querySelector("[role=status]")!.textContent = "This did not open. Use the link to the full page."),
    );
  });
  if (e.target === look()) look().close();
});
document.addEventListener("keydown", (e) => {
  const d = e.key === "Escape" && document.querySelector<HTMLDetailsElement>(".s-links details[open]");
  if (!d) return;
  e.preventDefault();
  d.open = false;
  d.querySelector("summary")!.focus();
});
document.addEventListener("change", (e) => {
  const x = e.target as HTMLInputElement,
    box = x.closest<HTMLElement>("[data-product]");
  if (box && x.dataset.option) choose(box, x);
  if (x.matches("[data-filters] :is([type=checkbox], select)")) x.form!.requestSubmit();
});
document.addEventListener("submit", (e) => {
  const form = e.target as HTMLFormElement,
    box = form.closest("[data-product]");
  if (form.matches("[data-filters]"))
    all<HTMLInputElement>("input:not([type=checkbox])", form).forEach((x) => (x.disabled = !x.value));
  if (!box) return;
  e.preventDefault();
  const button = e.submitter as HTMLElement,
    said = box.querySelector("[data-said]")!,
    now = button?.hasAttribute("data-now"),
    f = new FormData(form);
  void add(String(f.get("id")), String(f.get("quantity"))).then(
    (wrong) => {
      said.className = wrong ? "error" : "good";
      said.textContent = wrong || "Added to your bag. ";
      if (wrong) return;
      if (now) return void (location.href = "/cart");
      added(button);
      const to = document.createElement("a");
      to.href = "/cart";
      to.textContent = "Go to your bag";
      said.append(to);
    },
    () => (said.textContent = "No connection. Please try again."),
  );
});
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
else ready();
