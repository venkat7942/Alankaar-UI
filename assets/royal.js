/* Alankara Royal: the moving line that can be stopped, and the wishlist of this browser. */
(() => {
  const KEY = 'alankara-wishlist';
  let memory = [];
  const read = () => {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
    } catch {
      return memory;
    }
  };
  const write = (list) => {
    memory = list;
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, 60)));
    } catch {
      /* Private windows may refuse. The list then lasts until the page is left. */
    }
    show();
  };
  const show = (root = document) => {
    const list = read();
    document.querySelectorAll('[data-royal-wish-count]').forEach((x) => (x.textContent = list.length));
    root.querySelectorAll('[data-royal-wish]').forEach((x) => x.setAttribute('aria-pressed', list.includes(x.dataset.royalWish)));
  };

  document.addEventListener('click', (event) => {
    const heart = event.target.closest('[data-royal-wish]');
    if (!heart) return;
    event.preventDefault();
    const list = read(),
      handle = heart.dataset.royalWish;
    write(list.includes(handle) ? list.filter((x) => x !== handle) : [handle, ...list]);
  });
  window.addEventListener('storage', (event) => event.key === KEY && show());
  document.addEventListener('shopify:section:load', (event) => show(event.target));
  /* Filters and "Choose options" put new cards on the page. */
  new MutationObserver((changes) => {
    if (changes.some((c) => [...c.addedNodes].some((n) => n.nodeType === 1 && (n.matches('[data-royal-wish]') || n.querySelector('[data-royal-wish]'))))) show();
  }).observe(document.documentElement, { childList: true, subtree: true });

  customElements.define(
    'royal-ticker',
    class extends HTMLElement {
      connectedCallback() {
        const button = this.querySelector('button');
        button.addEventListener('click', () => {
          const still = this.classList.toggle('is-still');
          button.setAttribute('aria-pressed', still);
        });
      }
    }
  );

  customElements.define(
    'royal-wishlist',
    class extends HTMLElement {
      async connectedCallback() {
        const status = this.querySelector('[data-status]'),
          cards = this.querySelector('[data-cards]'),
          list = read();
        if (!list.length) {
          status.textContent = '';
          this.querySelector('[data-empty]').hidden = false;
          return;
        }
        const found = await Promise.all(
          list.map(async (handle) => {
            try {
              const answer = await fetch(`${this.dataset.products}${encodeURIComponent(handle)}?section_id=royal-card`);
              if (!answer.ok) return null;
              const page = new DOMParser().parseFromString(await answer.text(), 'text/html');
              return page.querySelector('.product-card-wrapper');
            } catch {
              return null;
            }
          })
        );
        for (const card of found.filter(Boolean)) {
          const item = document.createElement('li');
          item.className = 'grid__item';
          item.append(document.importNode(card, true));
          cards.append(item);
        }
        status.textContent = found.every(Boolean) ? '' : this.dataset.gone;
        show();
      }
    }
  );

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => show());
  else show();
})();
