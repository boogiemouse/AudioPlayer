import { API } from '../model/api';
import { Store, type Track } from '../model/store';

export class TrackController {
    private api: API;
    private store: Store;

    constructor(api: API, store: Store) {
        this.api = api;
        this.store = store;
    }

    async loadTracks(): Promise<void> {
        try {
            const tracks = await this.api.getTracks();
            this.store.setTracks(tracks);
        } catch (error) {
            console.error('Ошибка загрузки треков:', error);
        }
    }

    async loadFavorites(): Promise<void> {
        try {
            const favorites = await this.api.getFavorites();
            this.store.setFavorites(favorites);
        } catch (error) {
            console.error('Ошибка загрузки избранного:', error);
        }
    }

    async toggleFavorite(track: Track): Promise<void> {
        const isFavorite = this.store.isTrackFavorite(track.id);
        try {
            if (isFavorite) {
                await this.api.removeFromFavorites(track.id);
                this.store.removeFromFavorites(track.id);
            } else {
                await this.api.addToFavorites(track.id);
                this.store.addToFavorites(track);
            }
        } catch (error) {
            console.error('Ошибка переключения избранного:', error);
        }
    }

    getTracks(): Track[] {
        return this.store.getState().tracks;
    }

    getFavorites(): Track[] {
        return this.store.getOrderedFavorites();
    }

    isFavorite(trackId: number): boolean {
        return this.store.isTrackFavorite(trackId);
    }
}