import { el } from 'redom';
import { Button } from './Button';
import type { Track } from '../../types';

export type RepeatMode = 'off' | 'one' | 'all';

export class Player {
    el: HTMLElement;
    private playPauseBtn: Button;
    private prevBtn: Button;
    private nextBtn: Button;
    private seekBackBtn: Button;
    private seekForwardBtn: Button;
    private repeatBtn: Button;
    private progressBar: HTMLInputElement;
    private progressFill: HTMLElement;
    private currentTimeEl: HTMLElement;
    private durationEl: HTMLElement;
    private titleEl: HTMLElement;
    private titleIcon: HTMLElement;
    private titleText: HTMLElement;
    private progressContainer: HTMLElement;

    private onPlayPause: () => void;
    private onPrev: () => void;
    private onNext: () => void;
    private onSeek: (time: number) => void;
    private onSeekBackward: () => void;
    private onSeekForward: () => void;
    private onRepeatToggle: () => void;

    private currentTrack: Track | null = null;
    private duration: number = 0;
    private repeatMode: RepeatMode = 'off';
    public isDragging: boolean = false;

    constructor(
        onPlayPause: () => void,
        onPrev: () => void,
        onNext: () => void,
        onSeek: (time: number) => void,
        onSeekBackward: () => void,
        onSeekForward: () => void,
        onRepeatToggle: () => void
    ) {
        this.onPlayPause = onPlayPause;
        this.onPrev = onPrev;
        this.onNext = onNext;
        this.onSeek = onSeek;
        this.onSeekBackward = onSeekBackward;
        this.onSeekForward = onSeekForward;
        this.onRepeatToggle = onRepeatToggle;

        this.playPauseBtn = new Button({ icon: 'fas fa-play', text: '', className: 'player__play', onClick: () => this.onPlayPause() });
        this.prevBtn = new Button({ icon: 'fas fa-step-backward', text: '', className: 'player__prev', onClick: () => this.onPrev() });
        this.nextBtn = new Button({ icon: 'fas fa-step-forward', text: '', className: 'player__next', onClick: () => this.onNext() });
        this.seekBackBtn = new Button({ text: '-10', className: 'player__seek-back', onClick: () => this.onSeekBackward() });
        this.seekForwardBtn = new Button({ text: '+10', className: 'player__seek-forward', onClick: () => this.onSeekForward() });
        this.repeatBtn = new Button({ icon: 'fas fa-repeat', text: '', className: 'player__repeat', onClick: () => this.onRepeatToggle() });

        this.progressContainer = el('div', { class: 'player__progress-container' });
        
        const progressTrack = el('div', { class: 'player__progress-track' });
        this.progressFill = el('div', { class: 'player__progress-fill', style: 'width: 0%;' });
        
        this.progressBar = el('input', {
            type: 'range',
            min: 0,
            max: 100,
            value: 0,
            class: 'player__progress',
            onmousedown: () => {
                this.isDragging = true;
            },
            onmouseup: (e: Event) => {
                const target = e.target as HTMLInputElement;
                const percent = parseFloat(target.value);
                const time = (percent / 100) * this.duration;
                this.isDragging = false;
                this.onSeek(time);
                this.updateTimeDisplay(time);
                this.progressFill.style.width = `${percent}%`;
            },
            ontouchstart: () => {
                this.isDragging = true;
            },
            ontouchend: (e: Event) => {
                const target = e.target as HTMLInputElement;
                const percent = parseFloat(target.value);
                const time = (percent / 100) * this.duration;
                this.isDragging = false;
                this.onSeek(time);
                this.updateTimeDisplay(time);
                this.progressFill.style.width = `${percent}%`;
            },
            oninput: (e: Event) => {
                const target = e.target as HTMLInputElement;
                const percent = parseFloat(target.value);
                const time = (percent / 100) * this.duration;
                this.updateTimeDisplay(time);
                this.progressFill.style.width = `${percent}%`;
            }
        }) as HTMLInputElement;
        
        progressTrack.appendChild(this.progressFill);
        this.progressContainer.appendChild(progressTrack);
        this.progressContainer.appendChild(this.progressBar);

        this.currentTimeEl = el('span', { class: 'player__time-current' }, '0:00');
        this.durationEl = el('span', { class: 'player__time-duration' }, '0:00');
        
        this.titleIcon = el('i');
        this.titleIcon.classList.add('fas', 'fa-play-circle');
        this.titleText = el('span', {}, ' Не выбран трек');
        this.titleEl = el('div', { class: 'player__title' });
        this.titleEl.appendChild(this.titleIcon);
        this.titleEl.appendChild(this.titleText);

        this.el = el('div', { class: 'player' });
        
        const controlsDiv = el('div', { class: 'player__controls' });
        controlsDiv.appendChild(this.seekBackBtn.el);
        controlsDiv.appendChild(this.prevBtn.el);
        controlsDiv.appendChild(this.playPauseBtn.el);
        controlsDiv.appendChild(this.nextBtn.el);
        controlsDiv.appendChild(this.seekForwardBtn.el);
        controlsDiv.appendChild(this.repeatBtn.el);
        
        const timelineDiv = el('div', { class: 'player__timeline' });
        timelineDiv.appendChild(this.currentTimeEl);
        timelineDiv.appendChild(this.progressContainer);
        timelineDiv.appendChild(this.durationEl);
        
        this.el.appendChild(this.titleEl);
        this.el.appendChild(controlsDiv);
        this.el.appendChild(timelineDiv);
    }

    setRepeatMode(mode: RepeatMode) {
        this.repeatMode = mode;
        
        const oldBadge = this.repeatBtn.el.querySelector('.repeat-badge');
        if (oldBadge) oldBadge.remove();
        this.repeatBtn.el.style.position = '';
        
        if (mode === 'off') {
            this.repeatBtn.setIcon('fas fa-repeat');
            this.repeatBtn.el.style.color = '';
            this.repeatBtn.el.style.backgroundColor = 'rgba(168, 85, 247, 0.2)';
        } else if (mode === 'one') {
            this.repeatBtn.setIcon('fas fa-repeat');
            this.repeatBtn.el.style.color = '#a855f7';
            this.repeatBtn.el.style.backgroundColor = 'rgba(168, 85, 247, 0.5)';
            this.repeatBtn.el.style.position = 'relative';
            const badge = document.createElement('span');
            badge.className = 'repeat-badge';
            badge.textContent = '1';
            badge.style.cssText = `
                position: absolute;
                top: -2px;
                right: -2px;
                background: #a855f7;
                color: white;
                font-size: 9px;
                font-weight: bold;
                width: 14px;
                height: 14px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: monospace;
            `;
            this.repeatBtn.el.appendChild(badge);
        } else if (mode === 'all') {
            this.repeatBtn.setIcon('fas fa-repeat');
            this.repeatBtn.el.style.color = '#a855f7';
            this.repeatBtn.el.style.backgroundColor = 'rgba(168, 85, 247, 0.5)';
        }
    }

    setTrack(track: Track | null) {
        this.currentTrack = track;
        if (track) {
            this.titleIcon.className = '';
            this.titleIcon.classList.add('fas', 'fa-play-circle');
            this.titleText.textContent = ` ${track.title} — ${track.artist}`;
            this.duration = track.duration * 60;
            this.updateDurationDisplay(this.duration);
            this.setProgress(0);
        } else {
            this.titleIcon.className = '';
            this.titleIcon.classList.add('fas', 'fa-music');
            this.titleText.textContent = ' Не выбран трек';
            this.duration = 0;
            this.updateDurationDisplay(0);
        }
    }

    setPlaying(isPlaying: boolean) {
        this.playPauseBtn.setIcon(isPlaying ? 'fas fa-pause' : 'fas fa-play');
    }

    setProgress(currentTime: number) {
        if (this.isDragging) return;
        
        if (this.duration > 0) {
            const percent = (currentTime / this.duration) * 100;
            this.progressBar.value = percent.toString();
            this.progressFill.style.width = `${percent}%`;
            this.updateTimeDisplay(currentTime);
        }
    }

    updateTimeDisplay(timeInSeconds: number) {
        const mins = Math.floor(timeInSeconds / 60);
        const secs = Math.floor(timeInSeconds % 60);
        this.currentTimeEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    updateDurationDisplay(durationInSeconds: number) {
        const mins = Math.floor(durationInSeconds / 60);
        const secs = Math.floor(durationInSeconds % 60);
        this.durationEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    setProgressBarValue(value: string) {
        this.progressBar.value = value;
    }

    setProgressFillWidth(width: string) {
        this.progressFill.style.width = width;
    }
}