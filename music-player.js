// YouTube Music Player for Love Story Website
class MusicPlayer {
    constructor() {
        this.currentChapter = 0;
        this.isPlaying = false;
        this.player = null;
        this.player2 = null; // Second player for crossfade
        this.activePlayer = 1; // Track which player is currently active (1 or 2)
        this.playerReady = false;
        this.player2Ready = false;
        this.volume = 0.5;
        this.apiLoadTimeout = null;
        this.lastChapterChangeTime = 0;
        this.chapterChangeDebounce = 2000; // 2 seconds minimum between auto-changes
        this.minPlayDuration = 5000; // Minimum 5 seconds before allowing auto-switch

        // YouTube video IDs for mashup with start and end times (in seconds)
        this.playlist = [
            { chapter: 0, title: "Pardesia", videoId: "N4wK3NtVRT0", start: 0, end: 56 },
            { chapter: 1, title: "Apna Bana Le", videoId: "ElZfdU54Cp8", start: 15, end: 60 },
            { chapter: 2, title: "Mast Magan", videoId: "xitd9mEZIHk", start: 0, end: 30 },
            { chapter: 3, title: "Tere Bina Na Guzara", videoId: "Q7ATvKgT0yA", start: 0, end: 74 },
            { chapter: 4, title: "Tere Liye", videoId: "AlvUuGJccKs", start: 8, end: 86 },
            { chapter: 5, title: "Gal Mitthi", videoId: "7oqyfTpHmZE", start: 0, end: 70 },
            { chapter: 6, title: "Ullam Paadum", videoId: "e8dLwwJ1dsE", start: 0, end: 75 },
            { chapter: 7, title: "Tujhe Kitna", videoId: "AgX2II9si7w", start: 0, end: 90 },
            { chapter: 8, title: "Tu Hai To", videoId: "TVbI55pDdaI", start: 28, end: 75 },
            { chapter: 9, title: "Tere Hawaale", videoId: "KUpwupYj_tY", start: 47, end: 130 },
            { chapter: 10, title: "Kesariya", videoId: "BddP6PYo2gs", start: 0, end: 70 },
            { chapter: 11, title: "Dekha Hazaro Dafaa", videoId: "ImnYPjOd1Tw", start: 30, end: 60 },
            { chapter: 12, title: "Aaj Se Meri", videoId: "NFsEqOBG51M", start: 0, end: 60 },
            { chapter: 13, title: "Sajni", videoId: "k3g_WjLCsXM", start: 23, end: 110 }
        ];

        // Mashup mode settings
        this.mashupMode = false;
        this.shuffleMode = false;
        this.playlistIndex = 0;
        this.segmentCheckInterval = null;

        // Crossfade settings
        this.crossfadeDuration = 3000; // 3 seconds crossfade
        this.isFading = false;
        this.fadeInterval = null;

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
                    <button class="player-btn mashup-btn" id="playAllBtn" title="Play Mashup">🎵</button>
                    <button class="player-btn shuffle-btn" id="shuffleBtn" title="Shuffle">🔀</button>
                </div>
                <div class="player-info">
                    <div class="song-title" id="songTitle">Loading player...</div>
                    <div class="player-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" id="progressFill"></div>
                        </div>
                    </div>
                    <div class="mashup-timeline" id="mashupTimeline" style="display: none;">
                        <div class="timeline-label">Mashup Timeline - Click to jump to song:</div>
                        <div class="timeline-segments" id="timelineSegments"></div>
                    </div>
                </div>
                <div class="player-volume">
                    <button class="player-btn volume-btn" id="volumeBtn" title="Volume">🔊</button>
                    <input type="range" class="volume-slider" id="volumeSlider" min="0" max="100" value="50">
                </div>
                <button class="player-close" id="closePlayer" title="Close">✕</button>
            </div>
            <div id="ytPlayer" style="display: none;"></div>
            <div id="ytPlayer2" style="display: none;"></div>
        `;

        document.body.insertAdjacentHTML('beforeend', playerHTML);
        this.createMashupTimeline();
    }

    createMashupTimeline() {
        const container = document.getElementById('timelineSegments');
        if (!container) return;

        // Calculate total duration
        const totalDuration = this.playlist.reduce((sum, song) => {
            return sum + ((song.end || 0) - (song.start || 0));
        }, 0);

        // Create segments
        this.playlist.forEach((song, index) => {
            const duration = (song.end || 0) - (song.start || 0);
            const percentage = (duration / totalDuration) * 100;

            const segment = document.createElement('div');
            segment.className = 'timeline-segment';
            segment.style.width = percentage + '%';
            segment.dataset.index = index;
            segment.title = `${song.title} (${duration}s)`;

            const label = document.createElement('span');
            label.className = 'segment-label';
            label.textContent = index + 1;
            segment.appendChild(label);

            segment.addEventListener('click', () => {
                if (this.mashupMode) {
                    this.playlistIndex = index;
                    this.loadChapterSong(index);
                }
            });

            container.appendChild(segment);
        });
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
            // Initialize first player
            this.player = new YT.Player('ytPlayer', {
                height: '0',
                width: '0',
                videoId: this.playlist[0].videoId,
                playerVars: {
                    autoplay: 0,
                    controls: 0,
                    disablekb: 1,
                    fs: 0,
                    modestbranding: 1,
                    playsinline: 1
                },
                events: {
                    onReady: (event) => this.onPlayer1Ready(event),
                    onStateChange: (event) => this.onPlayerStateChange(event),
                    onError: (event) => this.onPlayerError(event)
                }
            });

            // Initialize second player for crossfade
            this.player2 = new YT.Player('ytPlayer2', {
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
                    onReady: (event) => this.onPlayer2Ready(event),
                    onError: (event) => this.onPlayerError(event)
                }
            });
        } catch (error) {
            console.error('Error initializing YouTube player:', error);
            this.showError('Music player error');
        }
    }

    onPlayer1Ready(event) {
        this.playerReady = true;
        if (this.player && this.player.setVolume) {
            this.player.setVolume(this.volume * 100);
        }
        this.checkBothPlayersReady();
    }

    onPlayer2Ready(event) {
        this.player2Ready = true;
        if (this.player2 && this.player2.setVolume) {
            this.player2.setVolume(0); // Start muted
        }
        this.checkBothPlayersReady();
    }

    checkBothPlayersReady() {
        if (this.playerReady && this.player2Ready) {
            // Auto-start mashup mode on page load
            setTimeout(() => {
                this.toggleMashupMode();
            }, 500);
            console.log('Music players ready!');
        }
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
        const playAllBtn = document.getElementById('playAllBtn');
        const shuffleBtn = document.getElementById('shuffleBtn');
        const volumeSlider = document.getElementById('volumeSlider');
        const volumeBtn = document.getElementById('volumeBtn');
        const closePlayer = document.getElementById('closePlayer');

        if (playPauseBtn) playPauseBtn.addEventListener('click', () => this.togglePlay());
        if (prevBtn) prevBtn.addEventListener('click', () => this.playPrevious());
        if (nextBtn) nextBtn.addEventListener('click', () => this.playNext());
        if (playAllBtn) playAllBtn.addEventListener('click', () => this.toggleMashupMode());
        if (shuffleBtn) shuffleBtn.addEventListener('click', () => this.toggleShuffle());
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

        if (this.mashupMode) {
            // In mashup mode, play through all songs sequentially or shuffled
            if (this.shuffleMode) {
                this.playlistIndex = Math.floor(Math.random() * this.playlist.length);
            } else {
                this.playlistIndex = (this.playlistIndex + 1) % this.playlist.length;
            }
            this.loadChapterSong(this.playlistIndex);
        } else {
            // Normal mode: skip hero chapter
            this.currentChapter = (this.currentChapter + 1) % this.playlist.length;
            if (this.currentChapter === 0) this.currentChapter = 1;
            this.loadChapterSong(this.currentChapter);
        }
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

            // Stop any existing segment monitoring
            this.stopSegmentMonitoring();

            // Load video and set start time if specified
            if (song.start !== undefined) {
                this.player.loadVideoById({
                    videoId: song.videoId,
                    startSeconds: song.start,
                    endSeconds: song.end
                });
            } else {
                this.player.loadVideoById(song.videoId);
            }

            const titleElement = document.getElementById('songTitle');
            if (titleElement) {
                const duration = song.end && song.start ? ` (${song.end - song.start}s)` : '';
                titleElement.textContent = song.title + duration;
            }

            // Start monitoring for end time if in mashup mode
            if (this.mashupMode && song.end !== undefined) {
                this.startSegmentMonitoring(song.end);
                this.updateTimelineHighlight();
            }
        } catch (error) {
            console.error('Error loading song:', error);
        }
    }

    startSegmentMonitoring(endTime) {
        // Check every 500ms if we've reached the end time
        this.segmentCheckInterval = setInterval(() => {
            if (!this.player || !this.playerReady) {
                this.stopSegmentMonitoring();
                return;
            }

            try {
                const currentTime = this.player.getCurrentTime();
                const fadeStartTime = endTime - (this.crossfadeDuration / 1000); // Start fade 3s before end

                // Start crossfade before song ends
                if (currentTime >= fadeStartTime && !this.isFading) {
                    this.isFading = true;
                    this.startCrossfade();
                }

                // Switch to next song when fade is complete
                if (currentTime >= endTime - 0.5) {
                    this.stopSegmentMonitoring();
                    this.playNext();
                }
            } catch (error) {
                console.error('Error monitoring segment:', error);
            }
        }, 500);
    }

    stopSegmentMonitoring() {
        if (this.segmentCheckInterval) {
            clearInterval(this.segmentCheckInterval);
            this.segmentCheckInterval = null;
        }
    }

    startCrossfade() {
        if (!this.player || !this.playerReady) return;

        const steps = 30; // Number of volume steps
        const stepDuration = this.crossfadeDuration / steps;
        const startVolume = this.volume * 100;
        const volumeStep = startVolume / steps;
        let currentStep = 0;

        this.fadeInterval = setInterval(() => {
            currentStep++;
            const newVolume = Math.max(0, startVolume - (volumeStep * currentStep));

            try {
                if (this.player && this.player.setVolume) {
                    this.player.setVolume(newVolume);
                }
            } catch (error) {
                console.error('Error during crossfade:', error);
            }

            if (currentStep >= steps) {
                this.stopCrossfade();
            }
        }, stepDuration);
    }

    stopCrossfade() {
        if (this.fadeInterval) {
            clearInterval(this.fadeInterval);
            this.fadeInterval = null;
        }
        this.isFading = false;

        // Restore original volume after fade
        setTimeout(() => {
            if (this.player && this.player.setVolume) {
                this.player.setVolume(this.volume * 100);
            }
        }, 500);
    }

    updateChapterMusic() {
        // Don't auto-change songs in mashup mode
        if (this.mashupMode) {
            return;
        }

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

    toggleMashupMode() {
        this.mashupMode = !this.mashupMode;
        const btn = document.getElementById('playAllBtn');
        const timeline = document.getElementById('mashupTimeline');

        if (this.mashupMode) {
            // Calculate total mashup duration
            const totalDuration = this.playlist.reduce((sum, song) => {
                return sum + ((song.end || 0) - (song.start || 0));
            }, 0);
            const minutes = Math.floor(totalDuration / 60);
            const seconds = totalDuration % 60;

            // Start playing all songs from the beginning
            this.playlistIndex = 0;
            this.loadChapterSong(this.playlistIndex);

            // Autoplay the mashup
            setTimeout(() => {
                if (this.player && this.playerReady) {
                    this.player.playVideo();
                }
            }, 1000); // Small delay to ensure video is loaded

            if (btn) {
                btn.style.background = 'rgba(255, 179, 198, 0.3)';
                btn.title = 'Stop Mashup';
            }

            if (timeline) {
                timeline.style.display = 'block';
            }

            document.getElementById('songTitle').textContent = `🎵 Mashup Mode (${minutes}m ${seconds}s total)`;
            this.updateTimelineHighlight();
        } else {
            this.stopSegmentMonitoring();

            if (btn) {
                btn.style.background = '';
                btn.title = 'Play Mashup';
            }

            if (timeline) {
                timeline.style.display = 'none';
            }

            this.clearTimelineHighlight();
        }
    }

    updateTimelineHighlight() {
        const segments = document.querySelectorAll('.timeline-segment');
        segments.forEach((seg, idx) => {
            if (idx === this.playlistIndex) {
                seg.classList.add('active');
            } else {
                seg.classList.remove('active');
            }
        });
    }

    clearTimelineHighlight() {
        const segments = document.querySelectorAll('.timeline-segment');
        segments.forEach(seg => seg.classList.remove('active'));
    }

    toggleShuffle() {
        this.shuffleMode = !this.shuffleMode;
        const btn = document.getElementById('shuffleBtn');

        if (btn) {
            if (this.shuffleMode) {
                btn.style.background = 'rgba(255, 179, 198, 0.3)';
                btn.title = 'Shuffle: ON';
            } else {
                btn.style.background = '';
                btn.title = 'Shuffle: OFF';
            }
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
