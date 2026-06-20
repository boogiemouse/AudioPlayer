import { el } from 'redom';
import { Button } from '../components/Button';

export class Header {
    el: HTMLElement;
    private onNavigate: (page: string) => void;
    private username: string | null = null;
    private dropdownEl: HTMLElement;
    private profileBtn: HTMLElement;
    private dropdownOpen: boolean = false;
    private navEl: HTMLElement;

    constructor(onNavigate: (page: string) => void) {
        this.onNavigate = onNavigate;

        const mainBtn = new Button({
            icon: 'fas fa-music',
            text: 'Главная',
            className: 'header__nav-btn',
            onClick: () => this.onNavigate('main')
        });

        const favoritesBtn = new Button({
            icon: 'fas fa-heart',
            text: 'Избранное',
            className: 'header__nav-btn',
            onClick: () => this.onNavigate('favorites')
        });

        this.navEl = el('nav', { class: 'header__nav' });
        this.navEl.appendChild(mainBtn.el);
        this.navEl.appendChild(favoritesBtn.el);

        this.profileBtn = el('button', { class: 'header__profile-btn' });
        const profileIcon = el('i');
        profileIcon.classList.add('fas', 'fa-user');
        this.profileBtn.appendChild(profileIcon);

        this.dropdownEl = el('div', { class: 'header__dropdown' });

        const logoIcon = el('i');
        logoIcon.classList.add('fas', 'fa-headphones');
        const logoSpan = el('span', {}, ' Audify');
        const logo = el('div', { class: 'header__logo' });
        logo.appendChild(logoIcon);
        logo.appendChild(logoSpan);

        const rightSection = el('div', { class: 'header__right' });
        rightSection.appendChild(this.profileBtn);
        rightSection.appendChild(this.dropdownEl);

        this.el = el('header', { class: 'header' });
        this.el.appendChild(logo);
        this.el.appendChild(this.navEl);
        this.el.appendChild(rightSection);

        this.profileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleDropdown();
        });

        document.addEventListener('click', () => {
            this.closeDropdown();
        });
    }

    private toggleDropdown() {
        if (this.dropdownOpen) {
            this.closeDropdown();
        } else {
            this.openDropdown();
        }
    }

    private openDropdown() {
        this.dropdownEl.classList.add('open');
        this.dropdownOpen = true;
    }

    private closeDropdown() {
        this.dropdownEl.classList.remove('open');
        this.dropdownOpen = false;
    }

    setUser(username: string | null) {
        this.username = username;
        this.updateDropdown();
    }

    private updateDropdown() {
        this.dropdownEl.innerHTML = '';

        if (this.username) {
            const userInfo = el('div', { class: 'header__dropdown-user' });
            const userIcon = el('i');
            userIcon.classList.add('fas', 'fa-user-circle');
            const userSpan = el('span', {}, this.username);
            userInfo.appendChild(userIcon);
            userInfo.appendChild(userSpan);

            userInfo.style.cursor = 'pointer';
            userInfo.addEventListener('click', () => {
                this.closeDropdown();
                this.onNavigate('profile');
            });

            const logoutItem = el('div', { class: 'header__dropdown-item' });
            const logoutIcon = el('i');
            logoutIcon.classList.add('fas', 'fa-sign-out-alt');
            const logoutSpan = el('span', {}, 'Выйти');
            logoutItem.appendChild(logoutIcon);
            logoutItem.appendChild(logoutSpan);
            logoutItem.addEventListener('click', () => {
                this.closeDropdown();
                this.onNavigate('logout');
            });

            this.dropdownEl.appendChild(userInfo);
            this.dropdownEl.appendChild(logoutItem);
        } else {
            const loginItem = el('div', { class: 'header__dropdown-item' });
            const loginIcon = el('i');
            loginIcon.classList.add('fas', 'fa-sign-in-alt');
            const loginSpan = el('span', {}, 'Войти');
            loginItem.appendChild(loginIcon);
            loginItem.appendChild(loginSpan);
            loginItem.addEventListener('click', () => {
                this.closeDropdown();
                this.onNavigate('login');
            });

            const registerItem = el('div', { class: 'header__dropdown-item' });
            const registerIcon = el('i');
            registerIcon.classList.add('fas', 'fa-user-plus');
            const registerSpan = el('span', {}, 'Регистрация');
            registerItem.appendChild(registerIcon);
            registerItem.appendChild(registerSpan);
            registerItem.addEventListener('click', () => {
                this.closeDropdown();
                this.onNavigate('register');
            });

            this.dropdownEl.appendChild(loginItem);
            this.dropdownEl.appendChild(registerItem);
        }
    }
}