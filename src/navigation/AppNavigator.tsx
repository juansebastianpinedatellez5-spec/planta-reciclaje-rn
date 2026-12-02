// NAVEGACION: aqui armo toda la estructura de pantallas.
//
//   Tab (pestanas de abajo)
//     Home      -> Stack: HomeList (lista) -> HomeDetail (detalle)
//                                          -> HomeCreate (formulario)
//     Favorites -> FavoritesScreen (prioritarios, con badge del store)

import React from 'react';
import { Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/HomeScreen';
import { DetailScreen } from '../screens/DetailScreen';
import { CreateScreen } from '../screens/CreateScreen';
import { EditScreen } from '../screens/EditScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { usePrioritariasStore } from '../stores/prioritariasStore';
import { COLORS, TYPOGRAPHY } from '../theme';
import type { HomeStackParamList, RootTabParamList } from './types';

// Colores del header (la barra de arriba). Se usa en las dos pestanas.
const HEADER_OPTIONS = {
  headerStyle: { backgroundColor: COLORS.surface },
  headerTintColor: COLORS.textPrimary,
  headerTitleStyle: { fontWeight: TYPOGRAPHY.weight.bold },
};

// ---------- STACK de la pestana Home ----------

const HomeStack = createNativeStackNavigator<HomeStackParamList>();

function HomeStackNavigator(): React.JSX.Element {
  return (
    <HomeStack.Navigator screenOptions={HEADER_OPTIONS}>
      {/* Primera pantalla del stack: la lista */}
      <HomeStack.Screen
        name="HomeList"
        component={HomeScreen}
        options={({ navigation }) => ({
          title: 'Recepciones de la planta',
          // Boton "+" arriba a la derecha: abre el formulario para crear.
          headerRight: () => (
            <Pressable onPress={() => navigation.navigate('HomeCreate')}>
              <Ionicons name="add-circle-outline" size={28} color={COLORS.accent} />
            </Pressable>
          ),
        })}
      />
      {/* Segunda pantalla: el detalle. El titulo sale de los params. */}
      <HomeStack.Screen
        name="HomeDetail"
        component={DetailScreen}
        options={({ route }) => ({ title: `Recepcion ${route.params.name}` })}
      />
      {/* Tercera pantalla: el formulario para crear un camion. */}
      <HomeStack.Screen
        name="HomeCreate"
        component={CreateScreen}
        options={{ title: 'Nueva recepcion' }}
      />
            {/* Cuarta pantalla: el formulario para editar. El titulo sale de los params. */}
      <HomeStack.Screen
        name="HomeEdit"
        component={EditScreen}
        options={({ route }) => ({ title: `Editar ${route.params.name}` })}
      />
    </HomeStack.Navigator>
  );
}

// ---------- TABS (raiz) ----------

const Tab = createBottomTabNavigator<RootTabParamList>();

export function AppNavigator(): React.JSX.Element {
  // Cuantos camiones prioritarios hay. Se actualiza solo cuando cambia el store.
  const cantidadPrioritarias = usePrioritariasStore(
    (state) => state.ids.length,
  );

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // Home ya tiene el header del Stack. Se apaga el del Tab para no tener dos.
        headerShown: false,
        // Icono de cada pestana. "focused" = esta pestana esta activa.
        tabBarIcon: ({ focused, color, size }) => {
          let nombreIcono: keyof typeof Ionicons.glyphMap;
          if (route.name === 'Home') {
            nombreIcono = focused ? 'car' : 'car-outline';
          } else if (route.name === 'Favorites') {
            nombreIcono = focused ? 'star' : 'star-outline';
            } else if (route.name === 'Settings') {
            nombreIcono = focused ? 'settings' : 'settings-outline';
          } else {
            nombreIcono = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={nombreIcono} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.tabActive,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{ tabBarLabel: 'Recepciones' }}
      />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          tabBarLabel: 'Prioritarias',
          // Badge: el numerito sobre el icono. undefined = no se muestra.
          tabBarBadge: cantidadPrioritarias > 0 ? cantidadPrioritarias : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.accent,
            color: COLORS.background,
          },
          // Esta pestana no tiene Stack, asi que aqui si se enciende el header.
          headerShown: true,
          title: 'Camiones prioritarios',
          ...HEADER_OPTIONS,
        }}
      />
        <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Ajustes',
          // Como Prioritarias, esta pestana no tiene Stack: enciende su header.
          headerShown: true,
          title: 'Ajustes',
          ...HEADER_OPTIONS,
        }}
      />
          <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Perfil',
          // Como Prioritarias y Ajustes, esta pestana no tiene Stack: enciende su header.
          headerShown: true,
          title: 'Mi perfil',
          ...HEADER_OPTIONS,
        }}
      />
    </Tab.Navigator>
  );
}