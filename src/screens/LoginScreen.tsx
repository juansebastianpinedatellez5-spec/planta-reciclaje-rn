// PANTALLA: LoginScreen
// Formulario de inicio de sesion.
// React Hook Form maneja el formulario. Zod valida. El store hace el login.
// Si el login sale bien, el store marca isAuthenticated y RootNavigator cambia solo a la app.

import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormValues } from '../schemas/authSchema';
import { FormField } from '../components/FormField';
import { useAuthStore } from '../stores/authStore';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../theme';

export function LoginScreen(): React.JSX.Element {
  // Del store: la accion login, si esta cargando y el error.
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  // Se ejecuta SOLO si Zod dice que todo esta bien.
  async function onSubmit(data: LoginFormValues): Promise<void> {
    await login(data);
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titulo}>Planta de Reciclaje</Text>
        <Text style={styles.subtitulo}>
          Inicia sesion para registrar y revisar los camiones.
        </Text>

        <View style={styles.form}>
          <FormField
            control={control}
            name="username"
            label="Usuario"
            placeholder="Tu usuario"
            autoCapitalize="none"
            autoCorrect={false}
            errorMessage={errors.username?.message}
          />

          <FormField
            control={control}
            name="password"
            label="Contrasena"
            placeholder="Tu contrasena"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            errorMessage={errors.password?.message}
          />

          {/* Error del servidor (por ejemplo, credenciales incorrectas) */}
          {error !== null && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={[styles.boton, isLoading && styles.botonApagado]}
            onPress={() => handleSubmit(onSubmit)()}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={COLORS.background} />
            ) : (
              <Text style={styles.botonTexto}>Iniciar sesion</Text>
            )}
          </Pressable>
        </View>

        {/* Usuario de prueba para la demostracion */}
        <View style={styles.ayuda}>
          <Text style={styles.ayudaTitulo}>Usuario de prueba</Text>
          <Text style={styles.ayudaTexto}>Usuario: emilys</Text>
          <Text style={styles.ayudaTexto}>Contrasena: emilyspass</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  titulo: {
    fontSize: TYPOGRAPHY.size.xxl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.accent,
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: TYPOGRAPHY.size.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  form: {
    gap: SPACING.sm,
  },
  error: {
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.warning,
    textAlign: 'center',
  },
  boton: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.base,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  botonApagado: {
    opacity: 0.4,
  },
  botonTexto: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.background,
  },
  ayuda: {
    marginTop: SPACING.xxl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    gap: SPACING.xs,
  },
  ayudaTitulo: {
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textSecondary,
  },
  ayudaTexto: {
    fontSize: TYPOGRAPHY.size.sm,
    color: COLORS.textPrimary,
  },
});