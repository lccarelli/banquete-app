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

  it('finds the recipe below headings that only index the page', () => {
    const recipe = readRecipePage(
      `<h1>Manzanas asadas: el postre más fácil</h1>
      <h3>Ingredientes para hacer manzanas asadas:</h3><h3>Receta paso a paso:</h3>
      <h2>Por qué hacerlas</h2><p>Porque son ricas.</p>
      <p><strong>Ingredientes para hacer manzanas asadas:</strong></p>
      <ul><li>4 manzanas medianas</li><li>1 cdita. de canela</li></ul>
      <p><strong>Receta paso a paso:</strong></p>
      <ol><li>Vaciar las manzanas. Rellenarlas.</li><li>Cocinar a 180°C 15 minutos.</li></ol>
      <p>Tiempo: 10 min | Porciones: 4</p>
      <h2>Preguntas frecuentes</h2><p>¿Se pueden congelar? Sí.</p>`,
      'https://cocina.test/manzanas',
    );

    expect(recipe?.title).toBe('Manzanas asadas');
    expect(recipe?.facts.yield).toEqual({ amount: 4, per: 'servings' });
    expect(recipe?.ingredients).toEqual([
      { name: 'manzanas medianas', quantity: 4, unit: 'unit' },
      { name: 'canela', quantity: 1, unit: 'teaspoon' },
    ]);
    expect(recipe?.steps.map((step) => step.text)).toEqual([
      'Vaciar las manzanas. Rellenarlas.',
      'Cocinar a 180°C 15 minutos.',
    ]);
    expect(recipe?.note).toBe('Tiempo: 10 min | Porciones: 4\n\nReceta de cocina.test');
  });

  it('gives nothing for a page without ingredients', () => {
    expect(readRecipePage('<h1>Hola</h1><p>Nada</p>', 'https://cocina.test')).toBeNull();
  });
});
