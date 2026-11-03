import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { AdminRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { Briefcase, Eye, TrendingUp, Star, Trash2, MoreVertical, MapPin, Clock, DollarSign } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import api from '../../src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function AdminJobsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { canManagePlatform } = usePermissions();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (canManagePlatform()) {
      loadJobs();
    }
  }, [statusFilter]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter !== 'all') params.status = statusFilter;

      const response = await api.get('/api/admin/jobs', { params });
      setJobs(response.data.jobs);
    } catch (error) {
      console.error('Failed to load jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFeature = async (jobId: string, jobTitle: string, isFeatured: boolean) => {
    try {
      await api.put(`/api/admin/jobs/${jobId}/feature`);
      showAlert('Success', `Job ${isFeatured ? 'unfeatured' : 'featured'} successfully`);
      loadJobs();
    } catch (error) {
      showAlert('Error', 'Failed to update job');
    }
  };

  const handleDeleteJob = async (jobId: string, jobTitle: string) => {
    showAlert('Delete Job', `Are you sure you want to delete "${jobTitle}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/api/jobs/${jobId}`);
            showAlert('Success', 'Job deleted successfully');
            loadJobs();
          } catch (error) {
            showAlert('Error', 'Failed to delete job');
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
    featuredBadge: {
      backgroundColor: theme.accent + '20',
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    featuredBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.accent,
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
    statusBadgeClosed: {
      backgroundColor: '#ef444420',
    },
    statusBadgeClosedText: {
      color: '#ef4444',
    },
    companyInfo: {
      fontSize: 13,
      color: theme.textSecondary,
      marginBottom: 12,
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
    featureButton: {
      backgroundColor: theme.accent + '15',
    },
    featureButtonText: {
      color: theme.accent,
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

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active':
        return { badge: s.statusBadgeActive, text: s.statusBadgeActiveText };
      case 'closed':
        return { badge: s.statusBadgeClosed, text: s.statusBadgeClosedText };
      default:
        return { badge: {}, text: {} };
    }
  };

  return (
    <AdminRoute>
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>Job Management</Text>
          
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

        {/* Jobs List */}
        {loading ? (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color={theme.secondary} />
          </View>
        ) : jobs.length === 0 ? (
          <View style={s.emptyContainer}>
            <Briefcase size={48} color={theme.textMuted} style={s.emptyIcon} />
            <Text style={s.emptyTitle}>No Jobs Found</Text>
            <Text style={s.emptySubtitle}>
              {statusFilter !== 'all' 
                ? `No ${statusFilter} jobs found`
                : 'No jobs posted yet'}
            </Text>
          </View>
        ) : (
          jobs.map((job: any) => {
            const statusStyle = getStatusStyle(job.status);
            
            return (
              <View key={job._id} style={s.jobCard}>
                <View style={s.cardHeader}>
                  <Text style={s.jobTitle} numberOfLines={2}>{job.title}</Text>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    {job.isFeatured && (
                      <View style={s.featuredBadge}>
                        <Star size={12} color={theme.accent} fill={theme.accent} />
                      </View>
                    )}
                    <View style={[s.statusBadge, statusStyle.badge]}>
                      <Text style={[s.statusBadgeText, statusStyle.text]}>
                        {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={s.companyInfo}>{job.companyName}</Text>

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

                <View style={s.actionRow}>
                  <TouchableOpacity
                    style={[s.actionButton, s.featureButton]}
                    onPress={() => handleToggleFeature(job._id, job.title, job.isFeatured)}
                  >
                    <Star size={14} color={theme.accent} fill={job.isFeatured ? theme.accent : 'none'} />
                    <Text style={[s.actionButtonText, s.featureButtonText]}>
                      {job.isFeatured ? 'Unfeature' : 'Feature'}
                    </Text>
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
    </AdminRoute>
  );
}