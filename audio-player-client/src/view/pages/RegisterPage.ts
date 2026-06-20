import { el } from 'redom';
import { Input } from '../components/Input';
import { Button } from '../components/Button';

export class RegisterPage {
  el: HTMLElement;
  private usernameInput: Input;
  private passwordInput: Input;
  private registerBtn: Button;

  constructor(onRegister: (username: string, password: string) => void, onLogin: () => void) {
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
    this.registerBtn = new Button({
      text: 'Зарегистрироваться',
      className: 'auth-form__button',
      onClick: () => {
        onRegister(this.usernameInput.getValue(), this.passwordInput.getValue());
      },
    });

    const loginLink = new Button({ text: 'Войти', onClick: onLogin });

    const titleIcon = el('i');
    titleIcon.classList.add('fas', 'fa-user-plus');
    const titleSpan = el('span', {}, ' Регистрация');
    const title = el('h2', { class: 'auth-form__title' }, [titleIcon, titleSpan]);

    const form = el('div', { class: 'auth-form' });
    form.appendChild(title);
    form.appendChild(this.usernameInput.el);
    form.appendChild(this.passwordInput.el);
    form.appendChild(this.registerBtn.el);

    const linkDiv = el('div', { class: 'auth-form__link' });
    linkDiv.appendChild(document.createTextNode('Уже есть аккаунт? '));
    linkDiv.appendChild(loginLink.el);
    form.appendChild(linkDiv);

    const page = el('div', { class: 'page' });
    page.appendChild(form);
    this.el = page;
  }
}
