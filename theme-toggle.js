// Dark/Light Theme Toggle
class ThemeToggle {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.init();
    }

    init() {
        this.createToggleButton();
        this.applyTheme(this.currentTheme);
        this.setupEventListeners();
    }

    createToggleButton() {
        const toggleHTML = `
            <button class="theme-toggle" id="themeToggle" title="Toggle theme">
                <span class="theme-icon sun">☀️</span>
                <span class="theme-icon moon">🌙</span>
            </button>
        `;

        document.body.insertAdjacentHTML('beforeend', toggleHTML);
    }

    setupEventListeners() {
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const toggle = document.getElementById('themeToggle');
        if (toggle) {
            toggle.classList.toggle('dark', theme === 'dark');
        }
    }
}

// Initialize theme toggle
document.addEventListener('DOMContentLoaded', () => {
    new ThemeToggle();
});
