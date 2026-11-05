import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { AdminRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { Users, Briefcase, FileText, TrendingUp, Shield, CheckCircle, XCircle, MoreVertical, Clock } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import api from '../../src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { canAccessAdminPanel } = usePermissions();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalApplications: 0,
    totalInterviews: 0,
    activeJobs: 0,
    pendingRecruiters: 0,
  });
  const [recentActivity, setRecentActivity] = useState<{ recentJobs: any[]; recentApplications: any[] }>({
    recentJobs: [],
    recentApplications: [],
  });
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      if (canAccessAdminPanel()) {
        loadDashboardData();
      }
    }, [])
  );

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/admin/stats');
      setStats(response.data.stats);
      setRecentActivity(response.data.recentActivity);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRecruiter = async (userId: string, userName: string) => {
    try {
      await api.put(`/api/admin/recruiters/${userId}/approve`);
      showAlert('Success', `${userName} has been approved as a recruiter`);
      loadDashboardData();
    } catch (error) {
      showAlert('Error', 'Failed to approve recruiter');
    }
  };

  const handleRejectRecruiter = async (userId: string, userName: string) => {
    try {
      await api.put(`/api/admin/recruiters/${userId}/reject`);
      showAlert('Success', `${userName} has been rejected`);
      loadDashboardData();
    } catch (error) {
      showAlert('Error', 'Failed to reject recruiter');
    }
  };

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
      paddingBottom: 16,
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
      color: theme.textMuted,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 24,
      marginBottom: 24,
      gap: 12,
    },
    statCard: {
      width: '48%',
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
    },
    statIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    statValue: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    statLabel: {
      fontSize: 12,
      color: theme.textMuted,
      fontWeight: '600',
      marginTop: 2,
    },
    section: {
      paddingHorizontal: 24,
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    seeAllButton: {
      fontSize: 13,
      color: theme.secondary,
      fontWeight: '600',
    },
    activityCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    activityTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    activitySubtitle: {
      fontSize: 12,
      color: theme.textMuted,
    },
    actionCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    actionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    actionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    actionCount: {
      backgroundColor: theme.error + '20',
      borderRadius: 12,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    actionCountText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.error,
    },
    actionButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      paddingVertical: 8,
      gap: 4,
    },
    approveButton: {
      backgroundColor: theme.secondary,
    },
    approveButtonText: {
      color: '#fff',
      fontSize: 12,
      fontWeight: '600',
    },
    rejectButton: {
      backgroundColor: theme.error + '15',
    },
    rejectButtonText: {
      color: theme.error,
      fontSize: 12,
      fontWeight: '600',
    },
    quickActions: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 24,
    },
    quickActionCard: {
      flex: 1,
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
    },
    quickActionIcon: {
      marginBottom: 8,
    },
    quickActionText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textPrimary,
      textAlign: 'center',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

  const StatCard = ({ icon: Icon, color, label, value }: { icon: any; color: string; label: string; value: string | number }) => (
    <View style={s.statCard}>
      <View style={[s.statIcon, { backgroundColor: color + '20' }]}>
        <Icon size={20} color={color} />
      </View>
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={s.loadingContainer}>
        <ActivityIndicator size="large" color={theme.secondary} />
      </View>
    );
  }

  return (
    <AdminRoute>
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>Admin Dashboard</Text>
          <Text style={s.headerSubtitle}>Platform overview and management</Text>
        </View>

      {/* Stats Grid */}
      <View style={s.statsGrid}>
        <StatCard icon={Users} color={theme.primary} label="Total Users" value={stats.totalUsers} />
        <StatCard icon={Briefcase} color={theme.secondary} label="Total Jobs" value={stats.totalJobs} />
        <StatCard icon={FileText} color={theme.accent} label="Applications" value={stats.totalApplications} />
        <StatCard icon={TrendingUp} color="#10b981" label="Active Jobs" value={stats.activeJobs} />
      </View>

      {/* Quick Actions */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Quick Actions</Text>
        <View style={s.quickActions}>
          <TouchableOpacity style={s.quickActionCard} onPress={() => router.push('/admin/users')}>
            <Users size={24} color={theme.primary} style={s.quickActionIcon} />
            <Text style={s.quickActionText}>Manage Users</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickActionCard} onPress={() => router.push('/admin/recruiters')}>
            <CheckCircle size={24} color={theme.secondary} style={s.quickActionIcon} />
            <Text style={s.quickActionText}>Recruiters</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickActionCard} onPress={() => router.push('/admin/jobs')}>
            <Briefcase size={24} color={theme.accent} style={s.quickActionIcon} />
            <Text style={s.quickActionText}>Manage Jobs</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickActionCard} onPress={() => router.push('/admin/applications')}>
            <FileText size={24} color="#10b981" style={s.quickActionIcon} />
            <Text style={s.quickActionText}>Applications</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pending Recruiters */}
      {stats.pendingRecruiters > 0 && (
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Pending Recruiter Approvals</Text>
            <View style={s.actionCount}>
              <Text style={s.actionCountText}>{stats.pendingRecruiters}</Text>
            </View>
          </View>
          <View style={s.actionCard}>
            <View style={s.actionHeader}>
              <Clock size={20} color={theme.warning} />
              <Text style={s.actionTitle}>{stats.pendingRecruiters} recruiters awaiting approval</Text>
            </View>
            <View style={s.actionButtons}>
              <TouchableOpacity style={[s.actionButton, s.approveButton]} onPress={() => router.push('/admin/recruiters')}>
                <CheckCircle size={14} color="#fff" />
                <Text style={s.approveButtonText}>Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Recent Jobs */}
      <View style={s.section}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Recent Jobs</Text>
          <TouchableOpacity onPress={() => router.push('/admin/jobs')}>
            <Text style={s.seeAllButton}>See All</Text>
          </TouchableOpacity>
        </View>
        {recentActivity.recentJobs.slice(0, 3).map((job: any) => (
          <View key={job._id} style={s.activityCard}>
            <Text style={s.activityTitle} numberOfLines={1}>{job.title}</Text>
            <Text style={s.activitySubtitle}>{job.companyId?.name || 'Unknown Company'}</Text>
          </View>
        ))}
      </View>

      {/* Recent Applications */}
      <View style={s.section}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Recent Applications</Text>
          <TouchableOpacity onPress={() => router.push('/admin/applications')}>
            <Text style={s.seeAllButton}>See All</Text>
          </TouchableOpacity>
        </View>
        {recentActivity.recentApplications.slice(0, 3).map((app: any) => (
          <View key={app._id} style={s.activityCard}>
            <Text style={s.activityTitle} numberOfLines={1}>{app.applicantId?.name || 'Unknown'}</Text>
            <Text style={s.activitySubtitle}>Applied to {app.jobId?.title || 'Unknown Job'}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
    </AdminRoute>
  );
}