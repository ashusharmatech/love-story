class PhotoGallery {
    constructor() {
        this.init();
    }

    init() {
        // Wait for load to ensure DOM is ready
        window.addEventListener('load', () => this.renderGalleries());
    }

    async renderGalleries() {
        const chapters = document.querySelectorAll('.chapter');

        for (const chapter of chapters) {
            const chapterId = chapter.id;
            let photos = [];

            // 1. Try dynamic discovery first
            try {
                photos = await this.discoverPhotos(chapterId);
            } catch (e) {
                console.warn(`Dynamic discovery failed for ${chapterId}, falling back to manifest.`);
            }

            // 2. Fallback to manifest if dynamic discovery returns empty/fails
            if ((!photos || photos.length === 0) && typeof PHOTO_MANIFEST !== 'undefined') {
                photos = PHOTO_MANIFEST[chapterId] || [];
            }

            if (photos && photos.length > 0) {
                const content = chapter.querySelector('.chapter-content');
                if (content && !content.querySelector('.chapter-gallery')) {
                    const galleryHTML = this.createGalleryHTML(photos);
                    content.insertAdjacentHTML('beforeend', galleryHTML);
                }
            }
        }

        // Setup effects after rendering
        setTimeout(() => {
            this.setupInteractiveEffects();
            this.setupEntranceObserver();
        }, 100);
    }

    async discoverPhotos(chapterId) {
        const dirUrl = `photos/${chapterId}/`;
        try {
            const response = await fetch(dirUrl);
            if (!response.ok) return [];

            const text = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(text, 'text/html');
            const links = Array.from(doc.querySelectorAll('a'));

            return links
                .map(link => link.getAttribute('href'))
                .filter(href => {
                    const lower = href.toLowerCase();
                    return (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png'))
                        && !lower.includes('cover.jpg');
                })
                .map(filename => `${dirUrl}${filename}`);
        } catch (e) {
            return [];
        }
    }

    createGalleryHTML(photos) {
        return `
            <div class="chapter-gallery">
                <div class="gallery-grid">
                    ${photos.map((photoPath, index) => {
            return `
                            <div class="gallery-item-wrapper">
                                <div class="gallery-item">
                                    <div class="glare"></div>
                                    <img src="${photoPath}" alt="Memory" loading="lazy" onclick="openLightbox(this.src)">
                                </div>
                            </div>
                        `;
        }).join('')}
                </div>
            </div>
        `;
    }

    setupInteractiveEffects() {
        // Disabled for clean layout
    }

    setupEntranceObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    const items = entry.target.querySelectorAll('.gallery-item-wrapper');
                    items.forEach((item, index) => {
                        // Staggered entrance
                        setTimeout(() => {
                            item.classList.add('dealt');
                        }, index * 150);
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        document.querySelectorAll('.chapter-gallery').forEach(gallery => {
            observer.observe(gallery);
        });
    }
}

// Initialize
new PhotoGallery();
