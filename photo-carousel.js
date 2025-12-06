// Photo Carousel Component
class PhotoCarousel {
    constructor() {
        this.carousels = new Map();
        this.init();
    }

    init() {
        this.setupCarousels();
        this.setupKeyboardNavigation();
    }

    setupCarousels() {
        // Define photos for each chapter
        const chapterPhotos = {
            1: [
                { src: 'photos/chapter1-1.jpg', caption: 'First meeting in Jaipur' },
                { src: 'photos/chapter1-2.jpg', caption: 'Amdocs interview, Pune' },
                { src: 'photos/chapter1-3.jpg', caption: 'The beginning of us' }
            ],
            2: [
                { src: 'photos/chapter2-1.jpg', caption: 'Guest house arrival' },
                { src: 'photos/chapter2-2.jpg', caption: 'Our first dinner together' },
                { src: 'photos/chapter2-3.jpg', caption: 'That memorable night' }
            ],
            3: [
                { src: 'photos/chapter3-1.jpg', caption: 'Magarpatta City' },
                { src: 'photos/chapter3-2.jpg', caption: 'Lunch at Tower 2' },
                { src: 'photos/chapter3-3.jpg', caption: 'Our daily routine' }
            ],
            5: [
                { src: 'photos/chapter5-1.jpg', caption: 'Engagement day' },
                { src: 'photos/chapter5-2.jpg', caption: 'Pink lehenga moment' },
                { src: 'photos/chapter5-3.jpg', caption: 'Wedding celebrations' }
            ],
            7: [
                { src: 'photos/chapter7-1.jpg', caption: 'Shimla honeymoon' },
                { src: 'photos/chapter7-2.jpg', caption: 'Woodland Heritage' },
                { src: 'photos/chapter7-3.jpg', caption: 'Mall Road walks' }
            ],
            10: [
                { src: 'photos/chapter10-1.jpg', caption: 'Naksh coming home' },
                { src: 'photos/chapter10-2.jpg', caption: 'First moments together' },
                { src: 'photos/chapter10-3.jpg', caption: 'Our little family' }
            ]
        };

        // Replace single photo placeholders with carousels
        Object.entries(chapterPhotos).forEach(([chapterNum, photos]) => {
            const chapter = document.getElementById(`chapter-${chapterNum}`);
            if (!chapter) return;

            const photoContainer = chapter.querySelector('.chapter-photo');
            if (!photoContainer) return;

            this.createCarousel(photoContainer, photos, chapterNum);
        });
    }

    createCarousel(container, photos, chapterId) {
        container.innerHTML = `
            <div class="carousel" data-chapter="${chapterId}">
                <div class="carousel-track">
                    ${photos.map((photo, index) => `
                        <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
                            <div class="photo-placeholder">
                                <div class="photo-icon">📷</div>
                                <div class="photo-caption">${photo.caption}</div>
                                <div class="photo-hint">Add photo: ${photo.src}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                ${photos.length > 1 ? `
                    <button class="carousel-btn carousel-prev" aria-label="Previous photo">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                    </button>
                    <button class="carousel-btn carousel-next" aria-label="Next photo">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                    </button>
                    <div class="carousel-indicators">
                        ${photos.map((_, index) => `
                            <button class="carousel-indicator ${index === 0 ? 'active' : ''}" 
                                    data-index="${index}" 
                                    aria-label="Go to photo ${index + 1}">
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;

        if (photos.length > 1) {
            this.setupCarouselControls(container, chapterId);
        }
    }

    setupCarouselControls(container, chapterId) {
        const carousel = container.querySelector('.carousel');
        const prevBtn = carousel.querySelector('.carousel-prev');
        const nextBtn = carousel.querySelector('.carousel-next');
        const indicators = carousel.querySelectorAll('.carousel-indicator');
        const slides = carousel.querySelectorAll('.carousel-slide');

        let currentIndex = 0;

        const goToSlide = (index) => {
            // Remove active class from all slides and indicators
            slides.forEach(slide => slide.classList.remove('active'));
            indicators.forEach(indicator => indicator.classList.remove('active'));

            // Add active class to current slide and indicator
            slides[index].classList.add('active');
            indicators[index].classList.add('active');

            currentIndex = index;
        };

        const nextSlide = () => {
            const nextIndex = (currentIndex + 1) % slides.length;
            goToSlide(nextIndex);
        };

        const prevSlide = () => {
            const prevIndex = (currentIndex - 1 + slides.length) % slides.length;
            goToSlide(prevIndex);
        };

        // Button controls
        if (prevBtn) prevBtn.addEventListener('click', prevSlide);
        if (nextBtn) nextBtn.addEventListener('click', nextSlide);

        // Indicator controls
        indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => goToSlide(index));
        });

        // Touch/swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        carousel.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        carousel.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });

        const handleSwipe = () => {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    nextSlide();
                } else {
                    prevSlide();
                }
            }
        };

        // Auto-advance (optional)
        let autoAdvanceInterval;
        const startAutoAdvance = () => {
            autoAdvanceInterval = setInterval(nextSlide, 5000);
        };

        const stopAutoAdvance = () => {
            clearInterval(autoAdvanceInterval);
        };

        // Pause auto-advance on hover
        carousel.addEventListener('mouseenter', stopAutoAdvance);
        carousel.addEventListener('mouseleave', startAutoAdvance);

        // Start auto-advance
        startAutoAdvance();

        // Store carousel instance
        this.carousels.set(chapterId, {
            goToSlide,
            nextSlide,
            prevSlide,
            currentIndex: () => currentIndex
        });
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Only handle if a carousel is in view
            const activeCarousel = document.querySelector('.carousel:hover');
            if (!activeCarousel) return;

            const chapterId = activeCarousel.dataset.chapter;
            const carousel = this.carousels.get(chapterId);
            if (!carousel) return;

            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                carousel.prevSlide();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                carousel.nextSlide();
            }
        });
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new PhotoCarousel();
    });
} else {
    new PhotoCarousel();
}
