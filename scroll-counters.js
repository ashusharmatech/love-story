// Animated Scroll Counters
class ScrollCounters {
    constructor() {
        this.counters = [
            { id: 'yearsTogetherCounter', target: 16, suffix: ' Years Together', duration: 2000 },
            { id: 'yearsMarriedCounter', target: 13, suffix: ' Years Married', duration: 2000 },
            { id: 'chaptersCounter', target: 11, suffix: ' Chapters', duration: 1500 },
            { id: 'daysCounter', target: this.calculateDaysSince('2009-01-01'), suffix: ' Days Since We Met', duration: 2500 }
        ];

        this.init();
    }

    init() {
        this.createCountersSection();
        this.setupScrollTrigger();
    }

    calculateDaysSince(dateString) {
        const startDate = new Date(dateString);
        const today = new Date();
        const diffTime = Math.abs(today - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    createCountersSection() {
        const countersHTML = `
            <section class="counters-section" id="countersSection">
                <div class="counters-container">
                    <h2 class="counters-title">Our Journey in Numbers</h2>
                    <div class="counters-grid">
                        ${this.counters.map(counter => `
                            <div class="counter-item">
                                <div class="counter-number" id="${counter.id}">0</div>
                                <div class="counter-label">${counter.suffix}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </section>
        `;

        // Insert before final chapter
        const finalChapter = document.getElementById('chapter-11');
        if (finalChapter) {
            finalChapter.insertAdjacentHTML('beforebegin', countersHTML);
        }
    }

    setupScrollTrigger() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.dataset.animated) {
                    this.animateCounters();
                    entry.target.dataset.animated = 'true';
                }
            });
        }, { threshold: 0.5 });

        const section = document.getElementById('countersSection');
        if (section) observer.observe(section);
    }

    animateCounters() {
        this.counters.forEach(counter => {
            this.animateCounter(counter.id, counter.target, counter.duration);
        });
    }

    animateCounter(elementId, target, duration) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const start = 0;
        const increment = target / (duration / 16); // 60fps
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = Math.floor(target);
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current);
            }
        }, 16);
    }
}

// Initialize scroll counters
document.addEventListener('DOMContentLoaded', () => {
    new ScrollCounters();
});
