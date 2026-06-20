import { el } from 'redom';
import { Button } from './Button';
import type { Track } from '../../types';

export class TrackCard {
  el: HTMLElement;
  private track: Track;
  private playBtn: Button;
  private likeBtn: Button;
  private onPlay: (track: Track) => void;
  private onLike: (track: Track) => void;
  private isFav: boolean = false;

  constructor(track: Track, onPlay: (track: Track) => void, onLike: (track: Track) => void) {
    this.track = track;
    this.onPlay = onPlay;
    this.onLike = onLike;

    this.playBtn = new Button({
      icon: 'fas fa-play',
      text: '',
      className: 'track-card__play',
      onClick: (e: Event) => {
        e.stopPropagation();
        this.onPlay(this.track);
      },
    });

    this.likeBtn = new Button({
      icon: 'far fa-heart',
      text: '',
      className: 'track-card__like',
      onClick: (e: Event) => {
        e.stopPropagation();
        this.onLike(this.track);
      },
    });

    const titleIcon = el('i');
    titleIcon.classList.add('fas', 'fa-music');
    const titleSpan = el('span', {}, track.title);
    const titleDiv = el('div', { class: 'track-card__title' });
    titleDiv.appendChild(titleIcon);
    titleDiv.appendChild(titleSpan);

    const infoDiv = el('div', { class: 'track-card__info' });
    infoDiv.appendChild(titleDiv);
    infoDiv.appendChild(el('div', { class: 'track-card__artist' }, track.artist));
    infoDiv.appendChild(
      el('div', { class: 'track-card__duration' }, this.formatDuration(track.duration))
    );

    this.el = el('div', { class: 'track-card' });
    this.el.appendChild(infoDiv);
    this.el.appendChild(this.playBtn.el);
    this.el.appendChild(this.likeBtn.el);
  }

  private formatDuration(duration: number): string {
    const totalSeconds = Math.floor(duration * 60);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  setFavorite(isFavorite: boolean) {
    this.isFav = isFavorite;
    this.likeBtn.setIcon(isFavorite ? 'fas fa-heart' : 'far fa-heart');
    if (isFavorite) {
      (this.likeBtn.el.querySelector('i') as HTMLElement).style.color = '#ef4444';
    }
  }

  setPlaying(isPlaying: boolean) {
    this.playBtn.setIcon(isPlaying ? 'fas fa-pause' : 'fas fa-play');
  }
}
