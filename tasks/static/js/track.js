(function () {

    const config = document.getElementById('visitConfig');

    if (!config) return;

    const isLoggedIn = config.dataset.authenticated === 'true';
    const csrfToken = config.querySelector(
        '[name="csrfmiddlewaretoken"]'
    ).value;

    const recentVisits = new Map();

    document.addEventListener('click', function (event) {

        const link = event.target.closest('a[data-visit-url]');

        if (!link) return;

        const id = link.dataset.id;
        const name = link.dataset.name;
        const url = link.href;
        const now = Date.now();

        // Prevent repeated clicks within 5 seconds
        if (now - (recentVisits.get(id) || 0) < 5000) {
            return;
        }

        recentVisits.set(id, now);

        // Store guest history
        if (!isLoggedIn) {

            try {
                const history = JSON.parse(
                    sessionStorage.getItem('guestHistory') || '[]'
                );

                history.unshift({
                    id: id,
                    name: name,
                    url: url,
                    visited_at: new Date().toISOString()
                });

                sessionStorage.setItem(
                    'guestHistory',
                    JSON.stringify(history)
                );

            } catch (error) {
                console.error('Guest history error:', error);
            }
        }

        // Send visit information to Django
        fetch(link.dataset.visitUrl, {
            method: 'POST',
            headers: {
                'X-CSRFToken': csrfToken
            },
            keepalive: true
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Visit tracking failed');
            }
        })
        .catch(error => {
            console.error(error);
        });

    });

})();