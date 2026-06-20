export interface Track {
    id: number;
    title: string;
    artist: string;
    duration: number;
    size_mb: number;
    encoded_audio: string;
}

export interface User {
    username: string;
}

export interface AppState {
    // Auth
    user: User | null;
    token: string | null;
    
    // Tracks
    tracks: Track[];
    favorites: Track[];
    favoritesOrder: number[];
    
    // Player
    currentTrack: Track | null;
    isPlaying: boolean;
    currentTime: number;
}

export class Store {
    private state: AppState = {
        // Auth
        user: null,
        token: null,
        
        // Tracks
        tracks: [],
        favorites: [],
        favoritesOrder: [],
        
        // Player
        currentTrack: null,
        isPlaying: false,
        currentTime: 0,
    };

    private listeners: Array<(state: AppState) => void> = [];

    // Подписка
    subscribe(listener: (state: AppState) => void) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    private notify() {
        this.listeners.forEach(listener => listener(this.state));
    }

    getState(): AppState {
        return this.state;
    }

    // ============ AUTH ============
    setUser(user: User | null) {
        this.state.user = user;
        if (user) {
            localStorage.setItem('username', user.username);
        } else {
            localStorage.removeItem('username');
        }
        this.notify();
    }

    setToken(token: string | null) {
        this.state.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
        this.notify();
    }

    loadFromStorage() {
        const token = localStorage.getItem('token');
        const username = localStorage.getItem('username');
        if (token) this.state.token = token;
        if (username) this.state.user = { username };
        this.notify();
    }

    // ============ TRACKS ============
    setTracks(tracks: Track[]) {
        this.state.tracks = tracks;
        this.notify();
    }

    setFavorites(favorites: Track[]) {
        this.state.favorites = favorites;
        const savedOrder = localStorage.getItem('favoritesOrder');
        if (savedOrder) {
            this.state.favoritesOrder = JSON.parse(savedOrder);
        } else {
            this.state.favoritesOrder = favorites.map(t => t.id);
        }
        this.notify();
    }

    addToFavorites(track: Track) {
        this.state.favorites = [...this.state.favorites, track];
        this.state.favoritesOrder = [...this.state.favoritesOrder, track.id];
        localStorage.setItem('favoritesOrder', JSON.stringify(this.state.favoritesOrder));
        this.notify();
    }

    removeFromFavorites(trackId: number) {
        this.state.favorites = this.state.favorites.filter(t => t.id !== trackId);
        this.state.favoritesOrder = this.state.favoritesOrder.filter(id => id !== trackId);
        localStorage.setItem('favoritesOrder', JSON.stringify(this.state.favoritesOrder));
        this.notify();
    }

    getOrderedFavorites(): Track[] {
        const ordered: Track[] = [];
        for (const id of this.state.favoritesOrder) {
            const track = this.state.favorites.find(t => t.id === id);
            if (track) ordered.push(track);
        }
        for (const track of this.state.favorites) {
            if (!ordered.find(t => t.id === track.id)) {
                ordered.push(track);
            }
        }
        return ordered;
    }

    isTrackFavorite(trackId: number): boolean {
        return this.state.favorites.some(t => t.id === trackId);
    }

    // ============ PLAYER ============
    setCurrentTrack(track: Track | null) {
        this.state.currentTrack = track;
        this.state.currentTime = 0;
        this.state.isPlaying = false;
        this.notify();
    }

    setIsPlaying(isPlaying: boolean) {
        this.state.isPlaying = isPlaying;
        this.notify();
    }

    setCurrentTime(time: number) {
        this.state.currentTime = time;
        this.notify();
    }
}