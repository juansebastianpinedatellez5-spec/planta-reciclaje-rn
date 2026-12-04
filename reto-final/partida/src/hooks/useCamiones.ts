import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import type { NuevoCamion, Camion } from '../types';

export const claves = {
  todos: ['camiones'] as const,
  detalle: (id: number) => ['camiones', id] as const,
};

export function useLista() {
  return useQuery({
    queryKey: claves.todos,
    queryFn: async () => (await api.get<Camion[]>('/camiones')).data,
  });
}

export function useDetalle(id: number) {
  return useQuery({
//@@m5:v0
    queryKey: ['camiones', 'detalle'],
//@@m5:otras
    queryKey: claves.detalle(id),
//@@m5:fin
    queryFn: async () => (await api.get<Camion>(`/camiones/${id}`)).data,
  });
}

export function useCrear() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (nuevo: NuevoCamion) => (await api.post<Camion>('/camiones', nuevo)).data,
//@@m5:v1
    onSuccess: () => {},
//@@m5:otras
    onSuccess: () => queryClient.invalidateQueries({ queryKey: claves.todos }),
//@@m5:fin
  });
}
