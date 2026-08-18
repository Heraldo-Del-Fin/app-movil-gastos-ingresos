import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import { getDatabase } from '../database/database';
import { ThemeProvider, useTheme } from '../context/ThemeContext';

// Mantener pantalla de splash mientras se inicializa la BD
SplashScreen.preventAutoHideAsync().catch(() => {});

function NavigationTree() {
  const { colors, isDark } = useTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: '600' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="movement/new"
          options={{ title: 'Nuevo movimiento', presentation: 'modal' }}
        />
        <Stack.Screen
          name="movement/[id]"
          options={{ title: 'Editar movimiento', presentation: 'modal' }}
        />
        <Stack.Screen
          name="accounts/[id]"
          options={{ title: 'Detalle de cuenta' }}
        />
        <Stack.Screen
          name="settings"
          options={{ title: 'Configuración' }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  useEffect(() => {
    getDatabase()
      .finally(() => {
        SplashScreen.hideAsync().catch(() => {});
      });
  }, []);

  return (
    <ThemeProvider>
      <NavigationTree />
    </ThemeProvider>
  );
}
