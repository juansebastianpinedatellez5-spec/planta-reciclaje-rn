# Semana 08 — Explicacion paso a paso (para sustentar)

Tema: Autenticacion completa con JWT. Dominio: planta de reciclaje.
Cada paso = un commit. Ver con `git log --oneline`.

## Que se hizo
La app ahora pide iniciar sesion. Sin sesion se ve el Login; con sesion se ve la app.

```
RootNavigator
  isAuthenticated = false -> AuthNavigator (Login)
  isAuthenticated = true  -> AppNavigator (Recepciones, Prioritarias, Ajustes, Perfil)
```

```
LoginScreen -> authStore.login -> authService.login (POST /auth/login)
                     |-> tokenService.saveTokens  -> SecureStore (tokens cifrados)
                     |-> set({ user, isAuthenticated })  -> Zustand + persist (AsyncStorage)
```

## Donde se guarda cada cosa
| Dato | Donde | Por que |
| --- | --- | --- |
| access token y refresh token | **SecureStore** | Son secretos. SecureStore los guarda cifrados. |
| usuario y si hay sesion (`user`, `isAuthenticated`) | AsyncStorage, con Zustand `persist` | No son secretos. Asi la sesion sigue al reiniciar. |
| camiones, preferencias | los de la semana 5 y 7 | No cambian |

Los tokens NUNCA van en AsyncStorage ni en MMKV (no estan cifrados) ni se muestran en pantalla.

## Servidores que usa la app
- **dummyjson.com**: solo para autenticacion (`/auth/login`, `/auth/refresh`, `/auth/me`).
- **mockapi.io**: los camiones.
- El token de sesion se manda SOLO a dummyjson, que es quien lo creo. Mandarlo a mockapi seria regalarselo a otro servidor. Por eso hay dos instancias de Axios: `apiClient` (camiones) y `authApi` (autenticacion).

## Paso 1 — feat(types)
- `AuthTokens`, `AuthUser`, `LoginCredentials`, `AuthResponse`, `AuthProfile`.

## Paso 2 — feat(schemas)
- `loginSchema` (Zod): usuario de 2 a 50 caracteres y contrasena de 6 a 100.
- `LoginFormValues = z.infer<typeof loginSchema>`.

## Paso 3 — feat(services): tokenService
- `saveTokens`, `getAccessToken`, `getRefreshToken`, `clearTokens` con `expo-secure-store`.
- Toda la logica de tokens esta en este archivo. Las pantallas nunca la tocan.

## Paso 4 — feat(services): authApi y authService
- `authApi`: instancia de Axios con la URL de dummyjson.
- `login`: `POST /auth/login` con usuario, contrasena y `expiresInMins: 30`. Devuelve el usuario y los dos tokens.
- `refreshTokens`: `POST /auth/refresh` con el refresh token.
- `refreshSession`: lee el refresh token guardado, pide tokens nuevos y los guarda.
- `getProfile`: `GET /auth/me`, llamada protegida.
- `login` y `refresh` usan `axios` directo (sin interceptores): en login todavia no hay token, y si el refresh usara `authApi` y fallara con 401, se llamaria a si mismo sin parar.

## Paso 5 — feat(services): interceptores
- Interceptor de PETICION: agrega `Authorization: Bearer <token>` a cada llamada de `authApi`.
- Interceptor de RESPUESTA: si el servidor responde 401 (token vencido), llama a `refreshSession`, guarda los tokens nuevos y repite la peticion original con el token nuevo. El usuario no se da cuenta.
- `_retry`: marca que evita reintentar mas de una vez.
- Si llegan varias peticiones con 401 al mismo tiempo, se renueva UNA sola vez (`renovacionEnCurso`) y todas esperan ese resultado.
- Si el refresh falla (token de refresco tambien vencido), se cierra la sesion. Si falla por falta de internet, NO se cierra: el problema es la red, no el token.

## Paso 6 — feat(stores): authStore
- Estado: `user`, `isAuthenticated`, `isLoading`, `error`.
- Acciones: `login`, `logout`, `refreshTokens`, `clearError`.
- `login`: llama al servidor, guarda los tokens en SecureStore y guarda solo los datos del usuario en el store. Si falla, guarda un mensaje (`Usuario o contrasena incorrectos.`, `Sin conexion...`).
- `logout`: borra los tokens de SecureStore y limpia el estado.
- `persist` guarda el estado para que la sesion siga al reiniciar la app. `partialize` elige que se guarda: solo `user` e `isAuthenticated`. Sin `partialize` se guardaria todo, incluidas las funciones y `isLoading`.

## Paso 7 — feat(screens): LoginScreen
- React Hook Form + `zodResolver(loginSchema)` + el mismo `FormField` de la semana 6.
- Errores de Zod bajo cada campo. Error del servidor bajo el formulario.
- El boton se apaga y muestra un spinner mientras `isLoading` es true.
- Si el login sale bien no navega: el store marca `isAuthenticated` y `RootNavigator` cambia solo.
- La contrasena usa `secureTextEntry`.

## Paso 8 — feat(navigation)
- `AuthStackParamList` y `AuthNavigator` (solo Login, sin header).
- `RootNavigator` (antes era el navegador de pestanas) pasa a llamarse `AppNavigator`.
- Nuevo `RootNavigator`: `isAuthenticated ? <AppNavigator /> : <AuthNavigator />`.
- `persist.hasHydrated()` y `onFinishHydration`: el store lee la sesion guardada de forma asincrona. Mientras no termine, `isAuthenticated` es `false` y se veria el Login por un instante. Por eso se muestra un spinner hasta que termine.

## Paso 9 — feat(screens): ProfileScreen
- Datos del usuario (nombre, correo, foto, usuario) desde el store.
- Pide `/auth/me` con `useQuery`: es una llamada protegida con el token. Si funciona, muestra "Sesion verificada con el servidor". Si falla (sin internet), usa los datos del store.
- Resumen de la planta: camiones registrados, en proceso, finalizados y prioritarios.
- Boton "Cerrar sesion" con confirmacion. `logout()` borra los tokens y vuelve al Login.
- El access token nunca se muestra.

## Paso 10 — Pestana Perfil
- `Profile: undefined` en `RootTabParamList` y pestana con icono `person`.

## Preguntas que pueden hacer (de la rubrica)

**1. Estructura de un JWT**
- Un JWT (JSON Web Token) tiene 3 partes separadas por puntos: `header.payload.signature`.
  - **Header:** el algoritmo de firma (por ejemplo HS256) y el tipo (`JWT`).
  - **Payload:** los datos (claims). Claims estandar: `sub` (a quien pertenece el token, el id del usuario), `iat` (cuando se emitio) y `exp` (cuando vence, en segundos desde 1970).
  - **Signature:** la firma. Se calcula con el header, el payload y una clave secreta que solo tiene el servidor. Sirve para saber si alguien modifico el token.
- Header y payload estan en **base64url**, que es una codificacion, no un cifrado. Cualquiera puede decodificarlos: `JSON.parse(atob(payload))`.
- Entonces un JWT esta **firmado, no cifrado**. La firma garantiza que no fue modificado, pero NO oculta el contenido. Por eso nunca se pone una contrasena ni datos secretos en el payload.

**2. Access token vs refresh token**
- **Access token:** se manda en cada peticion para demostrar quien eres. Dura poco (aqui 30 minutos). Si alguien lo roba, solo le sirve ese rato.
- **Refresh token:** sirve unicamente para pedir un access token nuevo. Dura mucho mas. Se usa poco (solo al renovar) y asi el usuario no tiene que volver a escribir su contrasena.
- Los dos se guardan en **SecureStore**: cifrado con Keystore en Android y Keychain en iPhone.
- Flujo de renovacion: una peticion devuelve **401** -> el interceptor llama a `/auth/refresh` con el refresh token -> el servidor responde con tokens nuevos -> se guardan en SecureStore -> se repite la peticion original con el access token nuevo. Si el refresh tambien falla, se cierra la sesion.

**3. Que es PKCE y por que lo necesitan las apps moviles**
- PKCE (Proof Key for Code Exchange, se pronuncia "pixy") es una proteccion para el flujo OAuth con codigo de autorizacion.
- Una app movil no puede guardar un `client_secret`: cualquiera puede descompilar la app y leerlo. Sin secreto, alguien que intercepte el `authorization code` podria cambiarlo por un token. PKCE resuelve eso.
- Como funciona:
  1. La app genera un `code_verifier`: un texto aleatorio largo (de 43 a 128 caracteres).
  2. Calcula el `code_challenge`: el hash SHA-256 del verifier, en base64url (metodo `S256`).
  3. Manda el `code_challenge` al servidor al pedir el login. El `code_verifier` se queda guardado en la app y NO se manda todavia.
  4. El usuario inicia sesion y el servidor devuelve un `authorization code`.
  5. La app cambia el codigo por un token y manda el `code_verifier`.
  6. El servidor calcula el hash del verifier y lo compara con el `code_challenge` del paso 3. Si coinciden, entrega el token.
- Quien intercepte el codigo no tiene el `code_verifier`, asi que no puede canjearlo.
- `expo-crypto` genera los bytes aleatorios del verifier (`getRandomBytesAsync`) y calcula el hash SHA-256 (`digestStringAsync`).

## Otras preguntas posibles
- **Por que `partialize`?** Para guardar solo lo necesario (`user` e `isAuthenticated`). Los tokens no se guardan en el store.
- **Por que hay que esperar la hidratacion?** El store lee la sesion de AsyncStorage de forma asincrona. Antes de que termine, `isAuthenticated` es `false` y se veria el Login un instante.
- **Que pasa al reiniciar la app con sesion iniciada?** El store recupera `user` e `isAuthenticated`. Los tokens siguen en SecureStore. La app entra directo, sin pedir login.
- **Por que dos instancias de Axios?** El token de sesion solo se manda a quien lo creo. La API de los camiones (mockapi.io) es otro servidor.
- **Por que `login` y `refresh` no usan `authApi`?** En `login` todavia no hay token. En `refresh`, si fallara con 401 el interceptor se llamaria a si mismo en un ciclo infinito.
- **Por que no se cierra la sesion si falla por falta de internet?** Porque el token puede seguir siendo valido. Solo se cierra si el servidor responde que no se puede renovar.
- **Se puede leer un JWT en el celular?** Si, es base64url. Por eso no lleva secretos y por eso se guarda en SecureStore: protege el token, no su contenido.

## Como correr
```bash
pnpm install
pnpm start      # abrir con la app compilada (dev build), no con Expo Go
pnpm typecheck
```
Usuario de prueba: `emilys` / `emilyspass`.