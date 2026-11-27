// Small, framework-free interactions for the MercyMed student prototype.
// No patient data is submitted to a server or stored in the browser.
(function () {
  'use strict';
  const doc = document.documentElement;
  const validLangs = ['en', 'ru', 'ky'];
  let lang = 'en';
  try {
    const stored = localStorage.getItem('mm-lang');
    if (validLangs.includes(stored)) lang = stored;
  } catch (_) {}

  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const moreMenu = document.querySelector('.nav-more');

  const header = document.querySelector('.site-header');

  function setMenuOpen(opening) {
    if (!menuButton || !mobileMenu) return;
    mobileMenu.hidden = !opening;
    if (opening) header?.classList.remove('header-hidden');
    menuButton.setAttribute('aria-expanded', String(opening));
    menuButton.setAttribute('aria-label', menuButton.dataset['aria' + lang[0].toUpperCase() + lang.slice(1)] || menuButton.dataset.ariaEn || 'Menu');
    menuButton.querySelector('.menu-lines').textContent = opening ? '✕' : '☰';
    if (opening) {
      const labels = { en:'Close menu', ru:'Закрыть меню', ky:'Менюну жабуу' };
      menuButton.setAttribute('aria-label', labels[lang]);
    }
  }

  function applyLanguage(next) {
    if (!validLangs.includes(next)) return;
    lang = next;
    doc.dataset.lang = next;
    doc.lang = next;
    document.querySelectorAll('.tr').forEach(el => {
      if (el.dataset[next] !== undefined) el.textContent = el.dataset[next];
    });
    document.querySelectorAll('option[data-en]').forEach(el => {
      if (el.dataset[next] !== undefined) el.textContent = el.dataset[next];
    });
    ['aria-label', 'alt'].forEach(attribute => {
      document.querySelectorAll('[data-' + attribute + '-en]').forEach(el => {
        const value = el.getAttribute('data-' + attribute + '-' + next);
        if (value !== null) el.setAttribute(attribute, value);
      });
    });
    document.querySelectorAll('.lang-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === next)));
    const notice = document.querySelector('.ky-notice');
    if (notice) notice.hidden = next !== 'ky';
    if (menuButton) setMenuOpen(mobileMenu && !mobileMenu.hidden);
    try { localStorage.setItem('mm-lang', next); } catch (_) {}
  }
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => applyLanguage(b.dataset.lang)));
  applyLanguage(lang);

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', () => setMenuOpen(mobileMenu.hidden));
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenuOpen(false)));
    window.addEventListener('resize', () => { if (window.innerWidth > 1000) setMenuOpen(false); });
  }
  if (moreMenu) {
    document.addEventListener('pointerdown', event => { if (!moreMenu.contains(event.target)) moreMenu.open = false; });
  }
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (moreMenu && moreMenu.open) {
      moreMenu.open = false;
      moreMenu.querySelector('summary')?.focus();
    }
    if (mobileMenu && !mobileMenu.hidden) {
      setMenuOpen(false);
      menuButton?.focus();
    }
  });

  // Keep mobile navigation available on upward scroll, focus and open menus.
  if (header) {
    const mobileViewport = window.matchMedia('(max-width: 1000px)');
    let previousY = Math.max(0, window.scrollY);
    let distance = 0;
    let lastDirection = 0;
    let scheduled = false;
    function updateHeader() {
      scheduled = false;
      const y = Math.max(0, window.scrollY);
      const delta = y - previousY;
      previousY = y;
      const direction = Math.sign(delta);
      if (direction && direction !== lastDirection) distance = 0;
      if (direction) lastDirection = direction;
      distance += delta;
      const keepVisible = !mobileViewport.matches || y <= header.offsetHeight ||
        (mobileMenu && !mobileMenu.hidden) || header.contains(document.activeElement);
      if (keepVisible) {
        header.classList.remove('header-hidden');
        distance = 0;
      } else if (Math.abs(distance) >= 12) {
        header.classList.toggle('header-hidden', distance > 0);
        distance = 0;
      }
    }
    window.addEventListener('scroll', () => {
      if (!scheduled) { scheduled = true; window.requestAnimationFrame(updateHeader); }
    }, { passive: true });
    window.addEventListener('resize', () => {
      header.classList.remove('header-hidden');
      previousY = Math.max(0, window.scrollY);
      distance = 0;
    });
    header.addEventListener('focusin', () => header.classList.remove('header-hidden'));
    updateHeader();
  }

  const filters = document.querySelectorAll('.filter-btn');
  if (filters.length) {
    filters.forEach(btn => btn.addEventListener('click', () => {
      const category = btn.dataset.filter;
      filters.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      document.querySelectorAll('.team-member').forEach(member => {
        member.hidden = category !== 'all' && member.dataset.specialty !== category;
      });
    }));
  }

  const demoForm = document.getElementById('demo-booking');
  const demoSuccess = document.getElementById('demo-success');
  if (demoForm && demoSuccess) {
    demoForm.addEventListener('submit', event => {
      event.preventDefault();
      demoForm.reset();
      demoForm.hidden = true;
      demoSuccess.hidden = false;
      demoSuccess.focus({ preventScroll: true });
    });
    document.getElementById('demo-again')?.addEventListener('click', () => {
      demoSuccess.hidden = true;
      demoForm.hidden = false;
      demoForm.querySelector('select')?.focus();
    });
  }
})();
