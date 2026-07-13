import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useResumeStore } from '../../src/store/useResumeStore';
import { Plus, FileText, Award, TrendingUp, LogOut, User } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user, logout } = useAuthStore();
  const { resumes, fetchMyResumes, loading } = useResumeStore();

  useFocusEffect(
    React.useCallback(() => {
      fetchMyResumes();
    }, [])
  );

  const totalResumes = resumes?.length || 0;
  const completedResumes = resumes?.filter(r => {
    let score = 0;
    if (r.basicInfo?.name && r.basicInfo?.summary) score += 1;
    if (r.education?.length > 0) score += 1;
    if (r.experience?.length > 0) score += 1;
    if (r.skills?.length > 0) score += 1;
    if (r.projects?.length > 0) score += 1;
    if (r.certifications?.length > 0) score += 1;
    return score >= 4;
  }).length || 0;

  const stats = [
    { icon: FileText, label: 'Total Resumes', value: totalResumes, color: theme.primary },
    { icon: Award, label: 'Completed', value: completedResumes, color: theme.secondary },
    { icon: TrendingUp, label: 'In Progress', value: totalResumes - completedResumes, color: theme.accent },
  ];

  const s = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    header: {
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 24,
      backgroundColor: theme.background,
    },
    greetingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    greetingText: {
      fontSize: 14,
      color: theme.textMuted,
      fontWeight: '500',
    },
    nameText: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.textPrimary,
      marginTop: 2,
    },
    logoutBtn: {
      padding: 10,
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    statsRow: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      gap: 12,
      marginBottom: 28,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
    },
    statIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    statValue: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    statLabel: {
      fontSize: 11,
      color: theme.textMuted,
      fontWeight: '600',
      marginTop: 2,
      textAlign: 'center',
    },
    quickActions: {
      paddingHorizontal: 24,
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 14,
    },
    actionCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    actionIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 16,
    },
    actionInfo: {
      flex: 1,
    },
    actionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    actionDesc: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 2,
    },
    chevron: {
      color: theme.textMuted,
    },
    recentSection: {
      paddingHorizontal: 24,
    },
    emptyContainer: {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 32,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
    },
    emptyIcon: {
      marginBottom: 12,
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 6,
    },
    emptySubtitle: {
      fontSize: 13,
      color: theme.textMuted,
      textAlign: 'center',
      lineHeight: 18,
      marginBottom: 20,
    },
    createBtn: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingHorizontal: 24,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
    },
    createBtnText: {
      color: '#fff',
      fontSize: 14,
      fontWeight: '700',
    },
  });

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.greetingRow}>
          <View>
            <Text style={s.greetingText}>Welcome back,</Text>
            <Text style={s.nameText}>{user?.name?.split(' ')[0] || 'User'}</Text>
          </View>
          <TouchableOpacity style={s.logoutBtn} onPress={() => showAlert('Sign Out', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign Out', style: 'destructive', onPress: () => logout() },
          ])}>
            <LogOut size={20} color={theme.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={s.statsRow}>
        {stats.map((stat, idx) => (
          <View key={idx} style={s.statCard}>
            <View style={[s.statIconWrap, { backgroundColor: stat.color + '20' }]}>
              <stat.icon size={20} color={stat.color} />
            </View>
            <Text style={s.statValue}>{stat.value}</Text>
            <Text style={s.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={s.quickActions}>
        <Text style={s.sectionTitle}>Quick Actions</Text>

        <TouchableOpacity style={s.actionCard} onPress={() => router.push('/resume/select-template')}>
          <View style={[s.actionIconWrap, { backgroundColor: theme.primary + '20' }]}>
            <Plus size={24} color={theme.primary} />
          </View>
          <View style={s.actionInfo}>
            <Text style={s.actionTitle}>Create New Resume</Text>
            <Text style={s.actionDesc}>Start building your professional resume with AI</Text>
          </View>
          <Text style={s.chevron}>›</Text>
        </TouchableOpacity>

        {totalResumes > 0 && (
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/(tabs)/resume')}>
            <View style={[s.actionIconWrap, { backgroundColor: theme.accent + '20' }]}>
              <FileText size={24} color={theme.accent} />
            </View>
            <View style={s.actionInfo}>
              <Text style={s.actionTitle}>View My Resumes</Text>
              <Text style={s.actionDesc}>{totalResumes} resume{totalResumes !== 1 ? 's' : ''} in your library</Text>
            </View>
            <Text style={s.chevron}>›</Text>
          </TouchableOpacity>
        )}

          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/(tabs)/profile')}>
          <View style={[s.actionIconWrap, { backgroundColor: theme.secondary + '20' }]}>
            <User size={24} color={theme.secondary} />
          </View>
          <View style={s.actionInfo}>
            <Text style={s.actionTitle}>My Profile</Text>
            <Text style={s.actionDesc}>Manage your account and preferences</Text>
          </View>
          <Text style={s.chevron}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Recent / Empty State */}
      <View style={s.recentSection}>
        <Text style={s.sectionTitle}>Recent Activity</Text>
        {totalResumes === 0 ? (
          <View style={s.emptyContainer}>
            <View style={s.emptyIcon}>
              <Award size={48} color={theme.textMuted} />
            </View>
            <Text style={s.emptyTitle}>No Resumes Yet</Text>
            <Text style={s.emptySubtitle}>
              Create your first AI-assisted resume to stand out to recruiters.
            </Text>
            <TouchableOpacity style={s.createBtn} onPress={() => router.push('/resume/select-template')}>
              <Plus size={18} color="#fff" style={{ marginRight: 6 }} />
              <Text style={s.createBtnText}>Create Resume</Text>
            </TouchableOpacity>
          </View>
        ) : (
          resumes.slice(0, 2).map((r, idx) => {
            const progress = (() => {
              let score = 0;
              if (r.basicInfo?.name && r.basicInfo?.summary) score += 1;
              if (r.education?.length > 0) score += 1;
              if (r.experience?.length > 0) score += 1;
              if (r.skills?.length > 0) score += 1;
              if (r.projects?.length > 0) score += 1;
              if (r.certifications?.length > 0) score += 1;
              return Math.round((score / 6) * 100);
            })();
            return (
              <TouchableOpacity
                key={idx}
                style={s.actionCard}
                onPress={() => router.push({ pathname: '/resume/editor', params: { id: r._id } })}
              >
                <View style={[s.actionIconWrap, { backgroundColor: theme.primary + '20' }]}>
                  <FileText size={24} color={theme.primary} />
                </View>
                <View style={s.actionInfo}>
                  <Text style={s.actionTitle} numberOfLines={1}>{r.basicInfo.name || r.title}</Text>
                  <Text style={s.actionDesc}>{progress}% complete • {r.templateId}</Text>
                </View>
                <Text style={s.chevron}>›</Text>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}