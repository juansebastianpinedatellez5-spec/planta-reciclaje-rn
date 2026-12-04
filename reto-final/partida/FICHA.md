# 🚑 Ficha de rescate — Planta de reciclaje

> La startup de **Planta de reciclaje** presenta su app a inversionistas en 3.5 horas. El dev
> anterior renunció y dejó trampas por todo el código. QA ya reportó los síntomas. A rescatarla.

| Dato | Valor |
|---|---|
| Dominio | Planta de reciclaje (planta-de-reciclaje) |
| Entidad | `Camion` · colección `/camiones` |
| Campos | `nombre`, `placa` (texto), `peso` (número), `material` (plastico / carton / vidrio) |
| API | http://localhost:4673 |
| Usuario / contraseña | `capitan` / `rescate-209a` |

## 🐞 Reporte de QA

| # | Misión | Síntoma |
|:---:|---|---|
| 1 | [Tarjeta en forma](../misiones/01-tarjeta-en-forma.md) | Las tarjetas se ven apiladas: avatar arriba, datos en medio y estrella abajo. Deberían ir en una sola fila. |
| 2 | [Lista y buscador](../misiones/02-lista-y-buscador.md) | El buscador no deja escribir: tecleas y el texto no aparece. |
| 3 | [Rutas perdidas](../misiones/03-rutas-perdidas.md) | No aparece la pestaña 🎮 Panel del jugador: ¡tu marcador está escondido! |
| 4 | [Estrella rebelde](../misiones/04-estrella-rebelde.md) | La estrella de la tarjeta no cambia al tocarla, aunque la pestaña Favoritos sí se actualiza. |
| 5 | [Datos frescos](../misiones/05-datos-frescos.md) | Abres un registro, vuelves y abres otro: el detalle sigue mostrando el primero. |
| 6 | [Formulario blindado](../misiones/06-formulario-blindado.md) | El campo peso siempre dice `Debe ser un número`, aunque escribas 7. |
| 7 | [Memoria de favoritos](../misiones/07-memoria-de-favoritos.md) | Marcas favoritos, recargas la página (F5) y desaparecen todos. |
| 8 | [Sesión inmortal](../misiones/08-sesion-inmortal.md) | La API recibe `Authorization` sin `Bearer`: todo da 401 y la app tiene que refrescar el token en cada petición. |
| 👾 | [Jefe final](../misiones/09-jefe-final.md) | Aún dormido. Se despierta con `node reto.mjs jefe`. |

## 🎮 Comandos (desde bootcamp/reto-final/)

```bash
node reto.mjs api          # API de tu dominio: déjala corriendo en su terminal
node reto.mjs verificar    # XP, insignias y qué falta
node reto.mjs pista 3      # siguiente pista de la misión 3 (-10, -20, -40 XP)
node reto.mjs expirar      # caduca tus tokens (misión 8)
node reto.mjs jefe         # despierta al jefe final
node reto.mjs informe      # entrega
```

La app corre con `pnpm web` dentro de `partida/`. Revisa tipos con `pnpm type-check`.
