import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { JobSeekerRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useJobStore } from '../../src/store/useJobStore';
import { FileText, Calendar, MapPin, Building2, Clock, CheckCircle, XCircle, AlertCircle, MoreVertical } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
  pending: { color: '#f59e0b', icon: AlertCircle, label: 'Pending' },
  reviewed: { color: '#3b82f6', icon: FileText, label: 'Reviewed' },
  shortlisted: { color: '#10b981', icon: CheckCircle, label: 'Shortlisted' },
  interview: { color: '#8b5cf6', icon: Calendar, label: 'Interview' },
  offered: { color: '#10b981', icon: CheckCircle, label: 'Offered' },
  rejected: { color: '#ef4444', icon: XCircle, label: 'Rejected' },
  withdrawn: { color: '#6b7280', icon: XCircle, label: 'Withdrawn' },
  hired: { color: '#10b981', icon: CheckCircle, label: 'Hired' },
};

export default function ApplicationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { myApplications, getMyApplications, withdrawApplication, loading } = useJobStore();

  const [selectedStatus, setSelectedStatus] = useState('all');

  useFocusEffect(
    React.useCallback(() => {
      if (user?.role === 'job_seeker') {
        getMyApplications(selectedStatus !== 'all' ? { status: selectedStatus } : {});
      }
    }, [selectedStatus])
  );

  const handleWithdraw = (applicationId: string, jobTitle: string) => {
    showAlert('Withdraw Application', `Are you sure you want to withdraw your application for "${jobTitle}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Withdraw',
        style: 'destructive',
        onPress: async () => {
          const result = await withdrawApplication(applicationId);
          if (result.success) {
            showAlert('Success', 'Application withdrawn successfully');
          } else {
            showAlert('Error', result.error || 'Failed to withdraw application');
          }
        }
      }
    ]);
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
    jobTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      flex: 1,
      marginRight: 8,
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
    companyInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    companyIcon: {
      marginRight: 8,
    },
    companyName: {
      fontSize: 14,
      color: theme.textSecondary,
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
    dateText: {
      fontSize: 11,
      color: theme.textMuted,
      marginBottom: 12,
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
    withdrawButton: {
      backgroundColor: theme.error + '15',
    },
    withdrawButtonText: {
      color: theme.error,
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

  const statusFilters = ['all', 'pending', 'interview', 'offered', 'rejected'];

  return (
    <JobSeekerRoute>
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>My Applications</Text>
        
        {/* Status Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
          {statusFilters.map(status => (
            <TouchableOpacity
              key={status}
              style={[s.filterChip, selectedStatus === status && s.filterChipActive]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text style={[s.filterChipText, selectedStatus === status && s.filterChipTextActive]}>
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
      ) : myApplications.length === 0 ? (
        <View style={s.emptyContainer}>
          <FileText size={48} color={theme.textMuted} style={s.emptyIcon} />
          <Text style={s.emptyTitle}>No Applications Yet</Text>
          <Text style={s.emptySubtitle}>
            {selectedStatus === 'all' 
              ? 'Start applying to jobs to track your applications here'
              : `No ${selectedStatus} applications found`}
          </Text>
        </View>
      ) : (
        myApplications.map((application: any) => {
          const statusInfo = statusConfig[application.status] || statusConfig.pending;
          const StatusIcon = statusInfo.icon;

          return (
            <View key={application._id} style={s.applicationCard}>
              <View style={s.cardHeader}>
                <Text style={s.jobTitle} numberOfLines={2}>{application.jobTitle}</Text>
                <View style={[s.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
                  <StatusIcon size={12} color={statusInfo.color} />
                  <Text style={[s.statusBadgeText, { color: statusInfo.color }]}>
                    {statusInfo.label}
                  </Text>
                </View>
              </View>

              <View style={s.companyInfo}>
                <Building2 size={16} color={theme.textSecondary} style={s.companyIcon} />
                <Text style={s.companyName}>{application.companyName}</Text>
              </View>

              <View style={s.metaRow}>
                <View style={s.metaItem}>
                  <MapPin size={14} color={theme.textMuted} />
                  <Text style={s.metaText} numberOfLines={1}>
                    {application.jobId?.location || 'Location not specified'}
                  </Text>
                </View>
                <View style={s.metaItem}>
                  <Clock size={14} color={theme.textMuted} />
                  <Text style={s.metaText}>
                    {new Date(application.appliedAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              <Text style={s.dateText}>
                Applied {new Date(application.appliedAt).toLocaleDateString()}
              </Text>

              {application.status === 'pending' && (
                <View style={s.actionRow}>
                  <TouchableOpacity
                    style={[s.actionButton, s.withdrawButton]}
                    onPress={() => handleWithdraw(application._id, application.jobTitle)}
                  >
                    <XCircle size={14} color={theme.error} />
                    <Text style={[s.actionButtonText, s.withdrawButtonText]}>Withdraw</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
    </JobSeekerRoute>
  );
}