import Lenis from 'lenis';

let instance: Lenis | null = null;

export function setLenis(next: Lenis | null): void {
  instance = next;
}

export function getLenis(): Lenis | null {
  return instance;
}

export function scrollToSection(id: string): void {
  const element = document.getElementById(`section-${id}`);
  if (!element) return;

  if (instance) {
    instance.scrollTo(element, { offset: 0, duration: 1.6 });
    return;
  }

  element.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function lockScroll(locked: boolean): void {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.body.style.overflow = locked ? 'hidden' : '';
}
