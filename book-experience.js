// Enhanced Book Experience with Drag-to-Flip
class BookExperience {
    constructor() {
        this.currentPage = 0;
        this.pages = [];
        this.isFlipping = false;
        this.isMobile = window.innerWidth <= 1024;
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;

        this.init();
    }

    init() {
        this.createBookStructure();
        this.setupDragControls();
        this.setupKeyboardControls();
        this.setupTouchControls();
        this.setupChapterMenu();
        this.updatePageDisplay();

        // Handle resize
        window.addEventListener('resize', () => {
            const wasMobile = this.isMobile;
            this.isMobile = window.innerWidth <= 1024;
            if (wasMobile !== this.isMobile) {
                this.updatePageDisplay();
            }
        });
    }

    createBookStructure() {
        // Get all chapters
        const chapters = document.querySelectorAll('.chapter, .hero');
        const statsSection = document.getElementById('statistics');

        // Create book wrapper
        const bookWrapper = document.createElement('div');
        bookWrapper.className = 'book-wrapper';

        const bookContainer = document.createElement('div');
        bookContainer.className = 'book-container';

        const book = document.createElement('div');
        book.className = 'book';
        book.id = 'book';

        // Create pages from chapters
        this.pages = [];

        // Cover page (from hero)
        const hero = document.querySelector('.hero');
        if (hero) {
            this.pages.push({
                type: 'cover',
                content: this.createCoverPage(hero),
                chapter: 0
            });
        }

        // Statistics page
        if (statsSection) {
            this.pages.push({
                type: 'stats',
                content: this.createStatsPage(statsSection),
                chapter: 0
            });
        }

        // Chapter pages
        chapters.forEach((chapter, index) => {
            if (chapter.classList.contains('hero')) return;

            const chapterContent = this.createChapterPage(chapter, index);
            this.pages.push({
                type: 'chapter',
                content: chapterContent,
                chapter: index
            });
        });

        // Hide original content
        document.body.style.display = 'none';

        // Build book
        bookContainer.appendChild(book);
        bookWrapper.appendChild(bookContainer);

        // Add navigation
        bookWrapper.appendChild(this.createNavigation());

        // Add chapter menu
        bookWrapper.appendChild(this.createChapterMenuHTML());

        // Add drag instruction
        bookWrapper.appendChild(this.createDragInstruction());

        // Insert book into body
        document.body.insertAdjacentElement('afterbegin', bookWrapper);
        document.body.style.display = '';

        // Initial render
        this.renderPages();
    }

    createCoverPage(hero) {
        const title = hero.querySelector('.hero-title')?.textContent || 'Our Story';
        const subtitle = hero.querySelector('.hero-subtitle')?.textContent || '';

        return `
            <div class="page-content page-cover">
                <div class="cover-hearts">❤️ 💕 ✨</div>
                <h1 class="cover-title">${title}</h1>
                <p class="cover-subtitle">${subtitle}</p>
                <div class="cover-hearts">💖 💑 🌟</div>
            </div>
        `;
    }

    createStatsPage(statsSection) {
        return `
            <div class="page-content">
                ${statsSection.innerHTML}
            </div>
        `;
    }

    createChapterPage(chapter, index) {
        const year = chapter.querySelector('.chapter-year')?.textContent || '';
        const title = chapter.querySelector('.chapter-title')?.textContent || '';
        const subtitle = chapter.querySelector('.chapter-subtitle')?.textContent || '';
        const text = chapter.querySelector('.chapter-text')?.innerHTML || '';
        const quote = chapter.querySelector('.chapter-quote')?.innerHTML || '';
        const photo = chapter.querySelector('.chapter-photo, .carousel')?.outerHTML || '';

        return `
            <div class="page-content">
                <div class="page-chapter-year">${year}</div>
                <h2 class="page-chapter-title">${title}</h2>
                <h3 class="page-chapter-subtitle">${subtitle}</h3>
                ${photo}
                <div class="page-text">${text}</div>
                ${quote ? `<div class="page-quote">${quote}</div>` : ''}
                
                ${this.createPhotoGallery(chapter.id)}
            </div>
        `;
    }

    createPhotoGallery(chapterId) {
        if (typeof PHOTO_MANIFEST === 'undefined' || !PHOTO_MANIFEST[chapterId] || PHOTO_MANIFEST[chapterId].length === 0) {
            return '';
        }

        const photos = PHOTO_MANIFEST[chapterId];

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

    // Helper for lightbox (if not already strictly defined in global scope or needed here)
    // Note: The existing lightbox.js likely handles the opening, but we added onclick above just in case.
    // Ideally we rely on the existing lightbox structure if compatible, or just simple open.


    renderPages() {
        const book = document.getElementById('book');
        if (!book) return;

        book.innerHTML = '';

        const spread = document.createElement('div');
        spread.className = 'book-spread';

        if (this.isMobile) {
            // Single page view
            const currentPageData = this.pages[this.currentPage];
            if (currentPageData) {
                const page = document.createElement('div');
                page.className = 'book-page page-right';
                page.innerHTML = currentPageData.content;

                // Add page number
                const pageNum = document.createElement('div');
                pageNum.className = 'page-number';
                pageNum.textContent = this.currentPage + 1;
                page.appendChild(pageNum);

                // Add page corner for next page
                if (this.currentPage + 1 < this.pages.length) {
                    const corner = document.createElement('div');
                    corner.className = 'page-corner';
                    corner.dataset.action = 'next';
                    page.appendChild(corner);
                }

                spread.appendChild(page);
            }
        } else {
            // Double page spread
            const leftPageIndex = this.currentPage % 2 === 0 ? this.currentPage : this.currentPage - 1;
            const rightPageIndex = leftPageIndex + 1;

            // Left page
            if (leftPageIndex >= 0 && leftPageIndex < this.pages.length) {
                const leftPage = document.createElement('div');
                leftPage.className = 'book-page page-left';
                leftPage.innerHTML = this.pages[leftPageIndex].content;

                const pageNum = document.createElement('div');
                pageNum.className = 'page-number';
                pageNum.textContent = leftPageIndex + 1;
                leftPage.appendChild(pageNum);

                spread.appendChild(leftPage);
            }

            // Right page
            if (rightPageIndex < this.pages.length) {
                const rightPage = document.createElement('div');
                rightPage.className = 'book-page page-right';
                rightPage.innerHTML = this.pages[rightPageIndex].content;

                const pageNum = document.createElement('div');
                pageNum.className = 'page-number';
                pageNum.textContent = rightPageIndex + 1;
                rightPage.appendChild(pageNum);

                // Add page corner for next page
                if (rightPageIndex + 2 < this.pages.length) {
                    const corner = document.createElement('div');
                    corner.className = 'page-corner';
                    corner.dataset.action = 'next';
                    rightPage.appendChild(corner);
                }

                spread.appendChild(rightPage);
            }
        }

        book.appendChild(spread);
        this.updateNavButtons();
    }

    createNavigation() {
        const nav = document.createElement('div');
        nav.className = 'book-nav';
        nav.innerHTML = `
            <div class="page-indicator" id="pageIndicator">Page 1 of ${this.pages.length}</div>
            <button class="chapter-menu-btn" id="chapterMenuBtn">Chapters</button>
        `;
        return nav;
    }

    createDragInstruction() {
        const instruction = document.createElement('div');
        instruction.className = 'drag-instruction';
        instruction.textContent = 'Drag the corner to turn the page →';

        // Hide after 5 seconds
        setTimeout(() => {
            instruction.style.display = 'none';
        }, 5000);

        return instruction;
    }

    setupDragControls() {
        document.addEventListener('mousedown', (e) => {
            const corner = e.target.closest('.page-corner');
            if (corner && !this.isFlipping) {
                this.isDragging = true;
                this.dragStartX = e.clientX;
                this.dragStartY = e.clientY;

                const page = corner.closest('.book-page');
                if (page) {
                    page.classList.add('curling');
                }
            }
        });

        document.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const deltaX = e.clientX - this.dragStartX;
                const deltaY = e.clientY - this.dragStartY;

                // Calculate curl amount based on drag distance
                const curlAmount = Math.min(Math.abs(deltaX) / 200, 1);
                const page = document.querySelector('.book-page.curling');

                if (page && deltaX < -50) { // Dragging left
                    page.style.transform = `rotateY(${-curlAmount * 30}deg)`;
                }
            }
        });

        document.addEventListener('mouseup', (e) => {
            if (this.isDragging) {
                const deltaX = e.clientX - this.dragStartX;
                const page = document.querySelector('.book-page.curling');

                if (page) {
                    page.classList.remove('curling');
                    page.style.transform = '';
                }

                // If dragged enough, flip the page
                if (deltaX < -100) {
                    this.nextPage();
                }

                this.isDragging = false;
            }
        });
    }

    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (this.isFlipping) return;

            switch (e.key) {
                case 'ArrowLeft':
                case 'PageUp':
                    e.preventDefault();
                    this.previousPage();
                    break;
                case 'ArrowRight':
                case 'PageDown':
                case ' ':
                    e.preventDefault();
                    this.nextPage();
                    break;
                case 'Home':
                    e.preventDefault();
                    this.goToPage(0);
                    break;
                case 'End':
                    e.preventDefault();
                    this.goToPage(this.pages.length - 1);
                    break;
            }
        });
    }

    setupTouchControls() {
        let touchStartX = 0;
        let touchEndX = 0;

        document.addEventListener('touchstart', (e) => {
            const corner = e.target.closest('.page-corner');
            if (corner) {
                touchStartX = e.changedTouches[0].screenX;
            }
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            const corner = e.target.closest('.page-corner');
            if (corner) {
                touchEndX = e.changedTouches[0].screenX;
                const diff = touchStartX - touchEndX;

                if (diff > 50) {
                    this.nextPage();
                }
            }
        }, { passive: true });
    }

    nextPage() {
        if (this.isFlipping) return;

        const increment = this.isMobile ? 1 : 2;
        if (this.currentPage + increment < this.pages.length) {
            this.flipPage(this.currentPage + increment);
        }
    }

    previousPage() {
        if (this.isFlipping) return;

        const decrement = this.isMobile ? 1 : 2;
        if (this.currentPage - decrement >= 0) {
            this.flipPage(this.currentPage - decrement);
        }
    }

    goToPage(pageIndex) {
        if (this.isFlipping || pageIndex === this.currentPage) return;
        if (pageIndex < 0 || pageIndex >= this.pages.length) return;

        this.flipPage(pageIndex);
    }

    flipPage(newPage) {
        this.isFlipping = true;
        this.currentPage = newPage;

        // Add flip animation
        const pages = document.querySelectorAll('.book-page');
        pages.forEach(page => {
            page.classList.add('flipping');
        });

        setTimeout(() => {
            this.renderPages();
            this.isFlipping = false;
        }, 400);
    }

    updatePageDisplay() {
        this.renderPages();
    }

    updateNavButtons() {
        const indicator = document.getElementById('pageIndicator');

        if (indicator) {
            indicator.textContent = `Page ${this.currentPage + 1} of ${this.pages.length}`;
        }
    }

    createChapterMenuHTML() {
        const overlay = document.createElement('div');
        overlay.className = 'chapter-menu-overlay';
        overlay.id = 'chapterMenuOverlay';

        const menu = document.createElement('div');
        menu.className = 'chapter-menu';
        menu.id = 'chapterMenu';

        const chapters = [
            { title: 'Our Story Begins', year: '2009', page: 0 },
            { title: 'Statistics', year: 'Our Journey', page: 1 },
            { title: 'First Meet', year: '2009', page: 2 },
            { title: '6 December 2009', year: 'December 2009', page: 3 },
            { title: 'Magarpatta Days', year: '2009-2010', page: 4 },
            { title: 'A Year Later', year: '2010', page: 5 },
            { title: 'Choosing Us', year: 'December 2012', page: 6 },
            { title: 'Our First Home', year: '2012-2013', page: 7 },
            { title: 'Our Real Honeymoon', year: 'December 2013', page: 8 },
            { title: 'Our Leap of Faith', year: 'November 2024', page: 9 },
            { title: 'Our NICU Days', year: '2025', page: 10 },
            { title: 'Coming Home', year: '2025', page: 11 },
            { title: 'Sixteen Years of Us', year: '2009 - Forever', page: 12 }
        ];

        menu.innerHTML = `
            <h3>Table of Contents</h3>
            <ul class="chapter-list">
                ${chapters.map((ch, i) => `
                    <li class="chapter-list-item ${i === 0 ? 'active' : ''}" data-page="${ch.page}">
                        <div class="chapter-list-title">${ch.title}</div>
                        <div class="chapter-list-year">${ch.year}</div>
                    </li>
                `).join('')}
            </ul>
        `;

        const container = document.createElement('div');
        container.appendChild(overlay);
        container.appendChild(menu);

        return container;
    }

    setupChapterMenu() {
        document.addEventListener('click', (e) => {
            const menuOverlay = document.getElementById('chapterMenuOverlay');
            const menu = document.getElementById('chapterMenu');

            if (e.target.closest('.chapter-list-item')) {
                const page = parseInt(e.target.closest('.chapter-list-item').dataset.page);
                this.goToPage(page);
                this.toggleChapterMenu();
            } else if (e.target === menuOverlay) {
                this.toggleChapterMenu();
            } else if (e.target.closest('#chapterMenuBtn')) {
                this.toggleChapterMenu();
            }
        });
    }

    toggleChapterMenu() {
        const overlay = document.getElementById('chapterMenuOverlay');
        const menu = document.getElementById('chapterMenu');

        if (overlay && menu) {
            overlay.classList.toggle('active');
            menu.classList.toggle('active');
        }
    }
}

// Initialize book experience when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new BookExperience();
    });
} else {
    new BookExperience();
}
