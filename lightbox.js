// Photo Lightbox - Full Screen Photo Viewer
class PhotoLightbox {
    constructor() {
        this.currentIndex = 0;
        this.photos = [];
        this.init();
    }

    init() {
        this.createLightboxHTML();
        this.setupPhotoListeners();
        this.setupKeyboardNav();
    }

    createLightboxHTML() {
        const lightboxHTML = `
            <div class="lightbox" id="photoLightbox">
                <div class="lightbox-overlay"></div>
                <div class="lightbox-content">
                    <button class="lightbox-close" id="lightboxClose">✕</button>
                    <button class="lightbox-prev" id="lightboxPrev">‹</button>
                    <button class="lightbox-next" id="lightboxNext">›</button>
                    <div class="lightbox-image-container">
                        <img src="" alt="" id="lightboxImage" class="lightbox-image">
                        <div class="lightbox-caption" id="lightboxCaption"></div>
                    </div>
                    <div class="lightbox-counter" id="lightboxCounter"></div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', lightboxHTML);
        this.setupLightboxListeners();
    }

    setupPhotoListeners() {
        // Make all chapter photos clickable (cover + gallery)
        document.addEventListener('click', (e) => {
            if (e.target.matches('.chapter-photo img') || e.target.matches('.chapter-gallery img')) {
                this.openLightbox(e.target);
            }
        });
    }

    setupLightboxListeners() {
        document.getElementById('lightboxClose').addEventListener('click', () => this.closeLightbox());
        document.getElementById('lightboxPrev').addEventListener('click', () => this.showPrevious());
        document.getElementById('lightboxNext').addEventListener('click', () => this.showNext());

        const overlay = document.querySelector('.lightbox-overlay');
        if (overlay) overlay.addEventListener('click', () => this.closeLightbox());
    }

    setupKeyboardNav() {
        document.addEventListener('keydown', (e) => {
            const lightbox = document.getElementById('photoLightbox');
            if (!lightbox || !lightbox.classList.contains('active')) return;

            if (e.key === 'Escape') this.closeLightbox();
            if (e.key === 'ArrowLeft') this.showPrevious();
            if (e.key === 'ArrowRight') this.showNext();
        });
    }

    openLightbox(imgElement) {
        // Get all photos in the same chapter
        const chapter = imgElement.closest('.chapter-content');
        if (!chapter) return;

        // Collect both cover photo and gallery photos
        this.photos = Array.from(chapter.querySelectorAll('.chapter-photo img, .chapter-gallery img'));
        this.currentIndex = this.photos.indexOf(imgElement);

        this.showPhoto(this.currentIndex);
        const lightbox = document.getElementById('photoLightbox');
        if (lightbox) {
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    closeLightbox() {
        document.getElementById('photoLightbox').classList.remove('active');
        document.body.style.overflow = '';
    }

    showPhoto(index) {
        const photo = this.photos[index];
        const lightboxImg = document.getElementById('lightboxImage');
        const caption = document.getElementById('lightboxCaption');
        const counter = document.getElementById('lightboxCounter');

        lightboxImg.src = photo.src;
        lightboxImg.alt = photo.alt;
        caption.textContent = photo.alt || '';
        counter.textContent = `${index + 1} / ${this.photos.length}`;

        // Show/hide navigation buttons
        document.getElementById('lightboxPrev').style.display = index > 0 ? 'block' : 'none';
        document.getElementById('lightboxNext').style.display = index < this.photos.length - 1 ? 'block' : 'none';
    }

    showPrevious() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.showPhoto(this.currentIndex);
        }
    }

    showNext() {
        if (this.currentIndex < this.photos.length - 1) {
            this.currentIndex++;
            this.showPhoto(this.currentIndex);
        }
    }
}

// Initialize lightbox
document.addEventListener('DOMContentLoaded', () => {
    new PhotoLightbox();
});
