import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { RecruiterRoute } from '../../components/ProtectedRoute';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import { Plus, Briefcase, MapPin, Clock, Eye, Edit2, Trash2, RefreshCw } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

type JobItem = {
  _id?: string;
  title?: string;
  status?: string;
  location?: string;
  jobType?: string;
  views?: number;
  applicationsCount?: number;
  createdAt?: string;
};

const normalizeJobStatus = (status?: string) => {
  const value = String(status || 'draft').toLowerCase();
  if (['active', 'published', 'open', 'live'].includes(value)) return 'active';
  if (['draft', 'pending'].includes(value)) return 'draft';
  if (['closed', 'filled', 'archived', 'inactive'].includes(value)) return 'closed';
  return value;
};

const formatJobDate = (createdAt?: string) => {
  if (!createdAt) return 'Recently';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString();
};

export default function RecruiterJobsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { myJobs, getMyJobs, deleteJob, loading } = useRecruiterStore();

  const [selectedStatus, setSelectedStatus] = useState('all');
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadJobs = React.useCallback(async () => {
    const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
    const result = await getMyJobs(params);
    setLoadError(result.success ? null : result.error || 'Unable to load jobs');
  }, [selectedStatus, getMyJobs]);

  useFocusEffect(React.useCallback(() => {
    loadJobs();
  }, [loadJobs]));

  const handleDeleteJob = (jobId: string, jobTitle: string) => {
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

  const handleViewApplications = (jobId: string) => {
    if (!jobId) return;
    router.push({
      pathname: '/(tabs)/recruiter-applications',
      params: { jobId },
    });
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
      flex: 1,
      marginRight: 12,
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
      flexWrap: 'wrap',
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
      paddingTop: 12,
      gap: 8,
    },
    actionButton: {
      flexGrow: 1,
      flexBasis: '30%',
      minWidth: 96,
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
    errorTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.error,
      textAlign: 'center',
      marginBottom: 8,
    },
    retryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: theme.surfaceLight,
      borderRadius: 10,
      paddingHorizontal: 16,
      paddingVertical: 10,
      marginTop: 16,
    },
    retryButtonText: {
      color: theme.secondary,
      fontWeight: '700',
    },
  });

  const statusFilters = ['all', 'active', 'draft', 'closed'];

  const getStatusStyle = (status: string) => {
    switch (normalizeJobStatus(status)) {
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
      ) : loadError ? (
        <View style={s.emptyContainer}>
          <Text style={s.errorTitle}>Could not load your jobs</Text>
          <Text style={s.emptySubtitle}>{loadError}</Text>
          <TouchableOpacity style={s.retryButton} onPress={loadJobs}>
            <RefreshCw size={16} color={theme.secondary} />
            <Text style={s.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : myJobs.length === 0 ? (
        <View style={s.emptyContainer}>
          <Briefcase size={48} color={theme.textMuted} style={s.emptyIcon} />
          <Text style={s.emptyTitle}>
            {selectedStatus === 'all' ? 'No Jobs Posted Yet' : 'No Jobs Found'}
          </Text>
          <Text style={s.emptySubtitle}>
            {selectedStatus === 'all' 
              ? 'Create your first job posting to start hiring'
              : `No ${selectedStatus} jobs found`}
          </Text>
        </View>
      ) : (
        myJobs.map((job: JobItem) => {
          const normalizedStatus = normalizeJobStatus(job.status);
          const statusStyle = getStatusStyle(normalizedStatus);
          const jobId = job._id || '';
          const title = job.title || 'Untitled Job';
          const location = job.location || 'Remote';
          const jobType = job.jobType || 'Full Time';
          const views = job.views || 0;
          const applicationsCount = job.applicationsCount || 0;
          
          return (
            <View key={jobId || title} style={s.jobCard}>
              <View style={s.cardHeader}>
                <Text style={s.jobTitle} numberOfLines={2}>{title}</Text>
                <View style={[s.statusBadge, statusStyle.badge]}>
                  <Text style={[s.statusBadgeText, statusStyle.text]}>
                    {normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)}
                  </Text>
                </View>
              </View>

              <View style={s.metaRow}>
                <View style={s.metaItem}>
                  <MapPin size={14} color={theme.textMuted} />
                  <Text style={s.metaText} numberOfLines={1}>{location}</Text>
                </View>
                <View style={s.metaItem}>
                  <Clock size={14} color={theme.textMuted} />
                  <Text style={s.metaText}>{jobType}</Text>
                </View>
              </View>

              <View style={s.statsRow}>
                <View style={s.statItem}>
                  <Eye size={14} color={theme.textSecondary} />
                  <Text style={s.statText}>{views} views</Text>
                </View>
                <View style={s.statItem}>
                  <Briefcase size={14} color={theme.textSecondary} />
                  <Text style={s.statText}>{applicationsCount} applications</Text>
                </View>
              </View>

              <Text style={s.dateText}>Posted {formatJobDate(job.createdAt)}</Text>

              <View style={s.actionRow}>
                <TouchableOpacity
                  style={s.actionButton}
                  onPress={() => handleViewApplications(jobId)}
                >
                  <Briefcase size={14} color={theme.textSecondary} />
                  <Text style={s.actionButtonText}>Applications</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.actionButton}
                  disabled={!jobId}
                  onPress={() => jobId && router.push({ pathname: '/jobs/edit/[id]', params: { id: jobId } })}
                >
                  <Edit2 size={14} color={theme.textSecondary} />
                  <Text style={s.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.actionButton, s.deleteButton]}
                  onPress={() => jobId && handleDeleteJob(jobId, title)}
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