class PhotoGallery {
    constructor() {
        this.init();
    }

    init() {
        // Wait for manifest if it's not ready
        if (typeof PHOTO_MANIFEST === 'undefined') {
            window.addEventListener('load', () => this.renderGalleries());
        } else {
            this.renderGalleries();
        }
    }

    renderGalleries() {
        if (typeof PHOTO_MANIFEST === 'undefined') return;

        const chapters = document.querySelectorAll('.chapter');

        chapters.forEach(chapter => {
            const chapterId = chapter.id;
            const photos = PHOTO_MANIFEST[chapterId];

            if (photos && photos.length > 0) {
                const content = chapter.querySelector('.chapter-content');
                if (content) {
                    // Check if gallery already exists to avoid duplicates
                    if (!content.querySelector('.chapter-gallery')) {
                        const galleryHTML = this.createGalleryHTML(photos);
                        content.insertAdjacentHTML('beforeend', galleryHTML);
                    }
                }
            }
        });
    }

    createGalleryHTML(photos) {
        return `
            <div class="chapter-gallery">
                <h4 class="gallery-title">Memories</h4>
                <div class="gallery-grid">
                    ${photos.map((photoPath, index) => {
            // Random rotation between -5 and 5 degrees
            const rotation = Math.random() * 10 - 5;
            // Random float duration between 3 and 6s
            const floatDuration = 3 + Math.random() * 3;
            // Random float delay
            const floatDelay = Math.random() * 2;

            return `
                            <div class="gallery-item" style="
                                --rotation: ${rotation}deg; 
                                --float-duration: ${floatDuration}s;
                                --float-delay: ${floatDelay}s;
                            ">
                                <img src="${photoPath}" alt="Memory" loading="lazy" onclick="openLightbox(this.src)">
                            </div>
                        `;
        }).join('')}
                </div>
            </div>
        `;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => new PhotoGallery());
