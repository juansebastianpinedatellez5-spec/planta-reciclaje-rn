// SCHEMA: reglas de validacion del formulario de login (Zod).
// Zod revisa lo escrito ANTES de llamar al servidor.

import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, 'El usuario debe tener al menos 2 caracteres')
    .max(50, 'El usuario no puede superar 50 caracteres'),
  password: z
    .string()
    .min(6, 'La contrasena debe tener al menos 6 caracteres')
    .max(100, 'La contrasena es demasiado larga'),
});

// El tipo del formulario sale del schema. No se escribe a mano.
export type LoginFormValues = z.infer<typeof loginSchema>;