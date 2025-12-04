// YouTube Music Player for Love Story Website
class MusicPlayer {
    constructor() {
        this.currentChapter = 0;
        this.isPlaying = false;
        this.player = null;
        this.volume = 0.5;

        // YouTube video IDs for each chapter's song
        this.playlist = [
            { chapter: 0, title: "Our Story Begins", videoId: "NMsvr4txH_g" },
            { chapter: 1, title: "Pehli Nazar Mein - Atif Aslam", videoId: "BadBAMnPX0I" },
            { chapter: 2, title: "Pehla Nasha (Acoustic)", videoId: "9kKLO2A8Ux0" },
            { chapter: 3, title: "Shukran Allah - Kurbaan", videoId: "7-rXm5PWlHs" },
            { chapter: 4, title: "Iktara (Female) - Wake Up Sid", videoId: "I880dMzXW4w" },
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
                    <div class="song-title" id="songTitle">Click play to start</div>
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
        // Load YouTube IFrame API
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

        // YouTube API ready callback
        window.onYouTubeIframeAPIReady = () => {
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
                    onStateChange: (event) => this.onPlayerStateChange(event)
                }
            });
        };
    }

    onPlayerReady(event) {
        this.player.setVolume(this.volume * 100);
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
        }
    }

    setupEventListeners() {
        document.getElementById('playPauseBtn').addEventListener('click', () => this.togglePlay());
        document.getElementById('prevBtn').addEventListener('click', () => this.playPrevious());
        document.getElementById('nextBtn').addEventListener('click', () => this.playNext());
        document.getElementById('volumeSlider').addEventListener('input', (e) => this.setVolume(e.target.value / 100));
        document.getElementById('volumeBtn').addEventListener('click', () => this.toggleMute());
        document.getElementById('closePlayer').addEventListener('click', () => this.togglePlayer());

        // Chapter change detection
        window.addEventListener('scroll', () => this.updateChapterMusic());
    }

    togglePlay() {
        if (!this.player) return;

        if (this.isPlaying) {
            this.player.pauseVideo();
        } else {
            this.player.playVideo();
        }
    }

    playNext() {
        this.currentChapter = (this.currentChapter + 1) % this.playlist.length;
        if (this.currentChapter === 0) this.currentChapter = 1; // Skip hero
        this.loadChapterSong(this.currentChapter);
    }

    playPrevious() {
        this.currentChapter = this.currentChapter - 1;
        if (this.currentChapter < 1) this.currentChapter = this.playlist.length - 1;
        this.loadChapterSong(this.currentChapter);
    }

    loadChapterSong(chapterIndex) {
        const song = this.playlist[chapterIndex];
        if (!song || !song.videoId) return;

        this.currentChapter = chapterIndex;
        this.player.loadVideoById(song.videoId);
        document.getElementById('songTitle').textContent = song.title;
    }

    updateChapterMusic() {
        // Auto-change music based on visible chapter
        const chapters = document.querySelectorAll('.chapter');
        let visibleChapter = 0;

        chapters.forEach((chapter, index) => {
            const rect = chapter.getBoundingClientRect();
            if (rect.top < window.innerHeight / 2 && rect.bottom > window.innerHeight / 2) {
                visibleChapter = index + 1;
            }
        });

        if (visibleChapter !== this.currentChapter && visibleChapter > 0 && this.isPlaying) {
            this.loadChapterSong(visibleChapter);
        }
    }

    setVolume(volume) {
        this.volume = volume;
        if (this.player) {
            this.player.setVolume(volume * 100);
        }
        this.updateVolumeIcon();
    }

    toggleMute() {
        const slider = document.getElementById('volumeSlider');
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
        btn.textContent = this.isPlaying ? '⏸' : '▶';
        btn.title = this.isPlaying ? 'Pause' : 'Play';
    }

    startProgressUpdate() {
        if (this.progressInterval) clearInterval(this.progressInterval);

        this.progressInterval = setInterval(() => {
            if (this.player && this.player.getDuration) {
                const current = this.player.getCurrentTime();
                const duration = this.player.getDuration();
                const progress = (current / duration) * 100;
                document.getElementById('progressFill').style.width = progress + '%';
            }
        }, 1000);
    }

    togglePlayer() {
        const player = document.getElementById('musicPlayer');
        player.classList.toggle('minimized');
    }
}

// Initialize music player when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.musicPlayer = new MusicPlayer();
});
