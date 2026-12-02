// STORE: sesion del usuario (estado global con Zustand).
// - Los TOKENS se guardan en SecureStore (tokenService), NUNCA aqui.
// - Aqui solo viven los datos del usuario y si hay sesion.
// - "persist" guarda user e isAuthenticated para que la sesion siga al reiniciar la app.
// - "partialize" elige QUE se guarda: solo user e isAuthenticated.

import axios from 'axios';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as authService from '../services/authService';
import { setupAuthInterceptors } from '../services/authInterceptors';
import { clearTokens, saveTokens } from '../services/tokenService';
import { AuthUser, LoginCredentials } from '../types';

interface AuthState {
  // Datos
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Acciones
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<void>;
  clearError: () => void;
}

// Convierte un error de Axios en un mensaje para el usuario.
function mensajeDeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response === undefined) {
      return 'Sin conexion. Revisa tu internet.';
    }
    if (error.response.status === 400 || error.response.status === 401) {
      return 'Usuario o contrasena incorrectos.';
    }
  }
  return 'No se pudo iniciar sesion. Intenta de nuevo.';
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Inicia sesion: pide los datos al servidor, guarda los tokens y marca la sesion.
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const respuesta = await authService.login(credentials);
          // Los tokens van a SecureStore.
          await saveTokens({
            accessToken: respuesta.accessToken,
            refreshToken: respuesta.refreshToken,
          });
          // Aqui solo se guardan los datos del usuario (sin tokens).
          set({
            user: {
              id: respuesta.id,
              username: respuesta.username,
              email: respuesta.email,
              firstName: respuesta.firstName,
              lastName: respuesta.lastName,
              image: respuesta.image,
            },
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ error: mensajeDeError(error), isLoading: false });
        }
      },

      // Cierra la sesion: borra los tokens y limpia el estado.
      logout: async () => {
        await clearTokens();
        set({ user: null, isAuthenticated: false, isLoading: false, error: null });
      },

      // Pide tokens nuevos. Si no se puede, cierra la sesion.
      refreshTokens: async () => {
        try {
          await authService.refreshSession();
        } catch {
          await get().logout();
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Solo se guarda esto. Los tokens NO se guardan aqui.
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// Si el interceptor no puede renovar el token, cierra la sesion.
setupAuthInterceptors(() => {
  void useAuthStore.getState().logout();
});