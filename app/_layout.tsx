import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { Provider as PaperProvider } from 'react-native-paper';
import { useAuthStore } from '../src/store/useAuthStore';
import { AlertProvider } from '../src/hooks/useAlert';
import { ActivityIndicator, View } from 'react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function RootLayout() {
  const { isInitialized, initializeAuth } = useAuthStore();
  const theme = useTheme();

  useEffect(() => {
    initializeAuth();
  }, []);

  if (!isInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.secondary} />
      </View>
    );
  }

  return (
    <PaperProvider>
      <AlertProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="jobs/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="jobs/create" options={{ headerShown: false }} />
          <Stack.Screen name="admin/users" options={{ headerShown: false }} />
          <Stack.Screen name="admin/jobs" options={{ headerShown: false }} />
          <Stack.Screen name="admin/applications" options={{ headerShown: false }} />
          <Stack.Screen name="recruiter-pending" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
      </AlertProvider>
    </PaperProvider>
  );
}