import { Store, type Track } from '../model/store';

export type RepeatMode = 'off' | 'one' | 'all';

export class PlayerController {
    private store: Store;
    private audioElement: HTMLAudioElement | null = null;
    private currentPlaylist: Track[] = [];
    private currentTrackIndex: number = -1;
    private repeatMode: RepeatMode = 'off';
    private isManualPause: boolean = false;
    private onTimeUpdate: ((currentTime: number, duration: number) => void) | null = null;
    private onTrackEnd: (() => void) | null = null;
    private onTrackChange: ((track: Track | null) => void) | null = null;

    constructor(store: Store) {
        this.store = store;
    }

    setCallbacks(
        onTimeUpdate: (currentTime: number, duration: number) => void,
        onTrackEnd: () => void,
        onTrackChange: (track: Track | null) => void
    ): void {
        this.onTimeUpdate = onTimeUpdate;
        this.onTrackEnd = onTrackEnd;
        this.onTrackChange = onTrackChange;
    }

    playTrack(track: Track, playlist: Track[]): void {
        if (this.audioElement) {
            this.audioElement.pause();
            this.audioElement.src = '';
            this.audioElement.removeEventListener('timeupdate', this.handleTimeUpdate);
            this.audioElement.removeEventListener('ended', this.handleTrackEnd);
            this.audioElement.removeEventListener('loadedmetadata', this.handleLoadedMetadata);
        }

        this.currentPlaylist = playlist;
        this.currentTrackIndex = playlist.findIndex(t => t.id === track.id);
        this.isManualPause = false;
        this.store.setCurrentTrack(track);
        this.store.setIsPlaying(true);

        this.audioElement = new Audio();
        const audioSrc = `data:audio/mp3;base64,${track.encoded_audio}`;
        this.audioElement.src = audioSrc;
        this.audioElement.currentTime = 0;

        this.audioElement.addEventListener('timeupdate', this.handleTimeUpdate);
        this.audioElement.addEventListener('ended', this.handleTrackEnd);
        this.audioElement.addEventListener('loadedmetadata', this.handleLoadedMetadata);

        this.audioElement.load();
        this.audioElement.play().catch(() => {});

        if (this.onTrackChange) {
            this.onTrackChange(track);
        }
    }

    pause(): void {
        if (this.audioElement) {
            this.audioElement.pause();
        }
        this.isManualPause = true;
        this.store.setIsPlaying(false);
    }

    resume(): void {
        if (this.audioElement) {
            this.isManualPause = false;
            this.audioElement.play().catch(() => {});
            this.store.setIsPlaying(true);
        }
    }

    togglePlayPause(): void {
        if (this.isPlaying()) {
            this.pause();
        } else {
            this.resume();
        }
    }

    seek(time: number): void {
        if (this.audioElement) {
            const duration = this.audioElement.duration || 0;
            const clampedTime = Math.max(0, Math.min(time, duration));
            this.audioElement.currentTime = clampedTime;
            this.store.setCurrentTime(clampedTime);
        }
    }

    seekBackward(seconds: number = 10): void {
        if (this.audioElement) {
            const newTime = Math.max(0, this.audioElement.currentTime - seconds);
            this.seek(newTime);
        }
    }

    seekForward(seconds: number = 10): void {
        if (this.audioElement) {
            const duration = this.audioElement.duration || 0;
            const newTime = Math.min(duration, this.audioElement.currentTime + seconds);
            this.seek(newTime);
        }
    }

    prevTrack(): void {
        if (this.currentPlaylist.length === 0) return;
        let prevIndex = this.currentTrackIndex - 1;
        if (prevIndex < 0) prevIndex = this.currentPlaylist.length - 1;
        this.playTrack(this.currentPlaylist[prevIndex], this.currentPlaylist);
    }

    nextTrack(): void {
        if (this.currentPlaylist.length === 0) return;
        let nextIndex = this.currentTrackIndex + 1;
        if (nextIndex >= this.currentPlaylist.length) nextIndex = 0;
        this.playTrack(this.currentPlaylist[nextIndex], this.currentPlaylist);
    }

    toggleRepeat(): RepeatMode {
        if (this.repeatMode === 'off') {
            this.repeatMode = 'one';
        } else if (this.repeatMode === 'one') {
            this.repeatMode = 'all';
        } else {
            this.repeatMode = 'off';
        }
        return this.repeatMode;
    }

    getRepeatMode(): RepeatMode {
        return this.repeatMode;
    }

    isPlaying(): boolean {
        return this.audioElement ? !this.audioElement.paused : false;
    }

    getCurrentTime(): number {
        return this.audioElement ? this.audioElement.currentTime : 0;
    }

    getDuration(): number {
        return this.audioElement ? this.audioElement.duration : 0;
    }

    getCurrentTrack(): Track | null {
        return this.store.getState().currentTrack;
    }

    getCurrentPlaylist(): Track[] {
        return this.currentPlaylist;
    }

    destroy(): void {
        if (this.audioElement) {
            this.audioElement.pause();
            this.audioElement.src = '';
            this.audioElement.removeEventListener('timeupdate', this.handleTimeUpdate);
            this.audioElement.removeEventListener('ended', this.handleTrackEnd);
            this.audioElement.removeEventListener('loadedmetadata', this.handleLoadedMetadata);
            this.audioElement = null;
        }
        this.currentPlaylist = [];
        this.currentTrackIndex = -1;
    }

    private handleTimeUpdate = (): void => {
        if (!this.audioElement) return;
        const currentTime = this.audioElement.currentTime;
        const duration = this.audioElement.duration;
        this.store.setCurrentTime(currentTime);
        if (this.onTimeUpdate && duration > 0) {
            this.onTimeUpdate(currentTime, duration);
        }
    };

    private handleTrackEnd = (): void => {
        console.log('handleTrackEnd вызван', {
            repeatMode: this.repeatMode,
            isManualPause: this.isManualPause,
            currentTrackIndex: this.currentTrackIndex,
            playlistLength: this.currentPlaylist.length
        });

        if (this.isManualPause) {
            this.isManualPause = false;
            return;
        }

        if (this.repeatMode === 'one') {
            console.log('Режим one - повтор трека');
            if (this.audioElement) {
                this.audioElement.currentTime = 0;
                this.audioElement.play().catch(() => {});
                this.store.setCurrentTime(0);
                this.store.setIsPlaying(true);
            }
            return;
        }

        let nextIndex = this.currentTrackIndex + 1;

        if (this.repeatMode === 'all') {
            if (nextIndex >= this.currentPlaylist.length) {
                nextIndex = 0;
            }
            this.playTrack(this.currentPlaylist[nextIndex], this.currentPlaylist);
        } else if (nextIndex < this.currentPlaylist.length) {
            this.playTrack(this.currentPlaylist[nextIndex], this.currentPlaylist);
        } else {
            this.store.setIsPlaying(false);
            if (this.onTrackEnd) {
                this.onTrackEnd();
            }
        }
    };

    private handleLoadedMetadata = (): void => {
        if (!this.audioElement) return;
        const duration = this.audioElement.duration;
        if (this.onTimeUpdate && duration > 0) {
            this.onTimeUpdate(0, duration);
        }
    };
}