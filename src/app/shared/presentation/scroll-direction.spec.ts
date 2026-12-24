import { ScrollDirection } from './scroll-direction';

function scrollTo(y: number): void {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  window.dispatchEvent(new Event('scroll'));
}

describe('ScrollDirection', () => {
  let scroll: ScrollDirection;

  beforeEach(() => {
    scrollTo(0);
    scroll = new ScrollDirection();
  });

  it('muestra el menú arriba de todo fuera del buscador', () => {
    expect(scroll.showBars()).toBe(true);
  });

  it('lo esconde mientras se escribe aunque esté arriba', () => {
    scroll.searchMode('typing');
    expect(scroll.showBars()).toBe(false);
  });

  it('con resultados lo esconde al bajar y lo trae al subir', () => {
    scroll.searchMode('results');
    scrollTo(400);
    expect(scroll.showBars()).toBe(false);
    scrollTo(300);
    expect(scroll.showBars()).toBe(true);
  });

  it('al salir del buscador vuelve a mostrarlo arriba', () => {
    scroll.searchMode('results');
    scroll.searchMode('off');
    expect(scroll.showBars()).toBe(true);
  });
});
