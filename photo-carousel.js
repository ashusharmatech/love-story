// Photo Carousel Component
class PhotoCarousel {
    constructor() {
        this.carousels = new Map();
        this.init();
    }

    init() {
        this.setupCarousels();
    }

    async setupCarousels() {
        // Find all chapters
        const chapters = document.querySelectorAll('.chapter');

        for (const chapter of chapters) {
            const chapterId = chapter.id; // e.g., "chapter-1"
            const chapterNum = chapterId.replace('chapter-', '');
            const photoContainer = chapter.querySelector('.chapter-photo');

            if (!photoContainer) continue;

            const existingImg = photoContainer.querySelector('img');
            const initialPhotos = [];

            // Add the cover photo as the first slide
            if (existingImg) {
                initialPhotos.push({
                    src: existingImg.src,
                    caption: existingImg.alt || `Chapter ${chapterNum}`
                });
            }

            // check for additional photos 1.jpg to 10.jpg
            const additionalPhotos = await this.discoverPhotos(chapterNum);
            const allPhotos = [...initialPhotos, ...additionalPhotos];

            if (allPhotos.length > 0) {
                this.createCarousel(photoContainer, allPhotos, chapterId);
            }
        }
    }

    async discoverPhotos(chapterNum) {
        const photos = [];
        const maxPhotos = 10; // Check up to 10 photos per chapter

        // We try to load 1.jpg, 2.jpg, etc.
        // Since we can't directory list, we verify if file exists via fetch HEAD/GET
        for (let i = 1; i <= maxPhotos; i++) {
            const src = `photos/chapter-${chapterNum}/${i}.jpg`;
            try {
                const response = await fetch(src, { method: 'HEAD' });
                if (response.ok) {
                    photos.push({
                        src: src,
                        caption: `Chapter ${chapterNum} - Photo ${i}`
                    });
                } else {
                    // If 1.jpg is missing, we stop? Or we try a few more gaps?
                    // Usually safe to stop if strict naming is followed.
                    // But let's allow gaps just in case or stop at first error to avoid 404 spam.
                    if (i === 1 && !response.ok) {
                        // proceed to check others? No, probably sequential.
                    }
                }
            } catch (e) {
                // Ignore network errors
            }
        }
        return photos;
    }

    createCarousel(container, photos, chapterId) {
        // If only 1 photo, no carousel needed (default HTML is fine), 
        // but we might want the styling of the carousel container to be consistent.
        // If we have just 1 photo and it's checks out, we technically don't need to do anything 
        // if the HTML already has it. But rewriting it ensures consistent "carousel" class wrapper.

        if (photos.length === 0) return; // Need at least 1 photo

        container.innerHTML = `
            <div class="carousel" data-chapter="${chapterId}">
                <div class="carousel-track">
                    ${photos.map((photo, index) => `
                        <div class="carousel-slide ${index === 0 ? 'active' : ''}" data-index="${index}">
                            <img src="${photo.src}" alt="${photo.caption}" class="carousel-image">
                            <div class="carousel-caption">${photo.caption}</div>
                        </div>
                    `).join('')}
                </div>
                ${photos.length > 1 ? `
                    <button class="carousel-btn carousel-prev" aria-label="Previous photo">❮</button>
                    <button class="carousel-btn carousel-next" aria-label="Next photo">❯</button>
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
            this.setupCarouselControls(container, chapterId, photos.length);
        }
    }

    setupCarouselControls(container, chapterId, count) {
        const carousel = container.querySelector('.carousel');
        const prevBtn = carousel.querySelector('.carousel-prev');
        const nextBtn = carousel.querySelector('.carousel-next');
        const indicators = carousel.querySelectorAll('.carousel-indicator');
        const slides = carousel.querySelectorAll('.carousel-slide');
        let currentIndex = 0;

        const updateSlide = (index) => {
            slides.forEach(s => s.classList.remove('active'));
            indicators.forEach(i => i.classList.remove('active'));

            slides[index].classList.add('active');
            indicators[index].classList.add('active');
            currentIndex = index;
        };

        const next = () => updateSlide((currentIndex + 1) % count);
        const prev = () => updateSlide((currentIndex - 1 + count) % count);

        prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prev(); });
        nextBtn.addEventListener('click', (e) => { e.stopPropagation(); next(); });

        indicators.forEach((ind, i) => {
            ind.addEventListener('click', (e) => { e.stopPropagation(); updateSlide(i); });
        });

        // Touch support
        let touchStartX = 0;
        carousel.addEventListener('touchstart', e => touchStartX = e.changedTouches[0].screenX, { passive: true });
        carousel.addEventListener('touchend', e => {
            if (touchStartX - e.changedTouches[0].screenX > 50) next();
            if (e.changedTouches[0].screenX - touchStartX > 50) prev();
        }, { passive: true });
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => new PhotoCarousel());
