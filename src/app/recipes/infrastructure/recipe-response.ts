export interface AuthorResponse {
  readonly _id: string;
  readonly nombre: string;
  readonly apellido?: string;
  readonly nombreUsuario: string;
  readonly imagenPerfil?: string;
}

export interface RecipeResponse {
  readonly _id: string;
  readonly usuario: AuthorResponse;
  readonly tipo: 'receta' | 'tip' | 'experiencia';
  readonly titulo: string;
  readonly mensaje: string;
  readonly imagen?: string;
  readonly cantidadMeGusta: number;
  readonly meGusta?: boolean;
  readonly cantidadComentarios: number;
  readonly fecha: string;
}

export interface RecipePageResponse {
  readonly datos: readonly RecipeResponse[];
  readonly offset: number;
  readonly limit: number;
  readonly hayMas: boolean;
}
