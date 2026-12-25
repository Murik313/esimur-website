try {
    document.documentElement.dataset.theme =
        localStorage.getItem('esimur-theme') === 'light'
            ? 'light' : 'dark';
} catch (_) {
    document.documentElement.dataset.theme = 'dark';
}

document.addEventListener('DOMContentLoaded', () => {
    const button = document.createElement('button');

    button.className = 'legal-theme-toggle';

    function update() {
        button.textContent =
            document.documentElement.dataset.theme === 'light'
                ? '🌙' : '☀️';
    }

    button.onclick = () => {
        const theme =
            document.documentElement.dataset.theme === 'light'
                ? 'dark' : 'light';

        document.documentElement.dataset.theme = theme;

        try {
            localStorage.setItem('esimur-theme', theme);
        } catch (_) {}

        update();
    };

    document.body.append(button);
    update();
});
