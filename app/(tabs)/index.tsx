import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useResumeStore } from '../../src/store/useResumeStore';
import { useJobStore } from '../../src/store/useJobStore';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import { Plus, FileText, Award, TrendingUp, LogOut, User, Briefcase, Users, Eye, ArrowRight, CheckSquare } from 'lucide-react-native';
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
  const { featuredJobs, getFeaturedJobs } = useJobStore();
  const { myJobs, getMyJobs } = useRecruiterStore();

  const isJobSeeker = user?.role === 'job_seeker';
  const isRecruiter = user?.role === 'recruiter';
  const isAdmin = user?.role === 'admin';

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
    headerTitle: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    section: {
      paddingHorizontal: 24,
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    seeAllButton: {
      fontSize: 13,
      color: theme.secondary,
      fontWeight: '600',
    },
    jobCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    jobCardHeader: {
      marginBottom: 8,
    },
    jobTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    companyName: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    jobMeta: {
      flexDirection: 'row',
      gap: 16,
    },
    jobMetaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    jobMetaText: {
      fontSize: 12,
      color: theme.textMuted,
    },
    statsGrid: {
      flexDirection: 'row',
      paddingHorizontal: 24,
      gap: 12,
      marginBottom: 24,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
    },
    statValue: {
      fontSize: 28,
      fontWeight: '800',
      color: theme.textPrimary,
      marginTop: 8,
    },
    statLabel: {
      fontSize: 12,
      color: theme.textMuted,
      fontWeight: '600',
      marginTop: 4,
    },
    actionCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    actionCardContent: {
      flex: 1,
      marginLeft: 12,
    },
    actionCardTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    actionCardSubtitle: {
      fontSize: 12,
      color: theme.textMuted,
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
    statIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    quickActions: {
      paddingHorizontal: 24,
      marginBottom: 24,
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

  useFocusEffect(
    React.useCallback(() => {
      if (isJobSeeker) {
        getFeaturedJobs();
      } else if (isRecruiter) {
        getMyJobs();
      } else {
        fetchMyResumes();
      }
    }, [isJobSeeker, isRecruiter, isAdmin])
  );

  const handleLogout = () => {
    showAlert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => logout() },
    ]);
  };

  // Job Seeker Content
  if (isJobSeeker) {
    return (
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        <View style={s.header}>
          <Text style={s.headerTitle}>Welcome back, {user?.name?.split(' ')[0]}!</Text>
          <Text style={s.headerSubtitle}>Find your dream job today</Text>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Featured Jobs</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/jobs')}>
              <Text style={s.seeAllButton}>See All</Text>
            </TouchableOpacity>
          </View>

          {featuredJobs?.slice(0, 3).map((job: any) => (
            <TouchableOpacity key={job._id} style={s.jobCard} onPress={() => router.push(`/jobs/${job._id}`)}>
              <View style={s.jobCardHeader}>
                <Text style={s.jobTitle} numberOfLines={1}>{job.title}</Text>
                <Text style={s.companyName}>{job.companyName}</Text>
              </View>
              <View style={s.jobMeta}>
                <View style={s.jobMetaItem}>
                  <Briefcase size={14} color={theme.textSecondary} />
                  <Text style={s.jobMetaText}>{job.jobType}</Text>
                </View>
                <View style={s.jobMetaItem}>
                  <Eye size={14} color={theme.textSecondary} />
                  <Text style={s.jobMetaText}>{job.views} views</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/(tabs)/jobs')}>
            <Briefcase size={24} color={theme.secondary} />
            <View style={s.actionCardContent}>
              <Text style={s.actionCardTitle}>Browse Jobs</Text>
              <Text style={s.actionCardSubtitle}>Find opportunities that match your skills</Text>
            </View>
            <ArrowRight size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/(tabs)/applications')}>
            <CheckSquare size={24} color={theme.primary} />
            <View style={s.actionCardContent}>
              <Text style={s.actionCardTitle}>My Applications</Text>
              <Text style={s.actionCardSubtitle}>Track your job applications</Text>
            </View>
            <ArrowRight size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Recruiter Content
  if (isRecruiter) {
    const activeJobs = myJobs?.filter((j: any) => j.status === 'active')?.length || 0;
    const totalApplications = myJobs?.reduce((sum: number, job: any) => sum + (job.applicationsCount || 0), 0) || 0;

    return (
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        <View style={s.header}>
          <Text style={s.headerTitle}>Recruiter Dashboard</Text>
          <Text style={s.headerSubtitle}>Manage your job postings</Text>
        </View>

        <View style={s.statsGrid}>
          <View style={s.statCard}>
            <Briefcase size={28} color={theme.primary} />
            <Text style={s.statValue}>{activeJobs}</Text>
            <Text style={s.statLabel}>Active Jobs</Text>
          </View>
          <View style={s.statCard}>
            <Users size={28} color={theme.secondary} />
            <Text style={s.statValue}>{totalApplications}</Text>
            <Text style={s.statLabel}>Applications</Text>
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent Jobs</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/recruiter-jobs')}>
              <Text style={s.seeAllButton}>See All</Text>
            </TouchableOpacity>
          </View>

          {myJobs?.slice(0, 3).map((job: any) => (
            <TouchableOpacity key={job._id} style={s.jobCard} onPress={() => router.push('/(tabs)/recruiter-jobs')}>
              <View style={s.jobCardHeader}>
                <Text style={s.jobTitle} numberOfLines={1}>{job.title}</Text>
                <Text style={s.companyName}>{job.companyName}</Text>
              </View>
              <View style={s.jobMeta}>
                <View style={s.jobMetaItem}>
                  <Eye size={14} color={theme.textSecondary} />
                  <Text style={s.jobMetaText}>{job.views} views</Text>
                </View>
                <View style={s.jobMetaItem}>
                  <Briefcase size={14} color={theme.textSecondary} />
                  <Text style={s.jobMetaText}>{job.applicationsCount} applications</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/jobs/create')}>
            <Plus size={24} color={theme.secondary} />
            <View style={s.actionCardContent}>
              <Text style={s.actionCardTitle}>Post New Job</Text>
              <Text style={s.actionCardSubtitle}>Create a new job posting</Text>
            </View>
            <ArrowRight size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/(tabs)/recruiter-applications')}>
            <Users size={24} color={theme.primary} />
            <View style={s.actionCardContent}>
              <Text style={s.actionCardTitle}>View Candidates</Text>
              <Text style={s.actionCardSubtitle}>Review all applications</Text>
            </View>
            <ArrowRight size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Admin Content - Show Resume Stats (existing content)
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