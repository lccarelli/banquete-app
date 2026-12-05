import { Author } from '../domain/author';
import { Likes } from '../domain/likes';
import { Recipe, RecipeId } from '../domain/recipe';
import { RecipeKind } from '../domain/recipe-kind';
import { RecipePage } from '../domain/recipe-page';
import { AuthorResponse, RecipePageResponse, RecipeResponse } from './recipe-response';

const KINDS: Record<RecipeResponse['tipo'], RecipeKind> = {
  receta: 'recipe',
  tip: 'tip',
  experiencia: 'experience',
};

export function toRecipePage(response: RecipePageResponse): RecipePage {
  return {
    recipes: response.datos.map(toRecipe),
    nextOffset: response.offset + response.datos.length,
    hasMore: response.hayMas,
  };
}

export function toRecipe(response: RecipeResponse): Recipe {
  return new Recipe(
    response._id as RecipeId,
    {
      kind: KINDS[response.tipo],
      title: response.titulo,
      note: response.mensaje,
      coverUrl: response.imagen,
      publishedAt: new Date(response.fecha),
    },
    toAuthor(response.usuario),
    new Likes(response.cantidadMeGusta, response.meGusta ?? false),
    response.cantidadComentarios,
  );
}

function toAuthor(response: AuthorResponse): Author {
  return {
    username: response.nombreUsuario,
    displayName: [response.nombre, response.apellido].filter(Boolean).join(' '),
    avatarUrl: response.imagenPerfil,
  };
}
