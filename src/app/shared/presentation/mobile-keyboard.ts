import { Keyboard } from '@capacitor/keyboard';

const MARGIN = 16;
const FIELDS = 'input, textarea, select';
const KEEPS_FOCUS = `${FIELDS}, label, button`;

function focusedField(): HTMLElement | null {
  const focused = document.activeElement;
  return focused instanceof HTMLElement && focused.matches(FIELDS) ? focused : null;
}

function inputsAfter(input: HTMLInputElement): HTMLInputElement[] {
  const inputs = [
    ...(input.form?.querySelectorAll<HTMLInputElement>('input:not([type=hidden]):not(:disabled)') ??
      []),
  ];
  return inputs.slice(inputs.indexOf(input) + 1);
}

function revealWithAction(keyboardHeight: number): void {
  const field = focusedField();
  if (!field) {
    return;
  }
  const visible = window.innerHeight - keyboardHeight;
  const { top, bottom } = field.getBoundingClientRect();
  const action = field.closest('form')?.querySelector('[type="submit"]')?.getBoundingClientRect();
  const fitsWithAction = action && action.bottom - top <= visible - 2 * MARGIN;
  const lowest = fitsWithAction ? action.bottom : bottom;
  if (lowest > visible - MARGIN) {
    window.scrollBy({ top: lowest - visible + MARGIN, behavior: 'smooth' });
  }
}

function hintEnterKey(event: FocusEvent): void {
  const input = event.target;
  if (input instanceof HTMLInputElement && input.form && !input.hasAttribute('enterkeyhint')) {
    input.enterKeyHint = inputsAfter(input).length ? 'next' : 'go';
  }
}

function moveToNextOnEnter(event: KeyboardEvent): void {
  const input = event.target;
  if (event.key !== 'Enter' || !(input instanceof HTMLInputElement) || !input.form) {
    return;
  }
  const next = inputsAfter(input)[0];
  if (next) {
    event.preventDefault();
    next.focus();
  }
}

function closeOnOutsideTap(event: PointerEvent): void {
  const target = event.target;
  if (target instanceof Element && !target.closest(KEEPS_FOCUS)) {
    focusedField()?.blur();
  }
}

export function setUpMobileKeyboard(platform: string): void {
  document.addEventListener('focusin', hintEnterKey);
  document.addEventListener('keydown', moveToNextOnEnter);
  document.addEventListener('pointerdown', closeOnOutsideTap);
  if (platform !== 'ios') {
    return;
  }
  const root = document.documentElement.style;
  Keyboard.setAccessoryBarVisible({ isVisible: false }).catch(() => undefined);
  Keyboard.addListener('keyboardWillShow', ({ keyboardHeight }) =>
    root.setProperty('--teclado', `${keyboardHeight}px`),
  );
  Keyboard.addListener('keyboardDidShow', ({ keyboardHeight }) => revealWithAction(keyboardHeight));
  Keyboard.addListener('keyboardWillHide', () => root.setProperty('--teclado', '0px'));
}
