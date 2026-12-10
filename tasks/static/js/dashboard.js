(function () {

  const page = document.getElementById('page');

  if (!page) return;

  for (const logo of page.querySelectorAll('[data-logo]')) {

    let hue = 0;

    for (const char of logo.dataset.logo) {
      hue = (hue + char.charCodeAt(0) * 7) % 360;
    }

    logo.style.setProperty('--h', hue);
  }

  document.addEventListener('submit', async function (event) {

    const form = event.target.closest('.save-form');

    if (!form) return;

    event.preventDefault();

    const id = form.dataset.id;

    const forms = document.querySelectorAll(
      `.save-form[data-id="${id}"]`
    );

    forms.forEach(item => {
      item.querySelector('.save-tab').disabled = true;
    });

    try {

      const response = await fetch(form.getAttribute('action'), {
        method: 'POST',
        body: new FormData(form),
        headers: {
          'X-Requested-With': 'XMLHttpRequest'
        }
      });

      if (response.status === 401) {
        window.location.href = form.dataset.loginUrl;
        return;
      }

      if (!response.ok) {
        throw new Error('Unable to update bookmark');
      }

      const data = await response.json();

      forms.forEach(item => {

        const button = item.querySelector('.save-tab');

        button.classList.toggle('saved', data.saved);

        button.setAttribute(
          'aria-pressed',
          String(data.saved)
        );

        button.title = data.saved ? 'Unsave' : 'Save';

        item.querySelector('input[name="action"]').value =
          data.saved ? 'unsave' : 'save';

      });

    } catch (error) {

      console.error(error);
      alert('Could not update bookmark. Please try again.');

    } finally {

      forms.forEach(item => {
        item.querySelector('.save-tab').disabled = false;
      });

    }

  });

  const periods = page.querySelectorAll('#topTabs button');

  for (const period of periods) {

    period.addEventListener('click', () => {

      for (const button of periods) {

        const active = button === period;

        button.classList.toggle('active', active);

        button.setAttribute('aria-pressed', String(active));

        const panel = document.getElementById(
          button.getAttribute('aria-controls')
        );

        if (panel) {
          panel.hidden = !active;
        }

      }

    });

  }

  function setupMore(id, selector, limit) {

    const button = document.getElementById(id);
    const items = page.querySelectorAll(selector);

    if (!button || items.length <= limit) return;

    button.hidden = false;

    function expand(open) {

      items.forEach((item, index) => {
        item.hidden = !open && index >= limit;
      });

      button.textContent = open ? 'Show less' : 'Show more';

      button.setAttribute('aria-expanded', String(open));

    }

    expand(false);

    button.addEventListener('click', () => {

      expand(button.getAttribute('aria-expanded') !== 'true');

    });

  }

  setupMore('showMore', '#pillGrid .pill', 9);

})();