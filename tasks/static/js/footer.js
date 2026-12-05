/* ============ footer.js  →  static/js/footer.js ============ */
(function () {
  // always-current copyright year
  const year = document.getElementById('ftYear');
  if (year) year.textContent = new Date().getFullYear();

  // back-to-top button: appears after scrolling, scrolls smoothly to top
  const toTop = document.getElementById('toTop');
  if (toTop) {
    const toggle = () => toTop.classList.toggle('show', window.scrollY > 500);
    toggle();
    window.addEventListener('scroll', toggle, { passive: true });
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // footer in-page links (#trending etc.) should land below the fixed navbar
  document.querySelectorAll('#footer a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id.length > 1 ? document.querySelector(id) : null;
      if (id === '#') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (!target) return;
      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });
})();