// Mockup behaviour only: icon sprite, hash-based pages, dialogs, tabs, mobile nav.
(() => {
  const icons = {
    star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
    receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
    clipboard: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2h6v2M9 11h6M9 15h4"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 13.5h2"/>',
    logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5 10 17 19 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    message: '<path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-5.6A8 8 0 1 1 21 12z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  };
  const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  sprite.setAttribute('style', 'display:none');
  sprite.innerHTML = Object.entries(icons)
    .map(([name, d]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${d}</symbol>`)
    .join('');
  document.body.prepend(sprite);

  // Pages: <section data-page="x" data-title="X"> + <a href="#x"> in .nav
  const pages = [...document.querySelectorAll('[data-page]')];
  const title = document.querySelector('[data-page-title]');
  const app = document.querySelector('.app');
  function show() {
    if (!pages.length) return;
    const id = location.hash.slice(1) || pages[0].dataset.page;
    const page = pages.find((p) => p.dataset.page === id) || pages[0];
    pages.forEach((p) => p.classList.toggle('is-active', p === page));
    document.querySelectorAll('.nav a').forEach((a) => {
      if (a.getAttribute('href') === '#' + page.dataset.page) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (title) title.textContent = page.dataset.title || '';
    app?.classList.remove('nav-open');
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', show);
  show();

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open],[data-close],[data-toggle-nav],[data-tab]');
    if (!t) return;
    if (t.dataset.open) document.getElementById(t.dataset.open)?.showModal();
    if (t.hasAttribute('data-close')) t.closest('dialog')?.close();
    if (t.hasAttribute('data-toggle-nav')) app?.classList.toggle('nav-open');
    if (t.dataset.tab) {
      const group = t.closest('[data-tabs]');
      group.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b === t)));
      const filter = t.dataset.tab;
      document.querySelectorAll(`[data-tab-target="${group.dataset.tabs}"] [data-status]`).forEach((row) => {
        row.classList.toggle('hidden', filter !== 'all' && row.dataset.status !== filter);
      });
    }
  });

  // Close dialog when clicking the backdrop
  document.querySelectorAll('dialog').forEach((d) =>
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); })
  );

  // Student page: preview paid vs unpaid state
  document.querySelectorAll('[data-state-switch]').forEach((sel) => {
    const apply = () => (document.body.dataset.state = sel.value);
    sel.addEventListener('change', apply);
    apply();
  });
})();
