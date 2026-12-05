/* ============ body.js  →  static/js/body.js ============
   Renders the admin dashboard blocks from plain JS data.
   Later: replace the sample arrays with fetch('/api/...') calls
   or loop them in your Django template instead. */
(function () {
  /* ---------- sample data ---------- */
  

  const pool = state.newest.concat(state.trending);
  const rotate = (arr, n) => arr.slice(n).concat(arr.slice(0, n));
  const top = {
    today: rotate(pool, 0).slice(0, 10),
    week:  rotate(pool, 5).slice(0, 10),
    month: rotate(pool, 9).slice(0, 10)
  };

  /* ---------- helpers ---------- */
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hue = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;
  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : n);
  const logo = (n) => `<span class="logo" style="--h:${hue(n)}">${esc(n.trim()[0] || '?').toUpperCase()}</span>`;
  const find = (id) => state.newest.concat(state.trending).find((s) => s.id === id);

  const ICON = {
    // like:    '<svg viewBox="0 0 24 24"><path d="M7 11v9H4v-9h3zM7 11l4-8c1.500 0 2.500 1 2.500 2.500V9h5.200a2 2 0 0 1 2 2.300l-1.200 7a2 2 0 0 1-2 1.700H7"/></svg>',
    // dislike: '<svg viewBox="0 0 24 24"><path d="M17 13V4h3v9h-3zM17 13l-4 8c-1.500 0-2.500-1-2.500-2.500V15H5.300a2 2 0 0 1-2-2.300l1.200-7a2 2 0 0 1 2-1.700H17"/></svg>',
    edit:    '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.500 6.500l4 4"/></svg>',
    del:     '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    x:       '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    arrow:   '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  /* ---------- renderers ---------- */
  function cardHTML(s, i) {
    return `
    <article class="site-card" data-id="${s.id}" style="animation-delay:${i * 50}ms">
      <div class="sc-head">
        ${logo(s.name)}
        <span class="sc-name" title="${esc(s.name)}">${esc(s.name)}</span>
        <span class="tools">
          <button class="tool del" data-act="delete-site" aria-label="Delete ${esc(s.name)}" title="Delete">${ICON.del}</button>
        </span>
      </div>
      <p class="sc-body">${esc(s.details)}</p>
      <!--
      <div class="sc-foot">
        <button class="react like ${s.state === 'like' ? 'on' : ''}" data-act="like" aria-label="Like">${ICON.like}<span>${fmt(s.likes)}</span></button>
        <button class="react dislike ${s.state === 'dislike' ? 'on' : ''}" data-act="dislike" aria-label="Dislike">${ICON.dislike}<span>${fmt(s.dislikes)}</span></button>
      </div>
      -->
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
          <div class="c-foot">
            <button class="c-del"  data-act="c-delete">Delete</button>
            <button class="c-edit" data-act="c-edit">Edit</button>
          </div>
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
          <div class="rank-det">${esc(s.details)}</div>
        </div>
      </li>`).join('');
  }

  function renderCats() {
    const list = state.categories;
    const shown = list.slice(0, state.catVisible);
    $('#pillGrid').innerHTML = shown.map((c, i) => `
      <span class="pill" data-cat="${esc(c)}" style="animation-delay:${i * 30}ms">
        <span class="pill-name">${esc(c)}</span>
        <button class="pill-x" data-act="del-cat" aria-label="Remove ${esc(c)}">${ICON.x}</button>
      </span>`).join('');
    const btn = $('#showMore');
    btn.hidden = list.length <= 9;
    btn.textContent = state.catVisible >= list.length ? 'Show less' : 'Show more';
  }

  /* ---------- dialog (add forms) ---------- */
  const dlg = $('#dlg');
  let onSave = null;
  function openDialog(title, fields, save) {
    $('#dlgTitle').textContent = title;
    $('#dlgFields').innerHTML = fields.map((f) => `
      <div class="field">
        <label for="f_${f.name}">${f.label}</label>
        ${f.type === 'textarea'
          ? `<textarea id="f_${f.name}" name="${f.name}" rows="4" ${f.required ? 'required' : ''}></textarea>`
          : `<input id="f_${f.name}" name="${f.name}" type="text" ${f.required ? 'required' : ''} autocomplete="off">`}
      </div>`).join('');
    onSave = save;
    dlg.showModal();
    dlg.querySelector('input,textarea').focus();
  }
  $('#dlgCancel').addEventListener('click', () => dlg.close());
  $('#dlgForm').addEventListener('submit', () => {
    const data = Object.fromEntries(new FormData($('#dlgForm')));
    if (onSave) onSave(data);
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });   // click backdrop to close

  /* ---------- events (delegated) ---------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act],[data-add],.tab');
    if (!t) return;

    if (t.dataset.add === 'category') {
      openDialog('Add category', [{ name: 'name', label: 'Category name', required: true }],
        (d) => { state.categories.unshift(d.name.trim()); renderCats(); });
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

    const act = t.dataset.act;

    // like / dislike / delete site
    const card = t.closest('.site-card');
    if (card) {
      const s = find(+card.dataset.id);
      if (act === 'delete-site' && confirm(`Delete "${s.name}"?`)) {
        state.newest = state.newest.filter((x) => x.id !== s.id);
        state.trending = state.trending.filter((x) => x.id !== s.id);
        renderNew();
        renderTrend();
      }
      return;
    }

    // comments
    const cm = t.closest('.comment');
    if (act === 'c-delete' && cm) {
      if (confirm('Delete this comment?')) {
        state.comments = state.comments.filter((c) => c.id !== +cm.dataset.cid);
        renderComments();
      }
    } else if (act === 'c-edit' && cm) {
      const txt = cm.querySelector('.c-text');
      const editing = txt.getAttribute('contenteditable') === 'true';
      if (editing) {
        state.comments.find((c) => c.id === +cm.dataset.cid).text = txt.textContent.trim();
        txt.removeAttribute('contenteditable');
        t.textContent = 'Edit';
      } else {
        txt.setAttribute('contenteditable', 'true');
        txt.focus();
        t.textContent = 'Save';
      }
    } else if (act === 'more-comments') {
      // hook up to your "all comments" page / load next batch here
      window.location.hash = '#comments';
    }

    // categories
    if (act === 'del-cat') {
      const name = t.closest('.pill').dataset.cat;
      if (confirm(`Remove category "${name}"?`)) {
        state.categories = state.categories.filter((c) => c !== name);
        renderCats();
      }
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
