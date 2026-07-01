import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../src/store/useAuthStore';

// Routes that are publicly accessible without authentication
const PUBLIC_ROUTES = ['index', '(auth)'];

/**
 * Checks if a given segment matches a public route.
 * Public routes: index (landing/intro page), (auth)/login, (auth)/register
 */
function isPublicRoute(segments: string[]): boolean {
  if (segments.length === 0) return true; // root index is public
  const firstSegment = segments[0];

  // The landing page (index) is public
  if (firstSegment === 'index' || firstSegment === '+not-found') return true;

  // Auth group (login, register) is public
  if (firstSegment === '(auth)') return true;

  return false;
}

/**
 * ProtectedRoute wraps the main navigation and enforces auth guards:
 * - Unauthenticated users are redirected to login for protected routes
 * - Authenticated users are redirected away from auth screens to (tabs)
 * - Shows a loading indicator while auth state initializes
 */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const token = useAuthStore((state) => state.token);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    if (!isInitialized) return;

    const inPublicRoute = isPublicRoute(segments);

    // If user is NOT logged in and trying to access a protected route → redirect to login
    if (!token && !inPublicRoute) {
      console.warn('[AUTH GUARD] Unauthenticated user on protected route, redirecting to login');
      router.replace('/(auth)/login');
    }

    // If user IS logged in and on an auth screen → redirect to tabs
    if (token && segments[0] === '(auth)') {
      console.warn('[AUTH GUARD] Authenticated user on auth screen, redirecting to tabs');
      router.replace('/(tabs)');
    }
  }, [token, segments, isInitialized]);

  // Show loading indicator while auth state is being restored from storage
  if (!isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff4da6" />
      </View>
    );
  }

  // If user is not authenticated and on a protected route, show loading while redirect happens
  if (!token && !isPublicRoute(segments)) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff4da6" />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
});