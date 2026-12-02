# Planta de Reciclaje — React Native

App móvil para automatizar el flujo de una planta de reciclaje: registro de los camiones que llegan a la báscula, clasificación del material (plástico, cartón, vidrio y metal), seguimiento del estado de cada camión y resumen de la operación.

Proyecto formativo del SENA, construido semana a semana con React Native, Expo y TypeScript.

## Qué puede hacer la app

- **Iniciar sesión** con un usuario. La sesión se mantiene al cerrar y abrir la app.
- **Ver la lista de camiones** (recepciones) con buscador, orden y modo compacto.
- **Registrar y editar camiones** con formularios validados (placa, conductor, material, peso y estado).
- **Marcar camiones como prioritarios** y verlos en su propia pestaña, con un contador.
- **Ver la lista sin internet**: guarda una copia y avisa que los datos pueden estar desactualizados.
- **Guardar preferencias** (orden, modo compacto, ocultar finalizados) y un código de acceso cifrado.
- **Ver el perfil** con un resumen de la planta y cerrar sesión.

## Tecnologías

| Para qué | Qué se usa |
| --- | --- |
| Base | React Native, Expo SDK 58, TypeScript estricto |
| Navegación | React Navigation (Tab, Stack nativo y navegación condicional por sesión) |
| Datos del servidor | Axios y TanStack Query |
| Estado de la app | Zustand (con `persist` y `partialize`) |
| Formularios | React Hook Form y Zod |
| Preferencias | MMKV |
| Copia sin internet | AsyncStorage |
| Datos sensibles (tokens y código) | Expo SecureStore |

## Estructura

```
src/
  components/   tarjeta de camión, campos de formulario
  data/         textos e imágenes de materiales y estados
  hooks/        useRecepciones, useCrearRecepcion, usePreferences, useCodigoAcceso...
  navigation/   RootNavigator (decide Login o app), AuthNavigator, AppNavigator
  schemas/      reglas de Zod (camión y login)
  screens/      Home, Detalle, Crear, Editar, Prioritarios, Ajustes, Perfil, Login
  services/     Axios, tokens, autenticación e interceptores
  storage/      instancia de MMKV
  stores/       sesión y prioritarios (Zustand)
  theme/        colores, tamaños y espacios
  types/        tipos de TypeScript
```

## Autenticación

- El login usa un servidor de pruebas (`dummyjson.com`), con tokens JWT: un **access token** y un **refresh token**.
- Los **tokens se guardan solo en SecureStore** (cifrados). Nunca en AsyncStorage ni en MMKV, y nunca se muestran en pantalla.
- El store de sesión guarda únicamente los datos del usuario y si hay sesión (`partialize`).
- Un **interceptor** agrega el token a cada petición protegida. Si el servidor responde que venció (401), renueva los tokens una sola vez y repite la petición, sin que el usuario lo note. Si no se puede renovar, cierra la sesión.
- El token de sesión solo se envía al servidor de autenticación, nunca a la API de los camiones.

Usuario de prueba: `emilys` / `emilyspass`.

## Dónde se guarda cada dato

| Dato | Dónde |
| --- | --- |
| Preferencias de la lista | MMKV |
| Copia de los camiones (sin internet) | AsyncStorage |
| Usuario y si hay sesión | AsyncStorage (Zustand `persist`) |
| Tokens y código de acceso | SecureStore |

## Cómo ejecutarla

MMKV necesita código nativo, así que **no funciona en Expo Go**. Se usa una app propia compilada (*development build*).

```bash
pnpm install
pnpm start          # abrir con la app compilada, no con Expo Go
pnpm typecheck
```

Para compilar la app (una sola vez) con EAS Build:

```bash
npx eas-cli build --profile development --platform android
```

## Ramas

Una rama por semana. Cada rama sale de la anterior, y `main` queda vacía.

`week-01` Componentes y Flexbox · `week-02` Listas e inputs · `week-03` Navegación · `week-04` Estado global (Zustand) · `week-05` API con Axios y TanStack Query · `week-06` Formularios (React Hook Form y Zod) · `week-07` Persistencia (MMKV, AsyncStorage, SecureStore) · `week-08` Autenticación

La explicación de cada semana está en la carpeta `docs/`.