// TIPOS: aqui defino la forma de los datos de la planta.
// Todo el proyecto usa estos tipos. Asi TypeScript avisa si me equivoco.

// Los 4 materiales que clasifica la planta.
export type Material = 'plastico' | 'carton' | 'vidrio' | 'metal';

// Estados de una recepcion (camion que llega a la bascula).
export type Estado = 'en_bascula' | 'descargando' | 'finalizado';

// Una recepcion = un camion que llega con material.
// Es el "elemento" del dominio (como Libro en biblioteca).
export interface Recepcion {
  id: string;
  placa: string; // placa del camion
  conductor: string;
  material: Material;
  pesoKg: number; // peso neto en kilos
  estado: Estado;
}

// Lo que se manda al servidor para crear un camion.
// Es Recepcion sin "id": el id lo pone el servidor.
export type CrearRecepcionPayload = Omit<Recepcion, 'id'>;

// Lo que devuelve la lista de camiones: los datos y de donde salieron.
// "red" = vienen de la API. "cache" = vienen de la copia guardada (sin internet).
export interface RecepcionesConOrigen {
  recepciones: Recepcion[];
  origen: 'red' | 'cache';
}

// ===== AUTENTICACION =====

// Los dos tokens que da el servidor al iniciar sesion.
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// Datos del usuario que inicio sesion.
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

// Lo que escribe el usuario en el formulario de login.
export interface LoginCredentials {
  username: string;
  password: string;
}

// Respuesta del servidor al iniciar sesion: datos del usuario + los dos tokens.
export interface AuthResponse extends AuthTokens, AuthUser {
  image: string;
}

// Respuesta de /auth/me: los datos del usuario, sin tokens.
export type AuthProfile = AuthUser;