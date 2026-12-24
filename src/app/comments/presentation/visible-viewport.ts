export function followVisibleViewport(element: HTMLElement): () => void {
  const viewport = window.visualViewport;
  if (!viewport) {
    return () => undefined;
  }
  const fit = () => {
    element.style.setProperty('--visible-alto', `${viewport.height}px`);
    element.style.setProperty('--visible-arriba', `${viewport.offsetTop}px`);
  };
  fit();
  viewport.addEventListener('resize', fit);
  viewport.addEventListener('scroll', fit);
  return () => {
    viewport.removeEventListener('resize', fit);
    viewport.removeEventListener('scroll', fit);
  };
}
