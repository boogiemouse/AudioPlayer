export type PageType = 'login' | 'register' | 'main' | 'favorites' | 'profile';

export class Router {
    private currentPage: PageType = 'main';
    private onNavigateCallback: ((page: PageType) => void) | null = null;

    constructor() {
        window.addEventListener('hashchange', () => {
            const page = (window.location.hash.slice(1) as PageType) || 'main';
            this.navigate(page);
        });
    }

    setOnNavigate(callback: (page: PageType) => void): void {
        this.onNavigateCallback = callback;
    }

    navigate(page: PageType): void {
        if (this.currentPage === page) return;
        this.currentPage = page;
        window.location.hash = page;
        if (this.onNavigateCallback) {
            this.onNavigateCallback(page);
        }
    }

    getCurrentPage(): PageType {
        return this.currentPage;
    }

    getPageFromHash(): PageType {
        const hash = window.location.hash.slice(1);
        if (hash === 'login' || hash === 'register' || hash === 'main' || hash === 'favorites' || hash === 'profile') {
            return hash as PageType;
        }
        return 'main';
    }

    init(): void {
        const page = this.getPageFromHash();
        this.currentPage = page;
        window.location.hash = page;
        if (this.onNavigateCallback) {
            this.onNavigateCallback(page);
        }
    }
}