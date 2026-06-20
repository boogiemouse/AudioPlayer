import { el } from 'redom';

interface ButtonProps {
  text?: string;
  icon?: string;
  className?: string;
  onClick?: (e: Event) => void;
}

export class Button {
  el: HTMLElement;
  private iconEl: HTMLElement | null = null;
  private textEl: HTMLElement | null = null;

  constructor({ text = '', icon, className = '', onClick }: ButtonProps) {
    this.el = el('button', {
      onclick: onClick,
    });

    this.el.classList.add('btn');

    const classes = className.split(' ').filter((c) => c);
    classes.forEach((c) => this.el.classList.add(c));

    if (icon) {
      const iconClasses = icon.split(' ').filter((c) => c);
      this.iconEl = el('i');
      iconClasses.forEach((c) => this.iconEl!.classList.add(c));
      this.el.appendChild(this.iconEl);
    }

    if (text) {
      this.textEl = el('span', {}, text);
      if (this.iconEl) {
        this.el.appendChild(document.createTextNode(' '));
      }
      this.el.appendChild(this.textEl);
    }
  }

  setText(text: string) {
    if (this.textEl) {
      this.textEl.textContent = text;
    } else if (!this.iconEl) {
      this.el.textContent = text;
    }
  }

  setIcon(icon: string) {
    const iconClasses = icon.split(' ').filter((c) => c);
    if (this.iconEl) {
      this.iconEl.className = '';
      iconClasses.forEach((c) => this.iconEl!.classList.add(c));
    } else {
      this.iconEl = el('i');
      iconClasses.forEach((c) => this.iconEl!.classList.add(c));
      this.el.insertBefore(this.iconEl, this.el.firstChild);
    }
  }

  setDisabled(disabled: boolean) {
    const buttonEl = this.el as HTMLButtonElement;
    if (disabled) {
      buttonEl.disabled = true;
      buttonEl.classList.add('disabled');
    } else {
      buttonEl.disabled = false;
      buttonEl.classList.remove('disabled');
    }
  }
}
