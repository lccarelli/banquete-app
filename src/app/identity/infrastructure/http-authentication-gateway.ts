import { HttpClient, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '@shared/infrastructure/api-url';
import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { InvalidCredentials } from '../domain/invalid-credentials';
import { Session } from '../domain/session';
import { SessionResponse } from './session-response';
import { toSession } from './to-session';

@Injectable()
export class HttpAuthenticationGateway implements AuthenticationGateway {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  async signIn(identifier: string, password: string): Promise<Session> {
    const body = { identificador: identifier, clave: password };
    try {
      const response = await firstValueFrom(
        this.http.post<SessionResponse>(`${this.apiUrl}/auth/ingresar`, body),
      );
      return toSession(response);
    } catch (error) {
      throw isUnauthorized(error) ? new InvalidCredentials() : error;
    }
  }
}

function isUnauthorized(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === HttpStatusCode.Unauthorized;
}
