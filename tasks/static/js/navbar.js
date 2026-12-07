/* ============ navbar.js  →  static/js/navbar.js ============ */
(function () {
  const nav           = document.getElementById('navbar');
  const menuBtn       = document.getElementById('menuBtn');
  const closeBtn      = document.getElementById('closeBtn');
  const scrim         = document.getElementById('scrim');
  const searchInput   = document.getElementById('searchInput');
  const searchToggle  = document.getElementById('searchToggle');
  const contactsMenu  = document.getElementById('contactsMenu');
  const contactsBtn   = document.getElementById('contactsToggle');

  // --- transparent at top, frosted glass once scrolled ---
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // --- side drawer ---
  const setMenu = (open) => document.body.classList.toggle('menu-open', open);
  menuBtn.addEventListener('click', () => setMenu(true));
  closeBtn.addEventListener('click', () => setMenu(false));
  scrim.addEventListener('click', () => setMenu(false));

  // --- contacts sub-menu (accordion) ---
  contactsBtn.addEventListener('click', () => {
    const open = contactsMenu.classList.toggle('open');
    contactsBtn.setAttribute('aria-expanded', open);
  });

  // --- mobile search toggle ---
  searchToggle.addEventListener('click', () => {
    nav.classList.toggle('search-open');
    if (nav.classList.contains('search-open')) searchInput.focus();
  });

  // --- keyboard: "/" focuses search, Esc closes everything ---
  window.addEventListener('keydown', (e) => {
    const typing = /^(input|textarea)$/i.test(document.activeElement.tagName);
    if (e.key === '/' && !typing) {
      e.preventDefault();
      nav.classList.add('search-open');
      searchInput.focus();
    }
    if (e.key === 'Escape') {
      setMenu(false);
      searchInput.blur();
      nav.classList.remove('search-open');
    }
  });

  // close the drawer after tapping a link inside it
  document.querySelectorAll('#drawer a').forEach((a) =>
    a.addEventListener('click', () => setMenu(false))
  );
  // ---------- Profile Dropdown ----------

const profileBtn = document.getElementById('profileBtn');
const profileDropdown = document.getElementById('profileDropdown');
const profileContainer = document.getElementById('profileContainer');

if (profileBtn) {

    function closeProfile() {
        profileDropdown.hidden = true;
        profileBtn.setAttribute('aria-expanded', 'false');
    }

    profileBtn.addEventListener('click', function () {

        profileDropdown.hidden = !profileDropdown.hidden;

        profileBtn.setAttribute(
            'aria-expanded',
            String(!profileDropdown.hidden)
        );
    });

    document.addEventListener('click', function (event) {

        if (!profileContainer.contains(event.target)) {
            closeProfile();
        }
    });

    document.addEventListener('keydown', function (event) {

        if (event.key === 'Escape' && !profileDropdown.hidden) {
            closeProfile();
            profileBtn.focus();
        }
    });
}
})();