// Photo Gallery Component (Replaces Carousel)
class PhotoGallery {
    constructor() {
        this.init();
    }

    init() {
        this.setupGalleries();
    }

    async setupGalleries() {
        // Find all chapters
        const chapters = document.querySelectorAll('.chapter');

        for (const chapter of chapters) {
            const chapterId = chapter.id; // e.g., "chapter-1"
            const chapterNum = chapterId.replace('chapter-', '');
            const chapterContent = chapter.querySelector('.chapter-content');

            if (!chapterContent) continue;

            // Discover additional photos (1.jpg to 10.jpg)
            const photos = await this.discoverPhotos(chapterNum);

            if (photos.length > 0) {
                this.createGallery(chapterContent, photos, chapterNum);
            }
        }
    }

    async discoverPhotos(chapterNum) {
        const photos = [];
        const maxPhotos = 10; // Check up to 10 photos per chapter

        // We try to load 1.jpg, 2.jpg, etc.
        for (let i = 1; i <= maxPhotos; i++) {
            const src = `photos/chapter-${chapterNum}/${i}.jpg`;
            try {
                const response = await fetch(src, { method: 'HEAD' });
                if (response.ok) {
                    photos.push({
                        src: src,
                        caption: `Chapter ${chapterNum} - Photo ${i}`
                    });
                }
            } catch (e) {
                // Ignore network errors
            }
        }
        return photos;
    }

    createGallery(container, photos, chapterNum) {
        // Create gallery container
        const gallery = document.createElement('div');
        gallery.className = 'chapter-gallery';
        gallery.innerHTML = photos.map(photo => `
            <div class="gallery-item">
                <img src="${photo.src}" alt="${photo.caption}" loading="lazy">
            </div>
        `).join('');

        // Append to end of chapter content
        container.appendChild(gallery);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => new PhotoGallery());
