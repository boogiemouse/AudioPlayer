import { el } from 'redom';
import { Input } from '../components/Input';
import { Button } from '../components/Button';

export class LoginPage {
  el: HTMLElement;
  private usernameInput: Input;
  private passwordInput: Input;
  private loginBtn: Button;

  constructor(onLogin: (username: string, password: string) => void, onRegister: () => void) {
    this.usernameInput = new Input({
      type: 'text',
      placeholder: 'Имя пользователя',
      className: 'auth-form__input',
      icon: 'fas fa-user',
    });
    this.passwordInput = new Input({
      type: 'password',
      placeholder: 'Пароль',
      className: 'auth-form__input',
      icon: 'fas fa-lock',
    });
    this.loginBtn = new Button({
      text: 'Войти',
      className: 'auth-form__button',
      onClick: () => {
        onLogin(this.usernameInput.getValue(), this.passwordInput.getValue());
      },
    });

    const registerLink = new Button({ text: 'Зарегистрироваться', onClick: onRegister });

    const titleIcon = el('i');
    titleIcon.classList.add('fas', 'fa-headphones');
    const titleSpan = el('span', {}, ' Вход в Audify');
    const title = el('h2', { class: 'auth-form__title' }, [titleIcon, titleSpan]);

    const form = el('div', { class: 'auth-form' });
    form.appendChild(title);
    form.appendChild(this.usernameInput.el);
    form.appendChild(this.passwordInput.el);
    form.appendChild(this.loginBtn.el);

    const linkDiv = el('div', { class: 'auth-form__link' });
    linkDiv.appendChild(document.createTextNode('Нет аккаунта? '));
    linkDiv.appendChild(registerLink.el);
    form.appendChild(linkDiv);

    const page = el('div', { class: 'page' });
    page.appendChild(form);
    this.el = page;
  }
}
