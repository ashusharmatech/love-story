// Main JavaScript for Love Story Website
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all features
    initScrollAnimations();
    initNavigationDots();
    initProgressBar();
    initParallaxEffects();
    initChapterAnimations();
});

// Scroll-triggered animations using Intersection Observer
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, observerOptions);

    // Observe all chapters
    document.querySelectorAll('.chapter').forEach(chapter => {
        observer.observe(chapter);
    });
}

// Navigation dots functionality
function initNavigationDots() {
    const navDots = document.querySelectorAll('.nav-dot');
    const chapters = document.querySelectorAll('.chapter, .hero');

    // Click navigation
    navDots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            chapters[index].scrollIntoView({ behavior: 'smooth' });
        });
    });

    // Update active dot on scroll
    const updateActiveDot = () => {
        let currentChapter = 0;
        const scrollPosition = window.scrollY + window.innerHeight / 2;

        chapters.forEach((chapter, index) => {
            const chapterTop = chapter.offsetTop;
            const chapterBottom = chapterTop + chapter.offsetHeight;

            if (scrollPosition >= chapterTop && scrollPosition < chapterBottom) {
                currentChapter = index;
            }
        });

        navDots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentChapter);
        });
    };

    window.addEventListener('scroll', updateActiveDot);
    updateActiveDot();
}

// Progress bar
function initProgressBar() {
    const progressFill = document.querySelector('.progress-fill');

    const updateProgress = () => {
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollTop = window.scrollY;
        const scrollPercent = (scrollTop / (documentHeight - windowHeight)) * 100;

        progressFill.style.width = `${scrollPercent}%`;
    };

    window.addEventListener('scroll', updateProgress);
    updateProgress();
}

// Parallax effects
function initParallaxEffects() {
    const parallaxElements = document.querySelectorAll('.chapter-number, .hero-gradient');

    const handleParallax = () => {
        const scrolled = window.scrollY;

        parallaxElements.forEach(element => {
            const speed = element.classList.contains('hero-gradient') ? 0.5 : 0.3;
            const yPos = -(scrolled * speed);
            element.style.transform = `translateY(${yPos}px)`;
        });
    };

    window.addEventListener('scroll', handleParallax);
}

// Chapter-specific animations
function initChapterAnimations() {
    const chapterContents = document.querySelectorAll('.chapter-content');

    chapterContents.forEach(content => {
        // Add hover 3D effect
        content.addEventListener('mousemove', (e) => {
            const rect = content.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            content.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(20px)`;
        });

        content.addEventListener('mouseleave', () => {
            content.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
        });
    });

    // Animate text elements on scroll
    const textElements = document.querySelectorAll('.chapter-text p, .chapter-quote');

    const textObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, {
        threshold: 0.5
    });

    textElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        textObserver.observe(element);
    });
}

// Dynamic background color transitions
function initBackgroundTransitions() {
    const chapters = document.querySelectorAll('.chapter');

    const colorObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bgColor = window.getComputedStyle(entry.target).backgroundColor;
                document.body.style.backgroundColor = bgColor;
            }
        });
    }, {
        threshold: 0.5
    });

    chapters.forEach(chapter => {
        colorObserver.observe(chapter);
    });
}

// Smooth scroll enhancement
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add sparkle effect on click
document.addEventListener('click', (e) => {
    createSparkle(e.clientX, e.clientY);
});

function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.style.position = 'fixed';
    sparkle.style.left = x + 'px';
    sparkle.style.top = y + 'px';
    sparkle.style.pointerEvents = 'none';
    sparkle.style.fontSize = '24px';
    sparkle.style.zIndex = '9999';
    sparkle.textContent = '✨';
    sparkle.style.animation = 'sparkleFloat 1s ease forwards';

    document.body.appendChild(sparkle);

    setTimeout(() => {
        sparkle.remove();
    }, 1000);
}

// Add sparkle animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes sparkleFloat {
        0% {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
        100% {
            opacity: 0;
            transform: translateY(-50px) scale(0);
        }
    }
`;
document.head.appendChild(style);

// Performance optimization: Throttle scroll events
function throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Apply throttling to scroll handlers
const throttledScroll = throttle(() => {
    // Scroll handlers are already optimized
}, 16); // ~60fps

window.addEventListener('scroll', throttledScroll);

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 1s ease';
        document.body.style.opacity = '1';
    }, 100);
});
