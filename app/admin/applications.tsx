import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { AdminRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { FileText, User, Briefcase, Calendar, CheckCircle, XCircle, MoreVertical, ArrowRight } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import api from '../../src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
  pending: { color: '#f59e0b', icon: Calendar, label: 'Pending' },
  reviewed: { color: '#3b82f6', icon: FileText, label: 'Reviewed' },
  shortlisted: { color: '#10b981', icon: CheckCircle, label: 'Shortlisted' },
  interview: { color: '#8b5cf6', icon: Calendar, label: 'Interview' },
  offered: { color: '#10b981', icon: CheckCircle, label: 'Offered' },
  rejected: { color: '#ef4444', icon: XCircle, label: 'Rejected' },
  withdrawn: { color: '#6b7280', icon: XCircle, label: 'Withdrawn' },
  hired: { color: '#10b981', icon: CheckCircle, label: 'Hired' },
};

export default function AdminApplicationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { canManagePlatform } = usePermissions();

  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (canManagePlatform()) {
      loadApplications();
    }
  }, [statusFilter]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter !== 'all') params.status = statusFilter;

      const response = await api.get('/api/admin/applications', { params });
      setApplications(response.data.applications);
    } catch (error) {
      console.error('Failed to load applications:', error);
    } finally {
      setLoading(false);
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
      marginBottom: 16,
    },
    filterRow: {
      marginBottom: 16,
    },
    filterChip: {
      backgroundColor: theme.cardBg,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      marginRight: 8,
    },
    filterChipActive: {
      backgroundColor: theme.secondary,
      borderColor: theme.secondary,
    },
    filterChipText: {
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    filterChipTextActive: {
      color: '#fff',
    },
    applicationCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      marginHorizontal: 24,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    applicantInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    applicantAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.surfaceLight,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    applicantName: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    applicantEmail: {
      fontSize: 12,
      color: theme.textMuted,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#f3f4f6',
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    statusBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      marginLeft: 4,
    },
    jobInfo: {
      backgroundColor: theme.surfaceLight,
      borderRadius: 8,
      padding: 8,
      marginBottom: 12,
    },
    jobTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    companyInfo: {
      fontSize: 11,
      color: theme.textMuted,
    },
    metaRow: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 12,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    metaText: {
      fontSize: 12,
      color: theme.textMuted,
    },
    actionRow: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
      paddingTop: 12,
      gap: 8,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceLight,
      borderRadius: 8,
      paddingVertical: 8,
      gap: 4,
    },
    actionButtonText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    viewButton: {
      backgroundColor: theme.secondary + '15',
    },
    viewButtonText: {
      color: theme.secondary,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
      paddingHorizontal: 24,
    },
    emptyIcon: {
      marginBottom: 16,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: theme.textMuted,
      textAlign: 'center',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

  const statusFilters = ['all', 'pending', 'shortlisted', 'interview', 'offered', 'rejected'];

  return (
    <AdminRoute>
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>All Applications</Text>
          
          {/* Status Filters */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
            {statusFilters.map(status => (
              <TouchableOpacity
                key={status}
                style={[s.filterChip, statusFilter === status && s.filterChipActive]}
                onPress={() => setStatusFilter(status)}
              >
                <Text style={[s.filterChipText, statusFilter === status && s.filterChipTextActive]}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Applications List */}
        {loading ? (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color={theme.secondary} />
          </View>
        ) : applications.length === 0 ? (
          <View style={s.emptyContainer}>
            <FileText size={48} color={theme.textMuted} style={s.emptyIcon} />
            <Text style={s.emptyTitle}>No Applications Found</Text>
            <Text style={s.emptySubtitle}>
              {statusFilter !== 'all' 
                ? `No ${statusFilter} applications found`
                : 'No applications submitted yet'}
            </Text>
          </View>
        ) : (
          applications.map((application: any) => {
            const statusInfo = statusConfig[application.status] || statusConfig.pending;
            const StatusIcon = statusInfo.icon;

            return (
              <View key={application._id} style={s.applicationCard}>
                <View style={s.cardHeader}>
                  <View style={s.applicantInfo}>
                    <View style={s.applicantAvatar}>
                      <User size={20} color={theme.textSecondary} />
                    </View>
                    <View>
                      <Text style={s.applicantName}>{application.applicantId?.name || 'Unknown'}</Text>
                      <Text style={s.applicantEmail}>{application.applicantId?.email || 'Unknown'}</Text>
                    </View>
                  </View>
                  <View style={[s.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
                    <StatusIcon size={12} color={statusInfo.color} />
                    <Text style={[s.statusBadgeText, { color: statusInfo.color }]}>
                      {statusInfo.label}
                    </Text>
                  </View>
                </View>

                <View style={s.jobInfo}>
                  <Text style={s.jobTitle} numberOfLines={1}>{application.jobId?.title || 'Unknown Job'}</Text>
                  <Text style={s.companyInfo}>
                    {application.companyId?.name || 'Unknown Company'} • Applied {new Date(application.appliedAt).toLocaleDateString()}
                  </Text>
                </View>

                <View style={s.actionRow}>
                  <TouchableOpacity
                    style={[s.actionButton, s.viewButton]}
                    onPress={() => router.push(`/jobs/${application.jobId}`)}
                  >
                    <Briefcase size={14} color={theme.secondary} />
                    <Text style={[s.actionButtonText, s.viewButtonText]}>View Job</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={s.actionButton}
                    onPress={() => router.push(`/resume/view/${application.resumeId}`)}
                  >
                    <FileText size={14} color={theme.textSecondary} />
                    <Text style={s.actionButtonText}>View Resume</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </AdminRoute>
  );
}