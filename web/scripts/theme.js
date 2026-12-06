(() => {
    const storageKey = 'results-dashboard-theme';
    const systemTheme = window.matchMedia?.('(prefers-color-scheme: dark)');
    let preference = null;
    try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved === 'light' || saved === 'dark') preference = saved;
    } catch (_) {}
    function applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;
        const button = document.getElementById('theme-toggle');
        if (button) {
            const dark = theme === 'dark';
            button.setAttribute('aria-pressed', String(dark));
            button.title = dark ? 'Licht thema inschakelen' : 'Donker thema inschakelen';
            const icon = button.querySelector('i');
            if (icon) icon.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        }
    }
    applyTheme(preference || (systemTheme?.matches ? 'dark' : 'light'));
    document.addEventListener('DOMContentLoaded', () => {
        const button = document.getElementById('theme-toggle');
        if (!button) return;
        applyTheme(document.documentElement.dataset.theme);
        button.addEventListener('click', () => {
            preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
            try { window.localStorage.setItem(storageKey, preference); } catch (_) {}
            applyTheme(preference);
        });
    });
    systemTheme?.addEventListener?.('change', () => {
        if (!preference) applyTheme(systemTheme.matches ? 'dark' : 'light');
    });
})();
