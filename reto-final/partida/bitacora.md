# Bitácora de rescate — Planta de reciclaje

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `camiones`,
> `placa`, `peso` o `material`. Las líneas que empiezan con ">" no cuentan.

## Misión 1

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?

En la tarjeta de los camiones el estilo fila tenía flexDirection en column, entonces el avatar, la placa y el peso y la estrella salían uno debajo del otro. Lo cambié a row y ahora todo queda en una sola fila horizontal.

## Misión 2

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?

El buscador de camiones tenía value={busqueda} pero no tenía onChangeText, entonces el estado nunca cambiaba y no se podía escribir. Agregué onChangeText={setBusqueda} y ahora filtra los camiones por nombre. La key usa el id porque hay dos camiones con el mismo nombre.

## Misión 3

> ¿Qué error de navegación encontraste y cómo lo detectaste?

La pestaña Panel no salía aunque PanelScreen estaba importado en AppTabs, porque faltaba registrarla con Tab.Screen. La agregué después de Crear y ahora junto a Camiones, Favoritos y Nuevo aparece el Panel del jugador con mi XP. Lo comprobé con pnpm type-check sin errores.

## Misión 4

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?

La estrella de la tarjeta del camión usaba useFavoritos.getState(), que lee el estado una vez y no se suscribe, por eso no cambiaba al tocarla aunque Favoritos sí. Lo cambié por el hook con selector useFavoritos((s) => s.ids) y ahora la estrella se actualiza al instante.

## Misión 5

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?

useDetalle usaba la misma queryKey para todos los camiones, entonces TanStack Query devolvía de la caché el primero que abrí. La cambié a claves.detalle(id) y ahora cada camión muestra su placa y su peso. Lo comprobé abriendo dos camiones y viendo en la API GET /camiones/3 y /camiones/7.

## Misión 6

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.

El campo peso siempre fallaba porque el TextInput entrega texto y z.number() rechazaba "12". Lo cambié a z.coerce.number() para convertirlo a número antes de validar. Creé el camión Camion Reciclador con placa ABC123, peso 12 y material vidrio, y la API respondió 201.

## Misión 7

> ¿Por qué se perdían los favoritos al recargar?

Los camiones favoritos se perdían al recargar porque App.tsx tenía un useEffect que llamaba a limpiar() al arrancar y borraba los ids que persist acababa de rehidratar desde AsyncStorage. Quité ese useEffect y ahora los favoritos se mantienen después de F5.

## Misión 8

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.

Primero el interceptor mandaba el token sin Bearer y todas las peticiones de camiones daban 401. Lo corregí a Bearer. Después de node reto.mjs expirar vi en la API: GET /camiones/4 dio 401, luego POST /auth/refresh dio 200 y el reintento de GET /camiones/4 dio 200 con el token nuevo, sin volver al login.

## Misión 9

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?

El QueryClient de App.tsx tenía retry: false y con los errores 500 del jefe la lista de camiones se quedaba en error. Lo cambié a retry: 3 y TanStack Query reintentó solo. Los tokens de 15 segundos se renovaron con el refresh de la misión 8 mientras abría camiones y creaba uno nuevo.
