import { API } from '../model/api';
import { Store } from '../model/store';

export class AuthController {
    private api: API;
    private store: Store;

    constructor(api: API, store: Store) {
        this.api = api;
        this.store = store;
    }

    async login(username: string, password: string): Promise<boolean> {
        try {
            const result = await this.api.login(username, password);
            this.api.setToken(result.token);
            this.store.setToken(result.token);
            this.store.setUser({ username });
            return true;
        } catch (error) {
            console.error('Ошибка входа:', error);
            return false;
        }
    }

    async register(username: string, password: string): Promise<boolean> {
        try {
            await this.api.register(username, password);
            return true;
        } catch (error) {
            console.error('Ошибка регистрации:', error);
            return false;
        }
    }

    logout(): void {
        this.api.setToken(null);
        this.store.setToken(null);
        this.store.setUser(null);
        this.store.setFavorites([]);
        this.store.setCurrentTrack(null);
        this.store.setIsPlaying(false);
    }

    isAuthenticated(): boolean {
        return !!this.store.getState().user && !!this.store.getState().token;
    }

    getUsername(): string | null {
        return this.store.getState().user?.username || null;
    }

    getToken(): string | null {
        return this.store.getState().token;
    }
}