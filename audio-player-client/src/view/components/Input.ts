import { el } from 'redom';

interface InputProps {
  type: string;
  placeholder: string;
  className?: string;
  value?: string;
  icon?: string;
}

export class Input {
  el: HTMLElement;
  private inputEl: HTMLInputElement;

  constructor({ type, placeholder, className = '', value = '', icon }: InputProps) {
    const wrapper = el('div', { class: 'input-wrapper' });

    if (icon) {
      const iconEl = el('i');
      const iconClasses = icon.split(' ').filter((c) => c);
      iconClasses.forEach((c) => iconEl.classList.add(c));
      iconEl.classList.add('input-icon');
      wrapper.appendChild(iconEl);
    }

    this.inputEl = el('input', {
      type,
      placeholder,
      value,
    }) as HTMLInputElement;

    this.inputEl.classList.add('input');

    const classes = className.split(' ').filter((c) => c);
    classes.forEach((c) => this.inputEl.classList.add(c));

    wrapper.appendChild(this.inputEl);
    this.el = wrapper;
  }

  getValue(): string {
    return this.inputEl.value;
  }

  setValue(value: string) {
    this.inputEl.value = value;
  }

  clear() {
    this.inputEl.value = '';
  }
}
