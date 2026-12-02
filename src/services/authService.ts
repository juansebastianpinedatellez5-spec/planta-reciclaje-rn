// SERVICIO: llamadas al servidor de autenticacion.
// login y refresh usan axios DIRECTO (sin interceptores):
//  - en login todavia no hay token.
//  - en refresh, si usara authApi y fallara con 401, se llamaria a si mismo sin parar.
// getProfile usa authApi: ahi si se agrega el token solo.

import axios from 'axios';
import { authApi, AUTH_BASE_URL } from './authApi';
import { getRefreshToken, saveTokens } from './tokenService';
import { AuthProfile, AuthResponse, AuthTokens, LoginCredentials } from '../types';

// Inicia sesion. Devuelve los datos del usuario y los dos tokens.
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const { data } = await axios.post<AuthResponse>(
    `${AUTH_BASE_URL}/auth/login`,
    {
      username: credentials.username,
      password: credentials.password,
      // El access token dura 30 minutos.
      expiresInMins: 30,
    },
    { timeout: 10_000 },
  );
  return data;
}

// Pide tokens nuevos usando el refresh token.
export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  const { data } = await axios.post<AuthTokens>(
    `${AUTH_BASE_URL}/auth/refresh`,
    { refreshToken, expiresInMins: 30 },
    { timeout: 10_000 },
  );
  return data;
}

// Renueva la sesion completa: lee el refresh token, pide tokens nuevos y los guarda.
// Lo usan el interceptor (cuando hay un 401) y la accion refreshTokens del store.
export async function refreshSession(): Promise<AuthTokens> {
  const refreshToken = await getRefreshToken();
  if (refreshToken === null) {
    throw new Error('No hay refresh token guardado');
  }
  const nuevos = await refreshTokens(refreshToken);
  await saveTokens(nuevos);
  return nuevos;
}

// Pide los datos del usuario autenticado. Es una llamada protegida:
// el interceptor de authApi agrega el access token solo.
export async function getProfile(): Promise<AuthProfile> {
  const { data } = await authApi.get<AuthProfile>('/auth/me');
  return data;
}