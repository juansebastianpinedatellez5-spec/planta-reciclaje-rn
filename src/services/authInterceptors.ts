// SERVICIO: interceptores de authApi.
// Un interceptor es codigo que corre en CADA peticion o respuesta.
//  1. De PETICION: agrega el access token en el header Authorization.
//  2. De RESPUESTA: si el servidor dice 401 (token vencido), renueva la sesion
//     y repite la peticion, sin que el usuario se de cuenta.

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { authApi } from './authApi';
import { refreshSession } from './authService';
import { getAccessToken } from './tokenService';
import { AuthTokens } from '../types';

// Una peticion con una marca extra: "_retry". Asi no se reintenta para siempre.
interface PeticionReintentable extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Si llegan varios 401 al mismo tiempo, se renueva UNA sola vez y todos esperan.
let renovacionEnCurso: Promise<AuthTokens> | null = null;

// Para instalar los interceptores solo una vez.
let instalado = false;

// alExpirarSesion: que hacer cuando ya no se puede renovar (cerrar sesion).
export function setupAuthInterceptors(alExpirarSesion: () => void): void {
  if (instalado) {
    return;
  }
  instalado = true;

  // 1. PETICION: agrega el token guardado.
  authApi.interceptors.request.use(async (config) => {
    const token = await getAccessToken();
    if (token !== null) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // 2. RESPUESTA: si el token vencio, renueva y repite.
  authApi.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as PeticionReintentable | undefined;
      const estado = error.response?.status;
      // Esta API responde 401 (o 403) cuando el token esta vencido.
      const tokenVencido = estado === 401 || estado === 403;

      // Si es otro error, o ya se reintento una vez, el error sigue su camino.
      if (!tokenVencido || original === undefined || original._retry === true) {
        return Promise.reject(error);
      }
      original._retry = true;

      try {
        if (renovacionEnCurso === null) {
          renovacionEnCurso = refreshSession().finally(() => {
            renovacionEnCurso = null;
          });
        }
        const nuevos = await renovacionEnCurso;
        // Repite la peticion original con el token nuevo.
        original.headers.Authorization = `Bearer ${nuevos.accessToken}`;
        return authApi(original);
      } catch (errorRenovacion) {
        // Sin internet no se cierra la sesion: el problema es la red, no el token.
        const sinRed =
          axios.isAxiosError(errorRenovacion) && errorRenovacion.response === undefined;
        if (!sinRed) {
          alExpirarSesion();
        }
        return Promise.reject(error);
      }
    },
  );
}