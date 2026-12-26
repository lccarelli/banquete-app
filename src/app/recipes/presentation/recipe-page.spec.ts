import { readRecipePage } from './recipe-page';

const PAGE = `<html><body>
<header><nav><a>Inicio</a><a>Recetas</a></nav></header>
<section>
  <h1> Arroz meloso </h1>
  <p>Una receta de la casa.</p>
</section>
<section>
  <div>
    <h2>Ingredientes</h2><span>Para 4 porciones</span>
    <ul>
      <li><span></span><span>150 g arroz carnaroli</span></li>
      <li><span></span><span>Azafrán</span></li>
      <li><span></span><span>Caldo de pescado c/n</span></li>
    </ul>
  </div>
  <div>
    <h2>Preparación</h2>
    <p>Un arroz entre seco y caldoso.</p>
    <p>PROCEDIMIENTO:</p>
    <p>1. Dorar los mariscos. Reservar.<br />2. Sumar el arroz y el caldo.</p>
    <p>Tip: tené todo listo antes de empezar.</p>
  </div>
</section>
<section><h2>Más recetas</h2><a>Fideos con manteca</a></section>
<footer>Contacto</footer>
</body></html>`;

describe('readRecipePage', () => {
  it('reads a recipe page without recipe data', () => {
    const recipe = readRecipePage(PAGE, 'https://www.cocina.test/arroz');

    expect(recipe?.title).toBe('Arroz meloso');
    expect(recipe?.facts.yield).toEqual({ amount: 4, per: 'servings' });
    expect(recipe?.ingredients.map((each) => each.name)).toEqual([
      'arroz carnaroli',
      'Azafrán',
      'Caldo de pescado',
    ]);
    expect(recipe?.steps.map((step) => step.text)).toEqual([
      'Dorar los mariscos. Reservar.',
      'Sumar el arroz y el caldo.',
    ]);
    expect(recipe?.note).toBe(
      'Un arroz entre seco y caldoso.\nTip: tené todo listo antes de empezar.\n\nReceta de cocina.test',
    );
  });

  it('gives nothing for a page without ingredients', () => {
    expect(readRecipePage('<h1>Hola</h1><p>Nada</p>', 'https://cocina.test')).toBeNull();
  });
});
