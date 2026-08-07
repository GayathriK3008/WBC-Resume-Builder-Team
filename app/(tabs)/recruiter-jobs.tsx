import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { RecruiterRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { Plus, Briefcase, MapPin, Clock, Eye, Edit2, Trash2, MoreVertical, Calendar } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function RecruiterJobsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { myJobs, getMyJobs, deleteJob, loading } = useRecruiterStore();
  const { canManageJob } = usePermissions();

  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showMenu, setShowMenu] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      getMyJobs(params);
    }, [selectedStatus])
  );

  const handleDeleteJob = (jobId, jobTitle) => {
    showAlert('Delete Job', `Are you sure you want to delete "${jobTitle}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const result = await deleteJob(jobId);
          if (result.success) {
            showAlert('Success', 'Job deleted successfully');
          } else {
            showAlert('Error', result.error || 'Failed to delete job');
          }
        }
      }
    ]);
  };

  const handleViewApplications = (jobId) => {
    router.push(`/recruiter-applications?jobId=${jobId}`);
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
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    headerTitle: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    createButton: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    createButtonText: {
      color: '#fff',
      fontSize: 14,
      fontWeight: '700',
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
    jobCard: {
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
      backgroundColor: '#f3f4f6',
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    statusBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    statusBadgeActive: {
      backgroundColor: '#10b98120',
    },
    statusBadgeActiveText: {
      color: '#10b981',
    },
    statusBadgeDraft: {
      backgroundColor: '#f59e0b20',
    },
    statusBadgeDraftText: {
      color: '#f59e0b',
    },
    statusBadgeClosed: {
      backgroundColor: '#ef444420',
    },
    statusBadgeClosedText: {
      color: '#ef4444',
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
    statsRow: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 12,
    },
    statItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    statText: {
      fontSize: 12,
      color: theme.textSecondary,
      fontWeight: '600',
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
    deleteButton: {
      backgroundColor: theme.error + '15',
    },
    deleteButtonText: {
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

  const statusFilters = ['all', 'active', 'draft', 'closed'];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'active':
        return { badge: s.statusBadgeActive, text: s.statusBadgeActiveText };
      case 'draft':
        return { badge: s.statusBadgeDraft, text: s.statusBadgeDraftText };
      case 'closed':
        return { badge: s.statusBadgeClosed, text: s.statusBadgeClosedText };
      default:
        return { badge: {}, text: {} };
    }
  };

  return (
    <RecruiterRoute>
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
          <View style={s.headerRow}>
            <Text style={s.headerTitle}>My Jobs</Text>
            <TouchableOpacity style={s.createButton} onPress={() => router.push('/jobs/create')}>
              <Plus size={18} color="#fff" />
              <Text style={s.createButtonText}>Post Job</Text>
            </TouchableOpacity>
          </View>
        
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

      {/* Jobs List */}
      {loading ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.secondary} />
        </View>
      ) : myJobs.length === 0 ? (
        <View style={s.emptyContainer}>
          <Briefcase size={48} color={theme.textMuted} style={s.emptyIcon} />
          <Text style={s.emptyTitle}>No Jobs Posted Yet</Text>
          <Text style={s.emptySubtitle}>
            {selectedStatus === 'all' 
              ? 'Create your first job posting to start hiring'
              : `No ${selectedStatus} jobs found`}
          </Text>
        </View>
      ) : (
        myJobs.map(job => {
          const statusStyle = getStatusStyle(job.status);
          
          return (
            <View key={job._id} style={s.jobCard}>
              <View style={s.cardHeader}>
                <Text style={s.jobTitle} numberOfLines={2}>{job.title}</Text>
                <View style={[s.statusBadge, statusStyle.badge]}>
                  <Text style={[s.statusBadgeText, statusStyle.text]}>
                    {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                  </Text>
                </View>
              </View>

              <View style={s.metaRow}>
                <View style={s.metaItem}>
                  <MapPin size={14} color={theme.textMuted} />
                  <Text style={s.metaText} numberOfLines={1}>{job.location}</Text>
                </View>
                <View style={s.metaItem}>
                  <Clock size={14} color={theme.textMuted} />
                  <Text style={s.metaText}>{job.jobType}</Text>
                </View>
              </View>

              <View style={s.statsRow}>
                <View style={s.statItem}>
                  <Eye size={14} color={theme.textSecondary} />
                  <Text style={s.statText}>{job.views} views</Text>
                </View>
                <View style={s.statItem}>
                  <Briefcase size={14} color={theme.textSecondary} />
                  <Text style={s.statText}>{job.applicationsCount} applications</Text>
                </View>
              </View>

              <Text style={s.dateText}>
                Posted {new Date(job.createdAt).toLocaleDateString()}
              </Text>

              <View style={s.actionRow}>
                <TouchableOpacity
                  style={s.actionButton}
                  onPress={() => handleViewApplications(job._id)}
                >
                  <Briefcase size={14} color={theme.textSecondary} />
                  <Text style={s.actionButtonText}>Applications</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.actionButton}
                  onPress={() => router.push(`/jobs/edit/${job._id}`)}
                >
                  <Edit2 size={14} color={theme.textSecondary} />
                  <Text style={s.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.actionButton, s.deleteButton]}
                  onPress={() => handleDeleteJob(job._id, job.title)}
                >
                  <Trash2 size={14} color={theme.error} />
                  <Text style={[s.actionButtonText, s.deleteButtonText]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
    </RecruiterRoute>
  );
}