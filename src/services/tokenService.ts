// SERVICIO: guardar los tokens de sesion en SecureStore.
// SecureStore guarda el valor CIFRADO en el telefono.
// Los tokens van SOLO aqui. Nunca en AsyncStorage ni en MMKV (no estan cifrados).
// Toda la logica de tokens vive en este archivo: las pantallas no la tocan.

import * as SecureStore from 'expo-secure-store';
import { AuthTokens } from '../types';

// Nombres con que se guardan los tokens.
const KEYS = {
  ACCESS: 'auth_access_token',
  REFRESH: 'auth_refresh_token',
} as const;

// Guarda los dos tokens.
export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(KEYS.ACCESS, tokens.accessToken),
    SecureStore.setItemAsync(KEYS.REFRESH, tokens.refreshToken),
  ]);
}

// Lee el access token. Si no hay, devuelve null.
export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.ACCESS);
}

// Lee el refresh token. Si no hay, devuelve null.
export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.REFRESH);
}

// Borra los dos tokens (cerrar sesion).
export async function clearTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(KEYS.ACCESS),
    SecureStore.deleteItemAsync(KEYS.REFRESH),
  ]);
}