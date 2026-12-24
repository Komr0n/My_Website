// Admin Panel JavaScript (strict CSP compatible — no inline styles)

document.addEventListener('DOMContentLoaded', function () {
    // Highlight active sidebar link
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-link').forEach((link) => {
        const href = link.getAttribute('href') || '';
        const isExact = href === currentPath;
        const isSection = href !== '/' && href !== '/admin' && currentPath.startsWith(href);
        if (isExact || isSection) {
            link.classList.add('is-active');
        }
    });

    // Unified Settings Tabs
    const tabButtons = document.querySelectorAll('[data-tab-target]');
    const tabPanels = document.querySelectorAll('[data-tab-panel]');
    if (tabButtons.length && tabPanels.length) {
        function activateTab(tabName) {
            tabButtons.forEach((btn) => {
                btn.classList.toggle('is-active', btn.getAttribute('data-tab-target') === tabName);
            });
            tabPanels.forEach((panel) => {
                panel.classList.toggle('is-active', panel.getAttribute('data-tab-panel') === tabName);
            });
            try {
                const url = new URL(window.location.href);
                url.searchParams.set('tab', tabName);
                window.history.replaceState({}, '', url.pathname + url.search);
            } catch (_) {
                // ignore history error
            }
        }

        tabButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                activateTab(btn.getAttribute('data-tab-target'));
            });
        });
    }

    // Confirm delete actions
    document.querySelectorAll('button[type="submit"]').forEach((button) => {
        if (button.textContent.includes('Delete') || button.textContent.includes('Удалить') || button.textContent.includes('🗑️')) {
            button.addEventListener('click', function (e) {
                if (!confirm('Точно удалить эту запись?')) {
                    e.preventDefault();
                }
            });
        }
    });

    // Auto-hide alerts
    document.querySelectorAll('.alert').forEach((alert) => {
        setTimeout(() => {
            alert.classList.add('is-fading');
            setTimeout(() => alert.remove(), 450);
        }, 4500);
    });

    // Auto-resize textareas
    document.querySelectorAll('textarea').forEach((textarea) => {
        textarea.addEventListener('input', function () {
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
        });
    });
});
