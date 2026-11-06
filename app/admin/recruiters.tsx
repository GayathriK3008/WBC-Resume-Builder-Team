import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import axios from 'axios';
import { useFocusEffect } from 'expo-router';
import { Calendar, CheckCircle, Clock, User, Users, XCircle } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AdminRoute } from '../../components/ProtectedRoute';
import api from '../../src/services/api';
import { useAuthStore } from '../../src/store/useAuthStore';

interface RecruiterUser {
  _id: string;
  name?: string;
  email?: string;
  createdAt?: string;
}

interface Company {
  name?: string;
}

interface Recruiter {
  _id: string;
  isApproved: boolean;
  rejectionReason?: string;
  createdAt?: string;
  user?: RecruiterUser;
  companyId?: Company | string | null;
}

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function AdminRecruitersScreen() {
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  const [recruiters, setRecruiters] = useState<Recruiter[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('pending');
  const [processingRecruiterId, setProcessingRecruiterId] = useState<string | null>(null);

  const loadRecruiters = useCallback(async () => {
    try {
      const response = await api.get('/api/admin/recruiters', {
        params: { status: filter },
      });
      if (!Array.isArray(response.data?.recruiters)) {
        throw new Error('The server returned an invalid recruiter list');
      }
      setRecruiters(response.data.recruiters);
    } catch (error) {
      console.error('Failed to load recruiters:', error);
      showAlert('Error', getErrorMessage(error, 'Failed to load recruiters'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter, showAlert]);

  useFocusEffect(
    useCallback(() => {
      if (isAdmin) {
        loadRecruiters();
      }
    }, [isAdmin, loadRecruiters])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadRecruiters();
  }, [loadRecruiters]);

  const handleApprove = (userId: string, userName: string) => {
    showAlert('Approve Recruiter', `Are you sure you want to approve ${userName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        style: 'default',
        onPress: async () => {
          setProcessingRecruiterId(userId);
          try {
            const response = await api.put(`/api/admin/recruiters/${userId}/approve`);
            setRecruiters(current => current.map(recruiter => (
              recruiter.user?._id === userId
                ? { ...recruiter, isApproved: true, rejectionReason: '' }
                : recruiter
            )));
            showAlert('Success', response.data?.message || `${userName} has been approved as a recruiter`);
            await loadRecruiters();
          } catch (error) {
            showAlert('Error', getErrorMessage(error, 'Failed to approve recruiter'));
          } finally {
            setProcessingRecruiterId(null);
          }
        }
      }
    ]);
  };

  const handleReject = (userId: string, userName: string) => {
    showAlert('Reject Recruiter', `Are you sure you want to reject ${userName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          setProcessingRecruiterId(userId);
          try {
            const response = await api.put(`/api/admin/recruiters/${userId}/reject`);
            setRecruiters(current => current.map(recruiter => (
              recruiter.user?._id === userId
                ? { ...recruiter, isApproved: false, rejectionReason: 'Rejected by administrator' }
                : recruiter
            )));
            showAlert('Success', response.data?.message || `${userName} has been rejected`);
            await loadRecruiters();
          } catch (error) {
            showAlert('Error', getErrorMessage(error, 'Failed to reject recruiter'));
          } finally {
            setProcessingRecruiterId(null);
          }
        }
      }
    ]);
  };

  const filters = [
    { key: 'pending', label: 'Pending', icon: Clock },
    { key: 'approved', label: 'Approved', icon: CheckCircle },
    { key: 'rejected', label: 'Rejected', icon: XCircle },
    { key: 'all', label: 'All', icon: Users },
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
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      gap: 6,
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
    recruiterCard: {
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
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      minWidth: 0,
    },
    userAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.secondary + '20',
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    userName: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    userEmail: {
      fontSize: 12,
      color: theme.textMuted,
    },
    userDetails: {
      flex: 1,
      minWidth: 0,
    },
    statusBadge: {
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    statusBadgePending: {
      backgroundColor: theme.warning + '20',
    },
    statusBadgeApproved: {
      backgroundColor: '#10b98120',
    },
    statusBadgeRejected: {
      backgroundColor: theme.error + '20',
    },
    statusBadgeText: {
      fontSize: 11,
      fontWeight: '700',
    },
    statusBadgeTextPending: {
      color: theme.warning,
    },
    statusBadgeTextApproved: {
      color: '#10b981',
    },
    statusBadgeTextRejected: {
      color: theme.error,
    },
    metaRow: {
      flexDirection: 'row',
      gap: 16,
      marginBottom: 16,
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
      paddingVertical: 10,
      gap: 6,
    },
    actionButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    approveButton: {
      backgroundColor: '#10b98115',
    },
    approveButtonText: {
      color: '#10b981',
    },
    rejectButton: {
      backgroundColor: theme.error + '15',
    },
    rejectButtonText: {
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

  return (
    <AdminRoute>
      <ScrollView
        style={s.container}
        contentContainerStyle={s.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.secondary]} />
        }
      >
        <View style={s.header}>
          <Text style={s.headerTitle}>Recruiter Approvals</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
            {filters.map(f => (
              <TouchableOpacity
                key={f.key}
                style={[s.filterChip, filter === f.key && s.filterChipActive]}
                onPress={() => {
                  setFilter(f.key);
                  setLoading(true);
                }}
              >
                <f.icon size={14} color={filter === f.key ? '#fff' : theme.textSecondary} />
                <Text style={[s.filterChipText, filter === f.key && s.filterChipTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {loading ? (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color={theme.secondary} />
          </View>
        ) : recruiters.length === 0 ? (
          <View style={s.emptyContainer}>
            <Users size={48} color={theme.textMuted} style={s.emptyIcon} />
            <Text style={s.emptyTitle}>No Recruiters Found</Text>
            <Text style={s.emptySubtitle}>
              {filter === 'pending'
                ? 'No recruiters pending approval'
                : filter === 'approved'
                ? 'No approved recruiters yet'
                : filter === 'rejected'
                ? 'No rejected recruiters'
                : 'No recruiters registered yet'}
            </Text>
          </View>
        ) : (
          recruiters.map(profile => {
            const recruiterUser = profile.user;
            const company = typeof profile.companyId === 'object' ? profile.companyId : null;
            const status = profile.isApproved ? 'Approved' : profile.rejectionReason ? 'Rejected' : 'Pending';
            const isProcessing = processingRecruiterId === recruiterUser?._id;
            const joinedAt = recruiterUser?.createdAt || profile.createdAt;
            return (
            <View key={profile._id} style={s.recruiterCard}>
              <View style={s.cardHeader}>
                <View style={s.userInfo}>
                  <View style={s.userAvatar}>
                    <User size={24} color={theme.secondary} />
                  </View>
                  <View style={s.userDetails}>
                    <Text style={s.userName} numberOfLines={1}>{recruiterUser?.name || 'Unknown'}</Text>
                    <Text style={s.userEmail} numberOfLines={1}>{recruiterUser?.email || ''}</Text>
                    {company?.name ? <Text style={s.userEmail} numberOfLines={1}>{company.name}</Text> : null}
                  </View>
                </View>
                <View style={[
                  s.statusBadge,
                  status === 'Approved'
                    ? s.statusBadgeApproved
                    : status === 'Rejected'
                    ? s.statusBadgeRejected
                    : s.statusBadgePending,
                ]}>
                  <Text style={[
                    s.statusBadgeText,
                    status === 'Approved'
                      ? s.statusBadgeTextApproved
                      : status === 'Rejected'
                      ? s.statusBadgeTextRejected
                      : s.statusBadgeTextPending,
                  ]}>
                    {status}
                  </Text>
                </View>
              </View>

              <View style={s.metaRow}>
                <View style={s.metaItem}>
                  <Calendar size={14} color={theme.textMuted} />
                  <Text style={s.metaText}>
                    Joined {joinedAt ? new Date(joinedAt).toLocaleDateString() : 'Unknown'}
                  </Text>
                </View>
              </View>

              {status === 'Pending' && recruiterUser?._id && (
                <View style={s.actionRow}>
                  <TouchableOpacity
                    style={[s.actionButton, s.approveButton]}
                    disabled={isProcessing}
                    onPress={() => handleApprove(recruiterUser._id, recruiterUser.name || 'this recruiter')}
                  >
                    {isProcessing ? <ActivityIndicator size="small" color="#10b981" /> : <CheckCircle size={16} color="#10b981" />}
                    <Text style={[s.actionButtonText, s.approveButtonText]}>
                      {isProcessing ? 'Updating...' : 'Approve'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.actionButton, s.rejectButton]}
                    disabled={isProcessing}
                    onPress={() => handleReject(recruiterUser._id, recruiterUser.name || 'this recruiter')}
                  >
                    <XCircle size={16} color={theme.error} />
                    <Text style={[s.actionButtonText, s.rejectButtonText]}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
            );
          })
        )}
      </ScrollView>
    </AdminRoute>
  );
}
