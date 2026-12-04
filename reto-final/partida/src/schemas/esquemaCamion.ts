import { z } from 'zod';
import { CATEGORIAS } from '../config';

export const esquemaCamion = z.object({
  nombre: z.string().trim().min(3, 'Mínimo 3 caracteres'),
  placa: z.string().trim().min(2, 'Obligatorio'),
//@@m6:v1
  peso: z.number({ error: 'Debe ser un número' }).min(0, 'No puede ser negativo'),
//@@m6:otras
  peso: z.coerce.number({ error: 'Debe ser un número' }).min(0, 'No puede ser negativo'),
//@@m6:fin
  material: z.enum(CATEGORIAS, { error: 'Elige una opción' }),
});

/** Lo que escribe el formulario */
export type EntradaCamion = z.input<typeof esquemaCamion>;
/** Lo que sale validado */
export type SalidaCamion = z.output<typeof esquemaCamion>;
