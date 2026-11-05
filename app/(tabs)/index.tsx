import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useResumeStore } from '../../src/store/useResumeStore';
import { useJobStore } from '../../src/store/useJobStore';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import api from '../../src/services/api';
import { Plus, FileText, Award, TrendingUp, LogOut, User, Briefcase, Users, Eye, ArrowRight, CheckSquare, BarChart3 } from 'lucide-react-native';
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
  const { user, token, logout, setAuthData } = useAuthStore();
  const { resumes, fetchMyResumes, loading } = useResumeStore();
  const { featuredJobs, getFeaturedJobs } = useJobStore();
  const { myJobs, getMyJobs } = useRecruiterStore();
  const [recruiterPipeline, setRecruiterPipeline] = React.useState<Record<string, number>>({});
  const [recentApplicants, setRecentApplicants] = React.useState<any[]>([]);
  const [recruiterDashboardError, setRecruiterDashboardError] = React.useState<string | null>(null);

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
    pipelinePanel: {
      marginHorizontal: 24,
      marginBottom: 24,
      padding: 16,
      borderRadius: 16,
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    pipelineTitle: {
      color: theme.textPrimary,
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 12,
    },
    pipelineStages: {
      flexDirection: 'row',
      gap: 8,
    },
    pipelineStage: {
      width: 104,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: theme.surfaceLight,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    pipelineStageCount: {
      color: theme.textPrimary,
      fontSize: 16,
      fontWeight: '800',
    },
    pipelineStageLabel: {
      color: theme.textMuted,
      fontSize: 11,
      marginTop: 2,
    },
    dashboardError: {
      color: theme.error,
      fontSize: 12,
      marginTop: 10,
    },
    applicantRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
    },
    applicantDetails: {
      flex: 1,
      marginRight: 12,
    },
    applicantName: {
      color: theme.textPrimary,
      fontWeight: '700',
      fontSize: 14,
    },
    applicantJob: {
      color: theme.textMuted,
      fontSize: 12,
      marginTop: 3,
    },
    applicantStatus: {
      color: theme.secondary,
      fontSize: 11,
      fontWeight: '700',
    },
    applicantStatusPill: {
      paddingHorizontal: 9,
      paddingVertical: 6,
      borderRadius: 12,
    },
    applicantAppliedDate: {
      color: theme.textMuted,
      fontSize: 10,
      marginTop: 3,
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
        if (token) {
          api.get('/api/auth/me')
            .then(async (response) => {
              const refreshedUser = response.data?.user;
              if (!refreshedUser) {
                throw new Error('The account response did not include a user.');
              }
              await setAuthData(token, refreshedUser);
              if (refreshedUser.isRecruiterApproved === true) {
                await getMyJobs();
                try {
                  const [pipelineResponse, applicationsResponse] = await Promise.all([
                    api.get('/api/applications/recruiter/pipeline'),
                    api.get('/api/applications/recruiter', { params: { page: 1, limit: 3 } }),
                  ]);
                  setRecruiterPipeline({
                    ...(pipelineResponse.data?.stages || {}),
                    total: pipelineResponse.data?.total || 0,
                  });
                  setRecentApplicants(applicationsResponse.data?.applications || []);
                  setRecruiterDashboardError(null);
                } catch (error) {
                  console.error('Failed to load recruiter dashboard application data:', error);
                  setRecruiterDashboardError('Application tracking data is temporarily unavailable.');
                }
              }
            })
            .catch((error) => {
              console.error('Failed to refresh recruiter account before navigation:', error);
              showAlert(
                'Unable to refresh recruiter access',
                'Your dashboard is using saved account information. Please check your connection and try again.'
              );
            });
        }
      } else if (isAdmin) {
        fetchMyResumes();
      }
    }, [isJobSeeker, isRecruiter, isAdmin, token, setAuthData, getMyJobs, showAlert])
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
    const totalApplications = recruiterPipeline.total
      ?? myJobs?.reduce((sum: number, job: any) => sum + (job.applicationsCount || 0), 0)
      ?? 0;
    const stageCards = [
      { key: 'pending', label: 'New', value: recruiterPipeline.pending || 0 },
      { key: 'reviewed', label: 'Under review', value: recruiterPipeline.reviewed || 0 },
      { key: 'shortlisted', label: 'Shortlisted', value: recruiterPipeline.shortlisted || 0 },
      { key: 'interview', label: 'Interview', value: recruiterPipeline.interview || 0 },
      { key: 'offered', label: 'Selected', value: recruiterPipeline.offered || 0 },
      { key: 'hired', label: 'Hired', value: recruiterPipeline.hired || 0 },
      { key: 'rejected', label: 'Rejected', value: recruiterPipeline.rejected || 0 },
    ];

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

        <View style={s.pipelinePanel}>
          <Text style={s.pipelineTitle}>Hiring pipeline</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={s.pipelineStages}>
            {stageCards.map((stage) => (
              <TouchableOpacity
                key={stage.key}
                style={s.pipelineStage}
                accessibilityRole="button"
                accessibilityLabel={`View ${stage.value} ${stage.label} applications`}
                onPress={() => router.push({
                  pathname: '/(tabs)/recruiter-applications',
                  params: { status: stage.key },
                })}
              >
                <Text style={s.pipelineStageCount}>{stage.value}</Text>
                <Text style={s.pipelineStageLabel}>{stage.label}</Text>
              </TouchableOpacity>
            ))}
            </View>
          </ScrollView>
          {recruiterDashboardError ? <Text style={s.dashboardError}>{recruiterDashboardError}</Text> : null}
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent Jobs</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/recruiter-jobs')}>
              <Text style={s.seeAllButton}>See All</Text>
            </TouchableOpacity>
          </View>

          {myJobs?.slice(0, 3).map((job: any) => (
            <TouchableOpacity
              key={job._id}
              style={s.jobCard}
              accessibilityRole="button"
              accessibilityLabel={`View applications for ${job.title}`}
              onPress={() => router.push({
                pathname: '/(tabs)/recruiter-applications',
                params: { jobId: job._id },
              })}
            >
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
          {!myJobs?.length ? (
            <View style={s.emptyContainer}>
              <Briefcase size={30} color={theme.textMuted} style={s.emptyIcon} />
              <Text style={s.emptyTitle}>No job postings yet</Text>
              <Text style={s.emptySubtitle}>Create your first role to start building a candidate pipeline.</Text>
              <TouchableOpacity style={s.createBtn} onPress={() => router.push('/jobs/create')}>
                <Plus size={16} color="#fff" />
                <Text style={[s.createBtnText, { marginLeft: 8 }]}>Post a job</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent Applicants</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/recruiter-applications')}>
              <Text style={s.seeAllButton}>See All</Text>
            </TouchableOpacity>
          </View>
          {recentApplicants.length ? recentApplicants.map((application: any) => {
            const applicantName = application.applicantName || application.applicantId?.name || 'Applicant';
            const jobTitle = application.jobTitle || application.jobId?.title || 'Job posting';
            const statusKey = String(application.status || 'pending').toLowerCase();
            const statusLabels: Record<string, string> = {
              pending: 'Pending',
              reviewed: 'Under Review',
              shortlisted: 'Shortlisted',
              interview: 'Interview Scheduled',
              offered: 'Selected',
              hired: 'Hired',
              rejected: 'Rejected',
              withdrawn: 'Withdrawn',
            };
            const status = statusLabels[statusKey] || statusKey;
            const appliedAt = application.appliedAt ? new Date(application.appliedAt) : null;
            const appliedDate = appliedAt && !Number.isNaN(appliedAt.getTime())
              ? `Applied ${appliedAt.toLocaleDateString()}`
              : 'Application date unavailable';
            const statusColor: Record<string, string> = {
              pending: '#f59e0b',
              reviewed: '#3b82f6',
              shortlisted: '#10b981',
              interview: '#8b5cf6',
              offered: '#10b981',
              hired: '#10b981',
              rejected: '#ef4444',
            };
            const statusTone = statusColor[statusKey] || theme.textMuted;
            const jobId = typeof application.jobId === 'string' ? application.jobId : application.jobId?._id;
            return (
              <TouchableOpacity
                key={application._id}
                style={s.applicantRow}
                accessibilityRole="button"
                accessibilityLabel={`${applicantName}, ${status}, for ${jobTitle}`}
                onPress={() => router.push({
                  pathname: '/(tabs)/recruiter-applications',
                  ...(jobId ? { params: { jobId } } : {}),
                })}
              >
                <View style={s.applicantDetails}>
                  <Text style={s.applicantName} numberOfLines={1}>{applicantName}</Text>
                  <Text style={s.applicantJob} numberOfLines={1}>{jobTitle}</Text>
                  <Text style={s.applicantAppliedDate}>{appliedDate}</Text>
                </View>
                <View style={[s.applicantStatusPill, { backgroundColor: `${statusTone}20` }]}>
                  <Text style={[s.applicantStatus, { color: statusTone }]}>{status}</Text>
                </View>
              </TouchableOpacity>
            );
          }) : (
            <Text style={s.applicantJob}>
              {recruiterDashboardError ? 'Refresh the dashboard to try again.' : 'New applications will appear here.'}
            </Text>
          )}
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
          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/recruiter-insights')}>
            <BarChart3 size={24} color={theme.secondary} />
            <View style={s.actionCardContent}>
              <Text style={s.actionCardTitle}>Hiring Insights</Text>
              <Text style={s.actionCardSubtitle}>Track pipeline and job performance</Text>
            </View>
            <ArrowRight size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Admin Content - Redirect to admin dashboard
  if (isAdmin) {
    return (
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        <View style={s.header}>
          <View style={s.greetingRow}>
            <View>
              <Text style={s.greetingText}>Welcome back,</Text>
              <Text style={s.nameText}>{user?.name?.split(' ')[0] || 'Admin'}</Text>
            </View>
            <TouchableOpacity style={s.logoutBtn} onPress={() => showAlert('Sign Out', 'Are you sure?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: () => logout() },
            ])}>
              <LogOut size={20} color={theme.secondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.quickActions}>
          <Text style={s.sectionTitle}>Admin Tools</Text>

          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/admin/users')}>
            <View style={[s.actionIconWrap, { backgroundColor: theme.primary + '20' }]}>
              <Users size={24} color={theme.primary} />
            </View>
            <View style={s.actionInfo}>
              <Text style={s.actionTitle}>Manage Users</Text>
              <Text style={s.actionDesc}>View and manage all registered users</Text>
            </View>
            <Text style={s.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/admin/recruiters')}>
            <View style={[s.actionIconWrap, { backgroundColor: theme.secondary + '20' }]}>
              <CheckSquare size={24} color={theme.secondary} />
            </View>
            <View style={s.actionInfo}>
              <Text style={s.actionTitle}>Recruiter Approvals</Text>
              <Text style={s.actionDesc}>Review and approve pending recruiters</Text>
            </View>
            <Text style={s.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/admin/jobs')}>
            <View style={[s.actionIconWrap, { backgroundColor: theme.accent + '20' }]}>
              <Briefcase size={24} color={theme.accent} />
            </View>
            <View style={s.actionInfo}>
              <Text style={s.actionTitle}>Manage Jobs</Text>
              <Text style={s.actionDesc}>View and moderate all job postings</Text>
            </View>
            <Text style={s.chevron}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.actionCard} onPress={() => router.push('/admin/applications')}>
            <View style={[s.actionIconWrap, { backgroundColor: '#10b98120' }]}>
              <FileText size={24} color="#10b981" />
            </View>
            <View style={s.actionInfo}>
              <Text style={s.actionTitle}>Applications</Text>
              <Text style={s.actionDesc}>View all job applications</Text>
            </View>
            <Text style={s.chevron}>›</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return null;
}