// Confetti and Hearts Celebration Effects
class CelebrationEffects {
    constructor() {
        this.celebrationChapters = [1, 5, 8, 10, 11]; // Chapters with celebrations
        this.init();
    }

    init() {
        this.loadConfettiLibrary();
        this.setupScrollTriggers();
    }

    loadConfettiLibrary() {
        // Load canvas-confetti library
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js';
        document.head.appendChild(script);
    }

    setupScrollTriggers() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.dataset.celebrated) {
                    const chapterNum = parseInt(entry.target.id.split('-')[1]);
                    this.triggerCelebration(chapterNum);
                    entry.target.dataset.celebrated = 'true';
                }
            });
        }, { threshold: 0.5 });

        this.celebrationChapters.forEach(chapterNum => {
            const chapter = document.getElementById(`chapter-${chapterNum}`);
            if (chapter) observer.observe(chapter);
        });
    }

    triggerCelebration(chapterNum) {
        switch (chapterNum) {
            case 1: // First Meet - Hearts
                this.floatingHearts();
                break;
            case 5: // Choosing Us - Confetti
                this.confettiBlast();
                break;
            case 8: // Becoming Parents - Hearts + Confetti
                this.celebrationCombo();
                break;
            case 10: // Coming Home - Gentle confetti
                this.gentleConfetti();
                break;
            case 11: // Forever - Grand finale
                this.grandFinale();
                break;
        }
    }

    floatingHearts() {
        const hearts = ['❤️', '💕', '💖', '💗', '💓'];
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                this.createFloatingHeart(hearts[Math.floor(Math.random() * hearts.length)]);
            }, i * 100);
        }
    }

    createFloatingHeart(emoji) {
        const heart = document.createElement('div');
        heart.className = 'floating-celebration-heart';
        heart.textContent = emoji;
        heart.style.left = Math.random() * 100 + '%';
        heart.style.animationDuration = (2 + Math.random() * 2) + 's';
        document.body.appendChild(heart);

        setTimeout(() => heart.remove(), 4000);
    }

    confettiBlast() {
        if (typeof confetti === 'undefined') return;

        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ffb3c6', '#ffc9d6', '#a8d8ea', '#d4b5f7', '#ffe8a3']
        });
    }

    gentleConfetti() {
        if (typeof confetti === 'undefined') return;

        confetti({
            particleCount: 50,
            spread: 50,
            origin: { y: 0.7 },
            colors: ['#ffb3c6', '#d4b5f7', '#a8d8ea'],
            ticks: 200
        });
    }

    celebrationCombo() {
        this.confettiBlast();
        setTimeout(() => this.floatingHearts(), 500);
    }

    grandFinale() {
        if (typeof confetti === 'undefined') return;

        const duration = 3000;
        const end = Date.now() + duration;

        const interval = setInterval(() => {
            if (Date.now() > end) {
                clearInterval(interval);
                return;
            }

            confetti({
                particleCount: 3,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#ffb3c6', '#ffc9d6', '#a8d8ea', '#d4b5f7', '#ffe8a3']
            });
            confetti({
                particleCount: 3,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#ffb3c6', '#ffc9d6', '#a8d8ea', '#d4b5f7', '#ffe8a3']
            });
        }, 100);
    }
}

// Initialize celebration effects
document.addEventListener('DOMContentLoaded', () => {
    new CelebrationEffects();
});
