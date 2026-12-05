import { Likes } from '../domain/likes';
import { RecipeResponse } from './recipe-response';
import { toRecipe, toRecipePage } from './to-recipe';

const response: RecipeResponse = {
  _id: '665f1c2e9b1d8a0012345678',
  usuario: { _id: 'u1', nombre: 'Laura', apellido: 'Carelli', nombreUsuario: 'laura' },
  tipo: 'experiencia',
  titulo: 'Mi primer pan',
  mensaje: 'Salió chato pero rico',
  cantidadMeGusta: 7,
  meGusta: true,
  cantidadComentarios: 2,
  fecha: '2026-11-01T12:00:00.000Z',
};

describe('toRecipe', () => {
  it('translates the API vocabulary into the domain', () => {
    const recipe = toRecipe(response);

    expect(recipe.content.kind).toBe('experience');
    expect(recipe.content.title).toBe('Mi primer pan');
    expect(recipe.author.displayName).toBe('Laura Carelli');
    expect(recipe.likes).toEqual(new Likes(7, true));
    expect(recipe.content.publishedAt.toISOString()).toBe('2026-11-01T12:00:00.000Z');
  });

  it('treats a missing like flag as not liked', () => {
    const { meGusta, ...withoutFlag } = response;

    expect(toRecipe(withoutFlag).likes.givenByMe).toBe(false);
  });

  it('computes the next offset from the received recipes', () => {
    const page = toRecipePage({ datos: [response], offset: 20, limit: 10, hayMas: true });

    expect(page.nextOffset).toBe(21);
    expect(page.hasMore).toBe(true);
  });
});
