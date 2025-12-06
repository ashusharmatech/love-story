// Animated Statistics Counter
class AnimatedStatistics {
    constructor() {
        this.stats = [
            { id: 'years-together', label: 'Years Together', value: 16, suffix: '', duration: 2000 },
            { id: 'years-married', label: 'Years Married', value: 13, suffix: '', duration: 2000 },
            { id: 'chapters-written', label: 'Chapters Written', value: 12, suffix: '', duration: 1500 },
            { id: 'memories-created', label: 'Memories Created', value: 999, suffix: '+', duration: 2500 },
            { id: 'cities-explored', label: 'Cities Explored', value: 10, suffix: '+', duration: 1800 },
            { id: 'love-infinite', label: 'Love Level', value: 100, suffix: '%', duration: 2200 }
        ];

        this.animated = new Set();
        this.init();
    }

    init() {
        this.createStatsSection();
        this.setupIntersectionObserver();
    }

    createStatsSection() {
        // Find a good place to insert stats - after hero section
        const hero = document.querySelector('.hero');
        if (!hero) return;

        const statsSection = document.createElement('section');
        statsSection.className = 'statistics-section';
        statsSection.id = 'statistics';

        statsSection.innerHTML = `
            <div class="statistics-container">
                <h2 class="statistics-title">Our Journey in Numbers</h2>
                <div class="statistics-grid">
                    ${this.stats.map(stat => `
                        <div class="stat-card" data-stat-id="${stat.id}">
                            <div class="stat-icon">${this.getIcon(stat.id)}</div>
                            <div class="stat-value" id="${stat.id}">0</div>
                            <div class="stat-label">${stat.label}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        hero.insertAdjacentElement('afterend', statsSection);
    }

    getIcon(statId) {
        const icons = {
            'years-together': '💕',
            'years-married': '💍',
            'chapters-written': '📖',
            'memories-created': '✨',
            'cities-explored': '🗺️',
            'love-infinite': '❤️'
        };
        return icons[statId] || '⭐';
    }

    setupIntersectionObserver() {
        const options = {
            threshold: 0.5,
            rootMargin: '0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.animated.has('statistics')) {
                    this.animateAllStats();
                    this.animated.add('statistics');
                }
            });
        }, options);

        const statsSection = document.getElementById('statistics');
        if (statsSection) {
            observer.observe(statsSection);
        }
    }

    animateAllStats() {
        this.stats.forEach(stat => {
            this.animateCounter(stat);
        });
    }

    animateCounter(stat) {
        const element = document.getElementById(stat.id);
        if (!element) return;

        const startValue = 0;
        const endValue = stat.value;
        const duration = stat.duration;
        const startTime = performance.now();

        const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutQuart(progress);

            const currentValue = Math.floor(easedProgress * (endValue - startValue) + startValue);
            element.textContent = currentValue + stat.suffix;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.textContent = endValue + stat.suffix;
            }
        };

        requestAnimationFrame(animate);
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new AnimatedStatistics();
    });
} else {
    new AnimatedStatistics();
}
