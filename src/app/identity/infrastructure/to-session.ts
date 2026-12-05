import { Cook, CookId } from '../domain/cook';
import { Session } from '../domain/session';
import { SessionResponse, UserResponse } from './session-response';

export function toSession(response: SessionResponse): Session {
  return { token: response.token, cook: toCook(response.usuario) };
}

function toCook(user: UserResponse): Cook {
  return {
    id: user._id as CookId,
    username: user.nombreUsuario,
    displayName: [user.nombre, user.apellido].filter(Boolean).join(' '),
    avatarUrl: user.imagenPerfil,
    role: user.perfil === 'administrador' ? 'admin' : 'cook',
  };
}
