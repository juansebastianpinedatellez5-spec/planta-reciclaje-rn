// PANTALLA: ProfileScreen
// Muestra los datos del usuario que inicio sesion y un resumen de la planta.
// Los datos del usuario vienen del store (se guardan al reiniciar la app).
// Ademas pide /auth/me al servidor: es una llamada protegida con el access token.
// Tiene el boton para cerrar sesion.
// El access token NUNCA se muestra en pantalla.

import React from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { usePrioritariasStore } from '../stores/prioritariasStore';
import { useRecepciones } from '../hooks/useRecepciones';
import { getProfile } from '../services/authService';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../theme';

// Una fila del resumen: nombre a la izquierda, numero a la derecha.
interface FilaProps {
  etiqueta: string;
  valor: number;
}

function Fila({ etiqueta, valor }: FilaProps): React.JSX.Element {
  return (
    <View style={styles.fila}>
      <Text style={styles.filaEtiqueta}>{etiqueta}</Text>
      <Text style={styles.filaValor}>{valor}</Text>
    </View>
  );
}

export function ProfileScreen(): React.JSX.Element {
  // Datos del usuario guardados en el store.
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  // Pide el perfil al servidor. Si falla (sin internet), se usan los datos del store.
  const { data: perfil } = useQuery({
    queryKey: ['perfil'],
    queryFn: getProfile,
  });
  const datos = perfil ?? user;

  // Resumen de la planta: sale de la lista de camiones y de los prioritarios.
  const { data: lista } = useRecepciones();
  const cantidadPrioritarios = usePrioritariasStore((state) => state.ids.length);
  const recepciones = lista?.recepciones ?? [];
  const enProceso = recepciones.filter((r) => r.estado !== 'finalizado').length;
  const finalizados = recepciones.filter((r) => r.estado === 'finalizado').length;

  // Pregunta antes de cerrar la sesion.
  function confirmarLogout(): void {
    Alert.alert('Cerrar sesion', 'Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: () => void logout() },
    ]);
  }

  if (datos === null) {
    return <View style={styles.container} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Datos del usuario */}
      <View style={styles.cabecera}>
        {datos.image ? (
          <Image source={{ uri: datos.image }} style={styles.avatar} />
        ) : null}
        <Text style={styles.nombre}>
          {datos.firstName} {datos.lastName}
        </Text>
        <Text style={styles.correo}>{datos.email}</Text>
        <View style={styles.insignia}>
          <Text style={styles.insigniaTexto}>@{datos.username}</Text>
        </View>
        {perfil !== undefined && (
          <Text style={styles.verificada}>✅ Sesion verificada con el servidor</Text>
        )}
      </View>

      {/* Resumen de la planta */}
      <Text style={styles.seccion}>Resumen de la planta</Text>
      <Fila etiqueta="Camiones registrados" valor={recepciones.length} />
      <Fila etiqueta="En proceso" valor={enProceso} />
      <Fila etiqueta="Finalizados" valor={finalizados} />
      <Fila etiqueta="Marcados como prioritarios" valor={cantidadPrioritarios} />

      <Pressable style={styles.botonSalir} onPress={confirmarLogout}>
        <Text style={styles.botonSalirTexto}>Cerrar sesion</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.base,
    gap: SPACING.sm,
  },
  cabecera: {
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.lg,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.sm,
  },
  nombre: {
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  correo: {
    fontSize: TYPOGRAPHY.size.base,
    color: COLORS.textSecondary,
  },
  insignia: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginTop: SPACING.xs,
  },
  insigniaTexto: {
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.accent,
  },
  verificada: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  seccion: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
  },
  filaEtiqueta: {
    fontSize: TYPOGRAPHY.size.base,
    color: COLORS.textPrimary,
  },
  filaValor: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
  },
  botonSalir: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.warning,
    paddingVertical: SPACING.base,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  botonSalirTexto: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.warning,
  },
});