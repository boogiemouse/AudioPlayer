import { el } from 'redom';
import { TrackCard } from '../components/TrackCard';
import type { Track } from '../../types';

const TRACKS_PER_PAGE = 10;

export class MainPage {
  el: HTMLElement;
  private tracksList: HTMLElement;
  private allTracks: Track[] = [];
  private currentPage: number = 1;
  private totalPages: number = 1;
  private onPlay: (track: Track) => void;
  private onLike: (track: Track) => void;
  private isFavoriteFn: (id: number) => boolean;
  private getIsAuthorized: () => boolean;
  private getPlayingTrackId: () => number | null;
  private getIsPlaying: () => boolean;
  private cardInstances: Map<number, TrackCard> = new Map();
  private prevBtn: HTMLButtonElement;
  private nextBtn: HTMLButtonElement;
  private pageInfoSpan: HTMLElement;

  constructor(
    tracks: Track[],
    onPlay: (track: Track) => void,
    onLike: (track: Track) => void,
    isFavoriteFn: (id: number) => boolean,
    getIsAuthorized: () => boolean,
    getPlayingTrackId: () => number | null,
    getIsPlaying: () => boolean
  ) {
    this.allTracks = tracks;
    this.onPlay = onPlay;
    this.onLike = onLike;
    this.isFavoriteFn = isFavoriteFn;
    this.getIsAuthorized = getIsAuthorized;
    this.getPlayingTrackId = getPlayingTrackId;
    this.getIsPlaying = getIsPlaying;

    this.totalPages = Math.ceil(this.allTracks.length / TRACKS_PER_PAGE);

    this.tracksList = el('div', { class: 'main__list' });

    const titleIcon = el('i');
    titleIcon.classList.add('fas', 'fa-music');
    const titleSpan = el('span', {}, ' Все треки');
    const title = el('h1', { class: 'page__title' });
    title.appendChild(titleIcon);
    title.appendChild(titleSpan);

    this.prevBtn = document.createElement('button');
    this.prevBtn.textContent = '←';
    this.prevBtn.className = 'btn pagination__btn';
    this.prevBtn.onclick = (e) => {
      e.stopPropagation();
      if (this.currentPage > 1) {
        this.currentPage--;
        this.render();
        this.updatePaginationButtons();
      }
    };

    this.pageInfoSpan = document.createElement('span');
    this.pageInfoSpan.className = 'pagination__info';

    this.nextBtn = document.createElement('button');
    this.nextBtn.textContent = '→';
    this.nextBtn.className = 'btn pagination__btn';
    this.nextBtn.onclick = (e) => {
      e.stopPropagation();
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
        this.render();
        this.updatePaginationButtons();
      }
    };

    const paginationContainer = el('div', { class: 'pagination' });
    paginationContainer.appendChild(this.prevBtn);
    paginationContainer.appendChild(this.pageInfoSpan);
    paginationContainer.appendChild(this.nextBtn);

    this.el = el('div', { class: 'page' });
    this.el.appendChild(title);
    this.el.appendChild(this.tracksList);
    this.el.appendChild(paginationContainer);

    this.render();
    this.updatePaginationButtons();
  }

  private render() {
    const start = (this.currentPage - 1) * TRACKS_PER_PAGE;
    const end = start + TRACKS_PER_PAGE;
    const pageTracks = this.allTracks.slice(start, end);

    const isAuthorized = this.getIsAuthorized();
    const playingTrackId = this.getPlayingTrackId();
    const isPlaying = this.getIsPlaying();

    for (const track of pageTracks) {
      let card = this.cardInstances.get(track.id);
      if (!card) {
        card = new TrackCard(track, this.onPlay, this.onLike);
        this.cardInstances.set(track.id, card);
        this.tracksList.appendChild(card.el);
      }

      if (isAuthorized) {
        card.setFavorite(this.isFavoriteFn(track.id));
        const likeBtn = card.el.querySelector('.track-card__like') as HTMLButtonElement;
        if (likeBtn) likeBtn.disabled = false;
      } else {
        card.setFavorite(false);
        const likeBtn = card.el.querySelector('.track-card__like') as HTMLButtonElement;
        if (likeBtn) likeBtn.disabled = true;
      }

      const isCurrentTrack = playingTrackId === track.id;
      card.setPlaying(isCurrentTrack && isPlaying);
    }

    for (const [id, card] of this.cardInstances) {
      if (!pageTracks.find((t) => t.id === id)) {
        card.el.remove();
        this.cardInstances.delete(id);
      }
    }
  }

  private updatePaginationButtons() {
    this.pageInfoSpan.textContent = `${this.currentPage} / ${this.totalPages}`;
    this.prevBtn.disabled = this.currentPage === 1;
    this.nextBtn.disabled = this.currentPage === this.totalPages;
  }

  updateTracks(tracks: Track[]) {
    this.allTracks = tracks;
    this.totalPages = Math.ceil(this.allTracks.length / TRACKS_PER_PAGE);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
    this.render();
    this.updatePaginationButtons();
  }

  updateFavoritesStatus(isFavoriteFn: (id: number) => boolean) {
    this.isFavoriteFn = isFavoriteFn;
    if (this.getIsAuthorized()) {
      for (const [trackId, card] of this.cardInstances) {
        card.setFavorite(isFavoriteFn(trackId));
      }
    }
  }

  updatePlayingState(playingTrackId: number | null, isPlaying: boolean) {
    for (const [trackId, card] of this.cardInstances) {
      const shouldShowPlay = trackId === playingTrackId && isPlaying;
      card.setPlaying(shouldShowPlay);
    }
  }
}
