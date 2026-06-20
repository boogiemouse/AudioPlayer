import { el, mount, setChildren } from 'redom';
import { API } from '../model/api';
import { Store, type Track } from '../model/store';
import { Header } from '../view/layout/Header';
import { LoginPage } from '../view/pages/LoginPage';
import { RegisterPage } from '../view/pages/RegisterPage';
import { MainPage } from '../view/pages/MainPage';
import { FavoritesPage } from '../view/pages/FavoritesPage';
import { ProfilePage } from '../view/pages/ProfilePage';
import { Player } from '../view/components/Player';
import { AuthController } from './authController';
import { TrackController } from './trackController';
import { PlayerController } from './playerController';
import { Router, type PageType } from './router';

type PageInstance = MainPage | FavoritesPage | ProfilePage | LoginPage | RegisterPage;

export class App {
    private api: API;
    private store: Store;
    private authController: AuthController;
    private trackController: TrackController;
    private playerController: PlayerController;
    private router: Router;
    private header: Header | null = null;
    private container: HTMLElement;
    private currentPageInstance: PageInstance | null = null;
    private currentUnsubscribe: (() => void) | null = null;
    private playerComponent: Player | null = null;
    private currentPlayingTrackId: number | null = null;

    constructor() {
        this.api = new API();
        this.store = new Store();
        this.authController = new AuthController(this.api, this.store);
        this.trackController = new TrackController(this.api, this.store);
        this.playerController = new PlayerController(this.store);
        this.router = new Router();
        this.container = el('main', { class: 'page' });
    }

    async init(): Promise<void> {
        console.warn('Приложение запущено');

        this.store.loadFromStorage();

        await this.trackController.loadTracks();

        if (this.authController.isAuthenticated()) {
            this.api.setToken(this.store.getState().token!);
            try {
                await this.trackController.loadFavorites();
            } catch (error) {
                console.error('Ошибка загрузки избранного:', error);
                this.authController.logout();
            }
        }

        this.renderLayout();
        this.setupRouter();
        this.setupPlayerCallbacks();

        this.router.init();
    }

    private setupRouter(): void {
        this.router.setOnNavigate((page: PageType) => {
            this.destroyCurrentPage();
            this.renderPage(page);
        });
    }

    private setupPlayerCallbacks(): void {
        this.playerController.setCallbacks(
            (currentTime: number, duration: number) => {
                if (this.playerComponent) {
                    this.playerComponent.setProgress(currentTime);
                    this.playerComponent.updateTimeDisplay(currentTime);
                    if (duration > 0) {
                        this.playerComponent.updateDurationDisplay(duration);
                    }
                }
            },
            () => {
                this.currentPlayingTrackId = null;
                if (this.playerComponent) {
                    this.playerComponent.setPlaying(false);
                }
                if (this.currentPageInstance && 'updatePlayingState' in this.currentPageInstance) {
                    (this.currentPageInstance as MainPage | FavoritesPage).updatePlayingState(null, false);
                }
            },
            (track: Track | null) => {
                this.currentPlayingTrackId = track?.id || null;
                this.attachPlayer(track);
                if (this.currentPageInstance && 'updatePlayingState' in this.currentPageInstance) {
                    (this.currentPageInstance as MainPage | FavoritesPage).updatePlayingState(
                        this.currentPlayingTrackId,
                        this.playerController.isPlaying()
                    );
                }
            }
        );
    }

    private renderLayout(): void {
        const appRoot = document.getElementById('app');
        if (!appRoot) return;

        setChildren(appRoot, []);

        const header = new Header((page: string) => {
            if (page === 'logout') {
                this.logout();
            } else {
                this.router.navigate(page as PageType);
            }
        });

        this.header = header;
        const username = this.authController.getUsername();
        header.setUser(username);

        mount(appRoot, header.el);
        mount(appRoot, this.container);
    }

    private renderPage(page: PageType): void {
        switch (page) {
            case 'login':
                this.showLoginPage();
                break;
            case 'register':
                this.showRegisterPage();
                break;
            case 'main':
                this.showMainPage();
                break;
            case 'favorites':
                this.showFavoritesPage();
                break;
            case 'profile':
                this.showProfilePage();
                break;
        }
    }

    private destroyCurrentPage(): void {
        if (this.currentUnsubscribe) {
            this.currentUnsubscribe();
            this.currentUnsubscribe = null;
        }
        while (this.container.firstChild) {
            this.container.removeChild(this.container.firstChild);
        }
        this.currentPageInstance = null;
    }

    private showLoginPage(): void {
        const loginPage = new LoginPage(
            async (username: string, password: string) => {
                const success = await this.authController.login(username, password);
                if (success) {
                    this.header?.setUser(username);
                    await this.trackController.loadFavorites();
                    this.router.navigate('main');
                } else {
                    alert('Ошибка входа. Проверьте данные.');
                }
            },
            () => this.router.navigate('register')
        );
        this.currentPageInstance = loginPage;
        mount(this.container, loginPage.el);
    }

    private showRegisterPage(): void {
        const registerPage = new RegisterPage(
            async (username: string, password: string) => {
                const success = await this.authController.register(username, password);
                if (success) {
                    alert('Регистрация успешна! Теперь войдите.');
                    this.router.navigate('login');
                } else {
                    alert('Ошибка регистрации. Попробуйте другое имя.');
                }
            },
            () => this.router.navigate('login')
        );
        this.currentPageInstance = registerPage;
        mount(this.container, registerPage.el);
    }

    private showMainPage(): void {
        const state = this.store.getState();
        const isAuthorized = this.authController.isAuthenticated();

        const mainPage = new MainPage(
            state.tracks,
            (track: Track) => {
                this.handleTrackClick(track, state.tracks);
            },
            (track: Track) => {
                this.trackController.toggleFavorite(track);
            },
            (trackId: number) => this.trackController.isFavorite(trackId),
            () => this.authController.isAuthenticated(),
            () => this.currentPlayingTrackId,
            () => this.playerController.isPlaying()
        );

        this.currentPageInstance = mainPage;
        mount(this.container, mainPage.el);

        const currentTrack = this.playerController.getCurrentTrack();
        if (currentTrack) {
            this.attachPlayer(currentTrack);
        }

        this.currentUnsubscribe = this.store.subscribe(() => {
            if (this.currentPageInstance === mainPage) {
                const newState = this.store.getState();
                mainPage.updateTracks(newState.tracks);
                mainPage.updateFavoritesStatus((id: number) => this.trackController.isFavorite(id));
                mainPage.updatePlayingState(this.currentPlayingTrackId, this.playerController.isPlaying());
            }
        });
    }

    private showFavoritesPage(): void {
        const isAuthorized = this.authController.isAuthenticated();
        const favorites = this.trackController.getFavorites();

        const favoritesPage = new FavoritesPage(
            favorites,
            (track: Track) => {
                if (isAuthorized) {
                    this.handleTrackClick(track, favorites);
                }
            },
            (track: Track) => {
                if (isAuthorized) {
                    this.trackController.toggleFavorite(track);
                }
            },
            isAuthorized,
            () => this.currentPlayingTrackId,
            () => this.playerController.isPlaying()
        );

        this.currentPageInstance = favoritesPage;
        mount(this.container, favoritesPage.el);

        const currentTrack = this.playerController.getCurrentTrack();
        if (currentTrack && isAuthorized) {
            this.attachPlayer(currentTrack);
        }

        this.currentUnsubscribe = this.store.subscribe(() => {
            if (this.currentPageInstance === favoritesPage) {
                const newFavorites = this.trackController.getFavorites();
                favoritesPage.updateTracks(newFavorites);
                favoritesPage.updatePlayingState(this.currentPlayingTrackId, this.playerController.isPlaying());
            }
        });
    }

    private showProfilePage(): void {
        const username = this.authController.getUsername();
        const profilePage = new ProfilePage(
            username,
            () => this.router.navigate('login'),
            () => this.logout()
        );
        this.currentPageInstance = profilePage;
        mount(this.container, profilePage.el);
    }

    private handleTrackClick(track: Track, playlist: Track[]): void {
        const currentTrack = this.playerController.getCurrentTrack();
        
        if (currentTrack && currentTrack.id === track.id) {
            this.playerController.togglePlayPause();
            const isPlaying = this.playerController.isPlaying();
            if (this.currentPageInstance && 'updatePlayingState' in this.currentPageInstance) {
                (this.currentPageInstance as MainPage | FavoritesPage).updatePlayingState(
                    this.currentPlayingTrackId,
                    isPlaying
                );
            }
            if (this.playerComponent) {
                this.playerComponent.setPlaying(isPlaying);
            }
        } else {
            this.playerController.playTrack(track, playlist);
        }
    }

    private attachPlayer(track: Track | null): void {
        if (this.playerComponent) {
            const existingPlayer = document.querySelector('.player');
            if (existingPlayer) existingPlayer.remove();
            this.playerComponent = null;
        }

        if (!track) return;

        const currentTime = this.playerController.getCurrentTime();
        const duration = this.playerController.getDuration() || track.duration * 60;

        const player = new Player(
            () => {
                this.playerController.togglePlayPause();
                const isPlaying = this.playerController.isPlaying();
                this.playerComponent?.setPlaying(isPlaying);
                if (this.currentPageInstance && 'updatePlayingState' in this.currentPageInstance) {
                    (this.currentPageInstance as MainPage | FavoritesPage).updatePlayingState(
                        this.currentPlayingTrackId,
                        isPlaying
                    );
                }
            },
            () => this.playerController.prevTrack(),
            () => this.playerController.nextTrack(),
            (time: number) => this.playerController.seek(time),
            () => this.playerController.seekBackward(),
            () => this.playerController.seekForward(),
            () => {
                const newMode = this.playerController.toggleRepeat();
                this.playerComponent?.setRepeatMode(newMode);
            }
        );

        player.setTrack(track);
        player.setRepeatMode(this.playerController.getRepeatMode());
        player.setPlaying(this.playerController.isPlaying());
        player.setProgress(currentTime);
        if (duration > 0) {
            player.updateDurationDisplay(duration);
        }

        const appRoot = document.getElementById('app');
        if (appRoot) {
            mount(appRoot, player.el);
        }

        this.playerComponent = player;
    }

    private logout(): void {
        this.playerController.destroy();
        this.playerComponent = null;
        this.currentPlayingTrackId = null;
        this.authController.logout();
        this.header?.setUser(null);
        this.router.navigate('main');
    }
}