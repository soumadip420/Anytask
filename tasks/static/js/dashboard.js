/* ============ dashboard.js  →  static/js/dashboard.js ============
   Read-only dashboard: cards link out to each website.
   Add / delete / edit controls have been removed. */
(function () {
  /* ---------- data ---------- */
  const websites = JSON.parse(
    document.getElementById('website-data').textContent
  );

  const state = {
    newest: websites,
    trending: [],
    comments: [],
    categories: [],
    catVisible: 9
  };
  const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

searchInput.addEventListener('input', function () {

    const query = searchInput.value.toLowerCase().trim();

    if (query === '') {
        searchResults.hidden = true;
        return;
    }

    const results = websites.filter(site =>
        site.name.toLowerCase().includes(query) ||
        site.description.toLowerCase().includes(query)
    );

    searchResults.hidden = false;

    if (results.length === 0) {
        searchResults.innerHTML = '<p>No websites found</p>';
        return;
    }

    searchResults.innerHTML = results.map(site => `
        <a href="${esc(safeUrl(site.url))}"
           target="_blank"
           rel="noopener noreferrer">
            ${esc(site.name)}
        </a>
    `).join('');
});

// Close dropdown when clicking outside
document.addEventListener('click', function (event) {
    if (!event.target.closest('.search')) {
        searchResults.hidden = true;
    }
});

// Close dropdown when pressing Escape
searchInput.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        searchResults.hidden = true;
    }
});

  const pool = state.newest.concat(state.trending);
  const rotate = (arr, n) => arr.slice(n).concat(arr.slice(0, n));
  const top = {
    today: rotate(pool, 0).slice(0, 10),
    week:  rotate(pool, 5).slice(0, 10),
    month: rotate(pool, 9).slice(0, 10)
  };

  /* ---------- helpers ---------- */
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hue = (s) => [...String(s)].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;
  const logo = (n) => `<span class="logo" style="--h:${hue(n)}">${esc(String(n).trim()[0] || '?').toUpperCase()}</span>`;
  const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : '#');   // only allow http(s) links

  /* saved sites (kept in this browser's localStorage for now) */
  const SAVE_KEY = 'anytask:saved';
  const saved = new Set((() => { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '[]').map(String); } catch (e) { return []; } })());
  const persistSaved = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify([...saved])); } catch (e) {} };

  const ICON = {
    // up-right arrow = "open website"
    visit: '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    // plus (unsaved) / check (saved), swapped by CSS
    save:  '<svg viewBox="0 0 24 24"><path class="i-plus" d="M12 5v14M5 12h14"/><path class="i-check" d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };

  /* ---------- renderers ---------- */
  function cardHTML(s, i) {
    return `
    <article class="site-card" data-id="${s.id}" style="animation-delay:${i * 50}ms">
      <button class="save-tab ${saved.has(String(s.id)) ? 'saved' : ''}" data-act="save" data-id="${s.id}"
              aria-pressed="${saved.has(String(s.id))}" aria-label="Save ${esc(s.name)}" title="${saved.has(String(s.id)) ? 'Saved' : 'Save'}">${ICON.save}</button>
      <div class="sc-head">
        ${logo(s.name)}
        <span class="sc-name" title="${esc(s.name)}">${esc(s.name)}</span>
        <span class="tools">
          <a class="tool visit" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer"
             aria-label="Visit ${esc(s.name)}" title="Visit website">${ICON.visit}</a>
        </span>
      </div>
      <p class="sc-body">${esc(s.description)}</p>
    </article>`;
  }
  const renderNew   = () => ($('#newGrid').innerHTML   = state.newest.map(cardHTML).join(''));
  const renderTrend = () => ($('#trendGrid').innerHTML = state.trending.map(cardHTML).join(''));

  function renderComments() {
    $('#commentGrid').innerHTML =
      state.comments.map((c, i) => `
        <article class="comment" data-cid="${c.id}" style="animation-delay:${i * 60}ms">
          <div class="c-user">${esc(c.user)}:</div>
          <div class="c-text">${esc(c.text)}</div>
        </article>`).join('') +
      `<button class="comment-more" data-act="more-comments"><span>More ${ICON.arrow}</span></button>`;
  }

  let range = 'today';
  function renderTop() {
    $('#rankList').innerHTML = top[range].map((s, i) => `
      <li class="rank-row" style="animation-delay:${i * 40}ms">
        <span class="rank-no">${String(i + 1).padStart(2, '0')}</span>
        ${logo(s.name)}
        <div class="rank-info">
          <div class="rank-name">${esc(s.name)}</div>
          <div class="rank-det">${esc(s.description)}</div>
        </div>
      </li>`).join('');
  }

  function renderCats() {
    const list = state.categories;
    const shown = list.slice(0, state.catVisible);
    $('#pillGrid').innerHTML = shown.map((c, i) => `
      <span class="pill" data-cat="${esc(c)}" style="animation-delay:${i * 30}ms">
        <span class="pill-name">${esc(c)}</span>
      </span>`).join('');
    const btn = $('#showMore');
    btn.hidden = list.length <= 9;
    btn.textContent = state.catVisible >= list.length ? 'Show less' : 'Show more';
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act],.tab');
    if (!t) return;

    // save / unsave a site (updates every card showing the same site)
    if (t.dataset.act === 'save') {
      const id = String(t.dataset.id), on = !saved.has(id);
      on ? saved.add(id) : saved.delete(id);
      persistSaved();
      document.querySelectorAll(`.save-tab[data-id="${id}"]`).forEach((b) => {
        b.classList.toggle('saved', on);
        b.setAttribute('aria-pressed', on);
        b.title = on ? 'Saved' : 'Save';
      });
      return;
    }

    // top-10 tabs
    if (t.classList.contains('tab')) {
      range = t.dataset.range;
      document.querySelectorAll('.tab').forEach((b) => {
        const on = b === t;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on);
      });
      renderTop();
      return;
    }

    // comments "More" tile
    if (t.dataset.act === 'more-comments') {
      // hook up to your "all comments" page / load next batch here
      window.location.hash = '#comments';
    }
  });

  // show more / less categories
  $('#showMore').addEventListener('click', () => {
    state.catVisible = state.catVisible >= state.categories.length ? 9 : state.categories.length;
    renderCats();
  });

  // hide / show comments switch
  $('#hideComments').addEventListener('click', function () {
    const off = this.getAttribute('aria-checked') !== 'true';
    this.setAttribute('aria-checked', off);
    $('#commentGrid').hidden = off;
    $('#commentNote').hidden = !off;
  });

  /* ---------- init ---------- */
  renderNew(); renderTrend(); renderComments(); renderTop(); renderCats();
})();