import { el } from 'redom';
import { Button } from '../components/Button';

export class ProfilePage {
  el: HTMLElement;

  constructor(username: string | null, onLogin: () => void, onLogout: () => void) {
    const titleIcon = el('i');
    titleIcon.classList.add('fas', 'fa-user');
    const titleSpan = el('span', {}, ' Профиль');
    const title = el('h1', { class: 'page__title' }, [titleIcon, titleSpan]);

    const avatarIcon = el('i');
    avatarIcon.classList.add('fas', 'fa-user-circle');
    avatarIcon.style.fontSize = '4rem';
    const avatar = el('div', { class: 'profile__avatar' }, [avatarIcon]);

    if (!username) {
      const messageIcon = el('i');
      messageIcon.classList.add('fas', 'fa-lock');
      const messageSpan = el('span', {}, ' Вы не авторизованы');
      const message = el('div', { class: 'profile__message' }, [messageIcon, messageSpan]);
      const loginBtn = new Button({
        icon: 'fas fa-sign-in-alt',
        text: 'Войти',
        className: 'profile__login',
        onClick: onLogin,
      });

      this.el = el('div');
      this.el.classList.add('page', 'profile');
      this.el.appendChild(title);
      this.el.appendChild(avatar);
      this.el.appendChild(message);
      this.el.appendChild(loginBtn.el);
    } else {
      const nameEl = el('div', { class: 'profile__name' }, username);
      const logoutBtn = new Button({
        icon: 'fas fa-sign-out-alt',
        text: 'Выйти',
        className: 'profile__logout',
        onClick: onLogout,
      });

      this.el = el('div');
      this.el.classList.add('page', 'profile');
      this.el.appendChild(title);
      this.el.appendChild(avatar);
      this.el.appendChild(nameEl);
      this.el.appendChild(logoutBtn.el);
    }
  }
}
