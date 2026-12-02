// SERVICIO: instancia de Axios para la API de autenticacion.
// Es DISTINTA de apiClient (la de los camiones, en mockapi.io).
// El token de sesion SOLO se manda a esta API, que es la que lo creo.
// Nunca se manda a mockapi.io: seria regalar el token a otro servidor.

import axios from 'axios';

// Servidor de autenticacion de prueba (el que usa la guia del bootcamp).
export const AUTH_BASE_URL = 'https://dummyjson.com';

export const authApi = axios.create({
  baseURL: AUTH_BASE_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});