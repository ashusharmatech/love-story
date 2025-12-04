// Visual Timeline Component
class VisualTimeline {
    constructor() {
        this.milestones = [
            { year: '2009', title: 'First Meet', chapter: 1, icon: '💫' },
            { year: 'Dec 2009', title: 'The Night Everything Shifted', chapter: 2, icon: '✨' },
            { year: '2009-2010', title: 'Magarpatta Days', chapter: 3, icon: '🏢' },
            { year: '2010', title: 'A Year Later', chapter: 4, icon: '🏍️' },
            { year: 'Dec 2012', title: 'Choosing Us', chapter: 5, icon: '💍' },
            { year: '2012-2013', title: 'Our First Home', chapter: 6, icon: '🏠' },
            { year: 'Dec 2013', title: 'Shimla Honeymoon', chapter: 7, icon: '🏔️' },
            { year: 'Nov 2024', title: 'Becoming Parents', chapter: 8, icon: '🤰' },
            { year: '2025', title: 'NICU Days', chapter: 9, icon: '💪' },
            { year: '2025', title: 'Coming Home', chapter: 10, icon: '👶' },
            { year: '2009-Forever', title: 'Sixteen Years of Us', chapter: 11, icon: '❤️' }
        ];

        this.init();
    }

    init() {
        this.createTimeline();
        this.setupScrollTracking();
    }

    createTimeline() {
        const timelineHTML = `
            <div class="visual-timeline" id="visualTimeline">
                <div class="timeline-header">
                    <h3>Our Journey</h3>
                    <button class="timeline-toggle" id="timelineToggle">◀</button>
                </div>
                <div class="timeline-content">
                    <div class="timeline-line">
                        <div class="timeline-progress" id="timelineProgress"></div>
                    </div>
                    <div class="timeline-milestones">
                        ${this.milestones.map((milestone, index) => `
                            <div class="timeline-milestone" data-chapter="${milestone.chapter}" data-index="${index}">
                                <div class="milestone-dot">
                                    <span class="milestone-icon">${milestone.icon}</span>
                                </div>
                                <div class="milestone-info">
                                    <div class="milestone-year">${milestone.year}</div>
                                    <div class="milestone-title">${milestone.title}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', timelineHTML);
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Click milestone to scroll to chapter
        document.querySelectorAll('.timeline-milestone').forEach(milestone => {
            milestone.addEventListener('click', () => {
                const chapterNum = milestone.dataset.chapter;
                const chapterElement = document.getElementById(`chapter-${chapterNum}`);
                if (chapterElement) {
                    chapterElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // Toggle timeline visibility
        document.getElementById('timelineToggle').addEventListener('click', () => {
            document.getElementById('visualTimeline').classList.toggle('collapsed');
        });
    }

    setupScrollTracking() {
        window.addEventListener('scroll', () => {
            this.updateActiveChapter();
            this.updateProgress();
        });
    }

    updateActiveChapter() {
        const chapters = document.querySelectorAll('.chapter, .hero');
        let activeChapter = 0;

        chapters.forEach((chapter, index) => {
            const rect = chapter.getBoundingClientRect();
            if (rect.top < window.innerHeight / 2 && rect.bottom > window.innerHeight / 2) {
                activeChapter = index;
            }
        });

        // Update active milestone
        document.querySelectorAll('.timeline-milestone').forEach((milestone, index) => {
            if (index === activeChapter) {
                milestone.classList.add('active');
            } else {
                milestone.classList.remove('active');
            }
        });
    }

    updateProgress() {
        const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        document.getElementById('timelineProgress').style.height = scrollPercent + '%';
    }
}

// Initialize timeline
document.addEventListener('DOMContentLoaded', () => {
    new VisualTimeline();
});
