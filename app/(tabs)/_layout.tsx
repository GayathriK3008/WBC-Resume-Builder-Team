import React from 'react';
import { Link, Tabs, Redirect } from 'expo-router';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import {
  BarChart3,
  FileText,
  User,
  Briefcase,
  CheckSquare,
  Search,
  Users,
  LayoutDashboard,
  Plus,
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
        tabBarPosition: isRecruiter && Platform.OS === 'web' ? 'top' : 'bottom',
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
        tabBarHideOnKeyboard: true,
        headerShown: false,
      }}
      tabBar={isRecruiter && Platform.OS === 'web' ? ({ state, descriptors, navigation }) => (
        <View
          style={{
            backgroundColor: theme.tabBarBg,
            borderBottomColor: theme.tabBarBorder,
            borderBottomWidth: 1,
            paddingHorizontal: 28,
            paddingVertical: 12,
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: 20,
            rowGap: 12,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 178 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 13,
                backgroundColor: `${theme.tabActive}18`,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Briefcase size={21} color={theme.tabActive} />
            </View>
            <View>
              <Text style={{ color: theme.textPrimary, fontSize: 15, fontWeight: '800' }}>
                Hiring workspace
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 1 }}>
                RECRUITER PORTAL
              </Text>
            </View>
          </View>

          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              minWidth: 280,
            }}
          >
            {state.routes.map((route, index) => {
              const tab = tabs.find((item) => item.name === route.name);
              if (!tab?.show) return null;

              const focused = state.index === index;
              const Icon = tab.icon;
              return (
                <TouchableOpacity
                  key={route.key}
                  accessibilityRole="tab"
                  accessibilityLabel={descriptors[route.key].options.tabBarAccessibilityLabel || tab.title}
                  accessibilityState={{ selected: focused }}
                  onPress={() => navigation.navigate(route.name)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    paddingHorizontal: 13,
                    paddingVertical: 10,
                    borderRadius: 12,
                    backgroundColor: focused ? `${theme.tabActive}14` : 'transparent',
                  }}
                >
                  <Icon size={17} color={focused ? theme.tabActive : theme.textMuted} />
                  <Text
                    style={{
                      color: focused ? theme.tabActive : theme.textSecondary,
                      fontSize: 13,
                      fontWeight: focused ? '700' : '600',
                    }}
                  >
                    {tab.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Link href="/recruiter-insights" asChild>
              <TouchableOpacity
                accessibilityRole="button"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 7,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: theme.cardBorder,
                }}
              >
                <BarChart3 size={16} color={theme.textSecondary} />
                <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '700' }}>
                  Insights
                </Text>
              </TouchableOpacity>
            </Link>
            <Link href="/jobs/create" asChild>
              <TouchableOpacity
                accessibilityRole="button"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 7,
                  paddingHorizontal: 14,
                  paddingVertical: 11,
                  borderRadius: 12,
                  backgroundColor: theme.secondary,
                }}
              >
                <Plus size={16} color="#fff" />
                <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>
                  Post a job
                </Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      ) : undefined}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ color, size, focused }) => (
              <View
                style={{
                  width: 38,
                  height: 28,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 10,
                  backgroundColor: focused ? `${theme.tabActive}18` : 'transparent',
                }}
              >
                <tab.icon size={Math.min(size, 21)} color={color} />
              </View>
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
