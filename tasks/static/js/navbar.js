
(function () {
  const nav           = document.getElementById('navbar');
  const menuBtn       = document.getElementById('menuBtn');
  const closeBtn      = document.getElementById('closeBtn');
  const scrim         = document.getElementById('scrim');
  const searchInput   = document.getElementById('searchInput');
  const searchToggle  = document.getElementById('searchToggle');
  const contactsMenu  = document.getElementById('contactsMenu');
  const contactsBtn   = document.getElementById('contactsToggle');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  const setMenu = (open) => document.body.classList.toggle('menu-open', open);
  menuBtn.addEventListener('click', () => setMenu(true));
  closeBtn.addEventListener('click', () => setMenu(false));
  scrim.addEventListener('click', () => setMenu(false));
  contactsBtn.addEventListener('click', () => {
    const open = contactsMenu.classList.toggle('open');
    contactsBtn.setAttribute('aria-expanded', open);
  });
  searchToggle.addEventListener('click', () => {
    nav.classList.toggle('search-open');
    if (nav.classList.contains('search-open')) searchInput.focus();
  });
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
  document.querySelectorAll('#drawer a').forEach((a) =>
    a.addEventListener('click', () => setMenu(false))
  );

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
const searchResults = document.getElementById('searchResults');

let searchTimer;
let controller;

function closeSearchResults() {
    clearTimeout(searchTimer);
    controller?.abort();
    searchResults.hidden = true;
}

searchInput.addEventListener('input', function () {

    const query = searchInput.value.trim();

    closeSearchResults();

    if (!query) {
        searchResults.replaceChildren();
        return;
    }

    searchTimer = setTimeout(async function () {

        controller = new AbortController();

        try {

            const url = new URL(
                searchInput.dataset.searchUrl,
                window.location.origin
            );

            url.searchParams.set('q', query);

            const response = await fetch(url, {
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error('Search failed');
            }

            const data = await response.json();

            searchResults.replaceChildren();

            for (const site of data.results) {

                const websiteUrl = new URL(site.url);

                if (!['http:', 'https:'].includes(websiteUrl.protocol)) {
                    continue;
                }

                const link = document.createElement('a');

                link.href = websiteUrl.href;
                link.textContent = site.name;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';

                link.dataset.id = site.id;
                link.dataset.name = site.name;
                link.dataset.visitUrl = site.visit_url;

                searchResults.appendChild(link);
            }

            if (!searchResults.children.length) {
                const message = document.createElement('p');
                message.textContent = 'No websites found';
                searchResults.appendChild(message);
            }

            searchResults.hidden = false;

        } catch (error) {

            if (error.name === 'AbortError') return;

            console.error(error);
        }

    }, 300);

});

document.addEventListener('click', function (event) {

    if (!event.target.closest('.search, #searchToggle')) {
        closeSearchResults();
    }

});

searchInput.addEventListener('keydown', function (event) {

    if (event.key === 'Escape') {
        closeSearchResults();
    }

});
})();