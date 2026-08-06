import React from 'react';
import { Tabs, Redirect } from 'expo-router';
import {
  FileText,
  User,
  Briefcase,
  CheckSquare,
  Search,
  Users,
  LayoutDashboard
} from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuthStore } from '../../src/store/useAuthStore';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function TabLayout() {
  const theme = useTheme();
  const { user, isInitialized } = useAuthStore();

  // Redirect to login if initialized but no user found
  if (isInitialized && !user) {
    return <Redirect href="/(auth)/login" />;
  }

  // Don't render tabs until user is loaded
  if (!isInitialized || !user) {
    return null;
  }

  const isJobSeeker = user.role === 'job_seeker';
  const isRecruiter = user.role === 'recruiter';
  const isAdmin = user.role === 'admin';

  // Define all tabs with their configurations
  const tabs = [
    // Job Seeker tabs
    {
      name: 'index',
      title: isJobSeeker ? 'Jobs' : (isRecruiter ? 'Dashboard' : 'Users'),
      icon: isJobSeeker ? Briefcase : (isRecruiter ? LayoutDashboard : Users),
      show: isJobSeeker || isRecruiter || isAdmin,
    },
    {
      name: 'jobs',
      title: 'Search',
      icon: Search,
      show: isJobSeeker,
    },
    {
      name: 'applications',
      title: 'Applied',
      icon: CheckSquare,
      show: isJobSeeker,
    },
    {
      name: 'recruiter-jobs',
      title: 'My Jobs',
      icon: Briefcase,
      show: isRecruiter,
    },
    {
      name: 'recruiter-applications',
      title: 'Candidates',
      icon: Users,
      show: isRecruiter,
    },
    {
      name: 'admin-dashboard',
      title: 'Dashboard',
      icon: LayoutDashboard,
      show: isAdmin,
    },
    {
      name: 'resume',
      title: 'Resume',
      icon: FileText,
      show: isJobSeeker || isRecruiter || isAdmin,
    },
    {
      name: 'profile',
      title: 'Profile',
      icon: User,
      show: isJobSeeker || isRecruiter || isAdmin,
    },
  ];

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.tabActive,
        tabBarInactiveTintColor: theme.tabInactive,
        tabBarStyle: {
          backgroundColor: theme.tabBarBg,
          borderTopColor: theme.tabBarBorder,
          borderTopWidth: 1,
          paddingBottom: 10,
          paddingTop: 8,
          height: 70,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 2,
        },
        headerShown: false,
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <tab.icon size={size} color={color} />
            ),
            href: tab.show ? undefined : null,
          }}
        />
      ))}
      {/* Hide group directories from tab bar */}
      {/*  <Tabs.Screen name="(admin)" options={{ href: null }} />
     <Tabs.Screen name="(recruiter)" options={{ href: null }} />
      <Tabs.Screen name="(seeker)" options={{ href: null }} /> */}
    </Tabs>
  );
}
