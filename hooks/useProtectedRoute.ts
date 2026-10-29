import { useEffect, useRef } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../src/store/useAuthStore';

const PUBLIC_ROUTES = ['(auth)', 'index', '+not-found', 'modal'];

export function useProtectedRoute() {
  const router = useRouter();
  const segments = useSegments();
  const { token, user, isInitialized } = useAuthStore();
  const prevTokenRef = useRef(token);
  const navigationInitiated = useRef(false);

  useEffect(() => {
    if (!isInitialized) return;
    if (navigationInitiated.current) return;

    const currentRoute = segments[0] as string | undefined;
    const inAuthGroup = currentRoute === '(auth)';
    const inLanding = !currentRoute;
    const isPublic = PUBLIC_ROUTES.includes(currentRoute || '');

    if (!token && !inAuthGroup && !inLanding && !isPublic) {
      navigationInitiated.current = true;
      requestAnimationFrame(() => {
        router.replace('/(auth)/login');
      });
      return;
    }

    if (token && user && inAuthGroup) {
      navigationInitiated.current = true;
      requestAnimationFrame(() => {
        if (user.role === 'recruiter' && !user.isRecruiterApproved) {
          if (!user.recruiterProfile || !user.recruiterProfile.companyId) {
            router.replace('/company/setup');
          } else {
            router.replace('/recruiter-pending');
          }
          return;
        }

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
            router.replace('/(tabs)');
        }
      });
      return;
    }
  }, [token, user, isInitialized, segments, router]);

  useEffect(() => {
    if (!isInitialized) return;

    const prevToken = prevTokenRef.current;
    prevTokenRef.current = token;

    if (prevToken && !token) {
      navigationInitiated.current = false;
      requestAnimationFrame(() => {
        router.replace('/(auth)/login');
      });
    }
  }, [token, isInitialized, router]);
}
