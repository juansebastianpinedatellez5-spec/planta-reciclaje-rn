// NAVEGACION RAIZ: decide que mostrar segun si hay sesion.
//   isAuthenticated = false -> AuthNavigator (Login)
//   isAuthenticated = true  -> AppNavigator (la app)
// Al cambiar isAuthenticated, React Navigation cambia de pantalla solo.

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuthStore } from '../stores/authStore';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';
import { COLORS } from '../theme';

export function RootNavigator(): React.JSX.Element {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // El store lee la sesion guardada del telefono (async). Mientras no termine,
  // isAuthenticated todavia es false y se veria el Login por un instante.
  // Por eso se espera a que termine ("hidratado") antes de mostrar algo.
  const [hidratado, setHidratado] = useState<boolean>(
    useAuthStore.persist.hasHydrated(),
  );

  useEffect(() => {
    // Avisa cuando termine de leer la sesion guardada.
    const cancelar = useAuthStore.persist.onFinishHydration(() => setHidratado(true));
    // Por si ya habia terminado antes de suscribirse.
    setHidratado(useAuthStore.persist.hasHydrated());
    return cancelar;
  }, []);

  if (!hidratado) {
    return (
      <View style={styles.cargando}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return isAuthenticated ? <AppNavigator /> : <AuthNavigator />;
}

const styles = StyleSheet.create({
  cargando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
});