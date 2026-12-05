export interface UserResponse {
  readonly _id: string;
  readonly nombre: string;
  readonly apellido?: string;
  readonly nombreUsuario: string;
  readonly imagenPerfil?: string;
  readonly perfil: 'usuario' | 'administrador';
}

export interface SessionResponse {
  readonly token: string;
  readonly usuario: UserResponse;
}
