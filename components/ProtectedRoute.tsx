import React, { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../src/store/useAuthStore';
import { ActivityIndicator, View, Text } from 'react-native';
import { useColorScheme } from './useColorScheme';
import Colors from '../constants/Colors';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requireAuth?: boolean;
  requireVerified?: boolean;
  requireRecruiterApproved?: boolean;
  fallbackRoute?: string;
}

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export function ProtectedRoute({
  children,
  allowedRoles = [],
  requireAuth = true,
  requireVerified = false,
  requireRecruiterApproved = false,
  fallbackRoute = '/(auth)/login',
}: ProtectedRouteProps) {
  const { user, isInitialized, loading } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();
  const theme = useTheme();

  useEffect(() => {
    if (!isInitialized || loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    // Check if authentication is required
    if (requireAuth && !user) {
      router.replace(fallbackRoute);
      return;
    }

    // Check if user is verified (if required)
    if (requireVerified && user && !user.isVerified) {
      router.replace('/(auth)/verify-email');
      return;
    }

    // Check if recruiter approval is required
    if (requireRecruiterApproved && user?.role === 'recruiter' && !user.isRecruiterApproved) {
      router.replace('/recruiter-pending');
      return;
    }

    // Check role-based access
    if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
      // Redirect to appropriate dashboard based on role
      switch (user.role) {
        case 'admin':
          router.replace('/(tabs)/admin-dashboard');
          break;
        case 'recruiter':
          router.replace('/(tabs)/recruiter-jobs');
          break;
        case 'job_seeker':
          router.replace('/(tabs)/jobs');
          break;
        default:
          router.replace('/(tabs)/index');
      }
      return;
    }

    // If user is authenticated and trying to access auth routes, redirect to appropriate dashboard
    if (user && inAuthGroup) {
      switch (user.role) {
        case 'admin':
          router.replace('/(tabs)/admin-dashboard');
          break;
        case 'recruiter':
          router.replace('/(tabs)/recruiter-jobs');
          break;
        case 'job_seeker':
          router.replace('/(tabs)/jobs');
          break;
        default:
          router.replace('/(tabs)/index');
      }
    }
  }, [user, isInitialized, loading, segments, allowedRoles, requireAuth, requireVerified, requireRecruiterApproved, fallbackRoute, router]);

  if (!isInitialized || loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.secondary} />
        <Text style={{ marginTop: 16, color: theme.textSecondary }}>Loading...</Text>
      </View>
    );
  }

  if (requireAuth && !user) {
    return null; // Will redirect in useEffect
  }

  if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
}

// Role-specific protected components
export function AdminRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={['admin']} fallbackRoute="/(tabs)/index">
      {children}
    </ProtectedRoute>
  );
}

export function RecruiterRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute 
      allowedRoles={['recruiter', 'admin']} 
      requireRecruiterApproved={true}
      fallbackRoute="/recruiter-pending"
    >
      {children}
    </ProtectedRoute>
  );
}

export function JobSeekerRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={['job_seeker']} fallbackRoute="/(tabs)/index">
      {children}
    </ProtectedRoute>
  );
}

export function AuthenticatedRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requireAuth={true} fallbackRoute="/(auth)/login">
      {children}
    </ProtectedRoute>
  );
}