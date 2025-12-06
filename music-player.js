// YouTube Music Player for Love Story Website
class MusicPlayer {
    constructor() {
        this.currentChapter = 0;
        this.isPlaying = false;
        this.player = null;
        this.playerReady = false;
        this.volume = 0.5;
        this.apiLoadTimeout = null;
        this.lastChapterChangeTime = 0;
        this.chapterChangeDebounce = 2000; // 2 seconds minimum between auto-changes
        this.minPlayDuration = 5000; // Minimum 5 seconds before allowing auto-switch

        // YouTube video IDs for each chapter's song
        this.playlist = [
            { chapter: 0, title: "Man Mast Magan", videoId: "xitd9mEZIHk" },
            { chapter: 1, title: "Pardesia", videoId: "N4wK3NtVRT0" },
            { chapter: 2, title: "Suno na ", videoId: "RD5tpBbrtu7yU" },
            { chapter: 3, title: "Shukran Allah - Kurbaan", videoId: "7-rXm5PWlHs" },
            { chapter: 4, title: "Ullam Paadum", videoId: "e8dLwwJ1dsE" },
            { chapter: 5, title: "Raabta - Arijit Singh", videoId: "Jmg7OIpKEAc" },
            { chapter: 6, title: "Dil Dhadakne Do", videoId: "3mZyHBhZcz0" },
            { chapter: 7, title: "Jab Koi Baat (Acoustic) - Atif Aslam", videoId: "YR12Z8f1Dh8" },
            { chapter: 8, title: "Tu Jo Mila (Reprise)", videoId: "aETz_dRDEqg" },
            { chapter: 9, title: "Agar Tum Saath Ho - Tamasha", videoId: "sK7riqg2mr4" },
            { chapter: 10, title: "Main Tera - Arijit Singh", videoId: "FJgRJwtkLJE" },
            { chapter: 11, title: "Perfect (Acoustic) - Ed Sheeran", videoId: "XpUWAMsGTKE" }
        ];

        this.init();
    }

    init() {
        this.createPlayerUI();
        this.loadYouTubeAPI();
        this.setupEventListeners();
    }

    createPlayerUI() {
        const playerHTML = `
            <div class="music-player" id="musicPlayer">
                <div class="player-controls">
                    <button class="player-btn" id="prevBtn" title="Previous">⏮</button>
                    <button class="player-btn play-pause" id="playPauseBtn" title="Play">▶</button>
                    <button class="player-btn" id="nextBtn" title="Next">⏭</button>
                </div>
                <div class="player-info">
                    <div class="song-title" id="songTitle">Loading player...</div>
                    <div class="player-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" id="progressFill"></div>
                        </div>
                    </div>
                </div>
                <div class="player-volume">
                    <button class="player-btn volume-btn" id="volumeBtn" title="Volume">🔊</button>
                    <input type="range" class="volume-slider" id="volumeSlider" min="0" max="100" value="50">
                </div>
                <button class="player-close" id="closePlayer" title="Close">✕</button>
            </div>
            <div id="ytPlayer" style="display: none;"></div>
        `;

        document.body.insertAdjacentHTML('beforeend', playerHTML);
    }

    loadYouTubeAPI() {
        // Check if YouTube API is already loaded
        if (window.YT && window.YT.Player) {
            this.initializePlayer();
            return;
        }

        // Set timeout for API loading
        this.apiLoadTimeout = setTimeout(() => {
            if (!this.playerReady) {
                console.error('YouTube API failed to load within timeout');
                this.showError('Music player unavailable');
            }
        }, 10000); // 10 second timeout

        // Load YouTube IFrame API
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.onerror = () => {
            console.error('Failed to load YouTube API script');
            this.showError('Music player unavailable');
        };
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

        // YouTube API ready callback
        window.onYouTubeIframeAPIReady = () => {
            clearTimeout(this.apiLoadTimeout);
            this.initializePlayer();
        };
    }

    initializePlayer() {
        try {
            this.player = new YT.Player('ytPlayer', {
                height: '0',
                width: '0',
                videoId: this.playlist[1].videoId,
                playerVars: {
                    autoplay: 0,
                    controls: 0,
                    disablekb: 1,
                    fs: 0,
                    modestbranding: 1,
                    playsinline: 1
                },
                events: {
                    onReady: (event) => this.onPlayerReady(event),
                    onStateChange: (event) => this.onPlayerStateChange(event),
                    onError: (event) => this.onPlayerError(event)
                }
            });
        } catch (error) {
            console.error('Error initializing YouTube player:', error);
            this.showError('Music player error');
        }
    }

    onPlayerReady(event) {
        this.playerReady = true;
        if (this.player && this.player.setVolume) {
            this.player.setVolume(this.volume * 100);
        }
        document.getElementById('songTitle').textContent = 'Click play to start';
        console.log('Music player ready!');
    }

    onPlayerStateChange(event) {
        if (event.data === YT.PlayerState.ENDED) {
            this.playNext();
        } else if (event.data === YT.PlayerState.PLAYING) {
            this.isPlaying = true;
            this.updatePlayButton();
            this.startProgressUpdate();
        } else if (event.data === YT.PlayerState.PAUSED) {
            this.isPlaying = false;
            this.updatePlayButton();
            this.stopProgressUpdate();
        } else if (event.data === YT.PlayerState.BUFFERING) {
            console.log('Player buffering...');
        }
    }

    onPlayerError(event) {
        console.error('YouTube player error:', event.data);
        const errorMessages = {
            2: 'Invalid video ID',
            5: 'HTML5 player error',
            100: 'Video not found',
            101: 'Video not allowed to embed',
            150: 'Video not allowed to embed'
        };
        const message = errorMessages[event.data] || 'Playback error';
        console.error(message);

        // Try to recover by moving to next song
        setTimeout(() => {
            if (this.isPlaying) {
                this.playNext();
            }
        }, 2000);
    }

    showError(message) {
        const titleElement = document.getElementById('songTitle');
        if (titleElement) {
            titleElement.textContent = message;
        }
    }

    setupEventListeners() {
        const playPauseBtn = document.getElementById('playPauseBtn');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const volumeSlider = document.getElementById('volumeSlider');
        const volumeBtn = document.getElementById('volumeBtn');
        const closePlayer = document.getElementById('closePlayer');

        if (playPauseBtn) playPauseBtn.addEventListener('click', () => this.togglePlay());
        if (prevBtn) prevBtn.addEventListener('click', () => this.playPrevious());
        if (nextBtn) nextBtn.addEventListener('click', () => this.playNext());
        if (volumeSlider) volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value / 100));
        if (volumeBtn) volumeBtn.addEventListener('click', () => this.toggleMute());
        if (closePlayer) closePlayer.addEventListener('click', () => this.togglePlayer());

        // Debounced chapter change detection
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => this.updateChapterMusic(), 300);
        });
    }

    togglePlay() {
        if (!this.player || !this.playerReady) {
            console.warn('Player not ready');
            return;
        }

        try {
            if (this.isPlaying) {
                this.player.pauseVideo();
            } else {
                this.player.playVideo();
            }
        } catch (error) {
            console.error('Error toggling play:', error);
        }
    }

    playNext() {
        if (!this.player || !this.playerReady) return;

        this.currentChapter = (this.currentChapter + 1) % this.playlist.length;
        if (this.currentChapter === 0) this.currentChapter = 1; // Skip hero
        this.loadChapterSong(this.currentChapter);
    }

    playPrevious() {
        if (!this.player || !this.playerReady) return;

        this.currentChapter = this.currentChapter - 1;
        if (this.currentChapter < 1) this.currentChapter = this.playlist.length - 1;
        this.loadChapterSong(this.currentChapter);
    }

    loadChapterSong(chapterIndex) {
        if (!this.player || !this.playerReady) return;

        const song = this.playlist[chapterIndex];
        if (!song || !song.videoId) return;

        try {
            this.currentChapter = chapterIndex;
            this.lastChapterChangeTime = Date.now();
            this.player.loadVideoById(song.videoId);

            const titleElement = document.getElementById('songTitle');
            if (titleElement) {
                titleElement.textContent = song.title;
            }
        } catch (error) {
            console.error('Error loading song:', error);
        }
    }

    updateChapterMusic() {
        if (!this.isPlaying || !this.player || !this.playerReady) return;

        // Prevent rapid chapter changes
        const timeSinceLastChange = Date.now() - this.lastChapterChangeTime;
        if (timeSinceLastChange < this.chapterChangeDebounce) {
            return;
        }

        // Check if current song has played for minimum duration
        try {
            const currentTime = this.player.getCurrentTime();
            if (currentTime && currentTime * 1000 < this.minPlayDuration) {
                return; // Don't switch if song just started
            }
        } catch (error) {
            console.error('Error checking play time:', error);
            return;
        }

        // Auto-change music based on visible chapter
        const chapters = document.querySelectorAll('.chapter');
        let visibleChapter = 0;

        chapters.forEach((chapter, index) => {
            const rect = chapter.getBoundingClientRect();
            if (rect.top < window.innerHeight / 2 && rect.bottom > window.innerHeight / 2) {
                visibleChapter = index + 1;
            }
        });

        if (visibleChapter !== this.currentChapter && visibleChapter > 0) {
            console.log(`Auto-switching to chapter ${visibleChapter}`);
            this.loadChapterSong(visibleChapter);
        }
    }

    setVolume(volume) {
        this.volume = volume;
        if (this.player && this.playerReady && this.player.setVolume) {
            try {
                this.player.setVolume(volume * 100);
            } catch (error) {
                console.error('Error setting volume:', error);
            }
        }
        this.updateVolumeIcon();
    }

    toggleMute() {
        const slider = document.getElementById('volumeSlider');
        if (!slider) return;

        if (this.volume > 0) {
            this.previousVolume = this.volume;
            this.setVolume(0);
            slider.value = 0;
        } else {
            this.setVolume(this.previousVolume || 0.5);
            slider.value = (this.previousVolume || 0.5) * 100;
        }
    }

    updateVolumeIcon() {
        const btn = document.getElementById('volumeBtn');
        if (!btn) return;

        if (this.volume === 0) {
            btn.textContent = '🔇';
        } else if (this.volume < 0.5) {
            btn.textContent = '🔉';
        } else {
            btn.textContent = '🔊';
        }
    }

    updatePlayButton() {
        const btn = document.getElementById('playPauseBtn');
        if (!btn) return;

        btn.textContent = this.isPlaying ? '⏸' : '▶';
        btn.title = this.isPlaying ? 'Pause' : 'Play';
    }

    startProgressUpdate() {
        this.stopProgressUpdate(); // Clear any existing interval

        this.progressInterval = setInterval(() => {
            if (!this.player || !this.playerReady) {
                this.stopProgressUpdate();
                return;
            }

            try {
                if (this.player.getCurrentTime && this.player.getDuration) {
                    const current = this.player.getCurrentTime();
                    const duration = this.player.getDuration();

                    if (duration && duration > 0) {
                        const progress = (current / duration) * 100;
                        const progressFill = document.getElementById('progressFill');
                        if (progressFill) {
                            progressFill.style.width = Math.min(100, Math.max(0, progress)) + '%';
                        }
                    }
                }
            } catch (error) {
                console.error('Error updating progress:', error);
            }
        }, 1000);
    }

    stopProgressUpdate() {
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }
    }

    togglePlayer() {
        const player = document.getElementById('musicPlayer');
        if (player) {
            player.classList.toggle('minimized');
        }
    }
}

// Initialize music player when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.musicPlayer = new MusicPlayer();
});
