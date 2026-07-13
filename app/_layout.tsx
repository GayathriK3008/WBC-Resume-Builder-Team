// import './global.css';
import React, { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Provider as PaperProvider } from 'react-native-paper';
import { useAuthStore } from '../src/store/useAuthStore';
import { AlertProvider } from '../src/hooks/useAlert';
import ProtectedRoute from '../components/ProtectedRoute';

export { ErrorBoundary } from 'expo-router';

// Prevent splash screen from auto-hiding before fonts are loaded
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  // Initialize auth from AsyncStorage on app startup
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <PaperProvider>
      <AlertProvider>
        <ProtectedRoute>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: '#1e293b' },
              headerTintColor: '#f8fafc',
              headerTitleStyle: { fontWeight: 'bold', color: '#f8fafc' },
              contentStyle: { backgroundColor: '#0f172a' },
              keyboardHandlingEnabled: false,
            }}
          >
            {/* Landing Page */}
            <Stack.Screen name="index" options={{ headerShown: false }} />

            {/* Auth Group */}
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />

            {/* Main Tabs */}
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

            {/* Resume Flow Screens */}
            <Stack.Screen
              name="resume/select-template"
               options={{ headerShown: false }}
            />
            <Stack.Screen
              name="resume/editor"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="resume/preview"
              options={{ 
                headerShown: false,
                // title: 'Live Preview' 
              }}
            />
            <Stack.Screen
              name="resume/versions"
              options={{ title: 'Version History' }}
            />
            <Stack.Screen
              name="resume/export"
              options={{ title: 'Export & Share' }}
            />

            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          </Stack>
        </ProtectedRoute>
      </AlertProvider>
    </PaperProvider>
  );
}
