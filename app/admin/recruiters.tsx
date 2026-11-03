import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { AdminRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { Users, Search, CheckCircle, XCircle, Shield, User, Mail, Calendar, Clock } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import api from '../../src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function AdminRecruitersScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { canManageUsers } = usePermissions();

  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('pending');

  const loadRecruiters = useCallback(async () => {
    try {
      const response = await api.get('/api/admin/recruiters', {
        params: { status: filter },
      });
      setRecruiters(response.data.recruiters);
    } catch (error) {
      console.error('Failed to load recruiters:', error);
      showAlert('Error', 'Failed to load recruiters');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      if (canManageUsers()) {
        loadRecruiters();
      }
    }, [loadRecruiters])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadRecruiters();
  }, [loadRecruiters]);

  const handleApprove = async (userId: string, userName: string) => {
    showAlert('Approve Recruiter', `Are you sure you want to approve ${userName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        style: 'default',
        onPress: async () => {
          try {
            await api.put(`/api/admin/recruiters/${userId}/approve`);
            showAlert('Success', `${userName} has been approved as a recruiter`);
            loadRecruiters();
          } catch (error) {
            showAlert('Error', 'Failed to approve recruiter');
          }
        }
      }
    ]);
  };

  const handleReject = async (userId: string, userName: string) => {
    showAlert('Reject Recruiter', `Are you sure you want to reject ${userName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.put(`/api/admin/recruiters/${userId}/reject`);
            showAlert('Success', `${userName} has been rejected`);
            loadRecruiters();
          } catch (error) {
            showAlert('Error', 'Failed to reject recruiter');
          }
        }
      }
    ]);
  };

  const filters = [
    { key: 'pending', label: 'Pending', icon: Clock },
    { key: 'approved', label: 'Approved', icon: CheckCircle },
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
      alignItems: 'center',
      marginBottom: 12,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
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
                : 'No recruiters registered yet'}
            </Text>
          </View>
        ) : (
          recruiters.map((profile: any) => {
            const recruiterUser = profile.user || {};
            const company = profile.companyId || {};
            return (
            <View key={profile._id} style={s.recruiterCard}>
              <View style={s.cardHeader}>
                <View style={s.userInfo}>
                  <View style={s.userAvatar}>
                    <User size={24} color={theme.secondary} />
                  </View>
                  <View>
                    <Text style={s.userName}>{recruiterUser.name || 'Unknown'}</Text>
                    <Text style={s.userEmail}>{recruiterUser.email || ''}</Text>
                    {company.name ? <Text style={s.userEmail}>{company.name}</Text> : null}
                  </View>
                </View>
                <View style={[
                  s.statusBadge,
                  profile.isApproved ? s.statusBadgeApproved : s.statusBadgePending,
                ]}>
                  <Text style={[
                    s.statusBadgeText,
                    profile.isApproved ? s.statusBadgeTextApproved : s.statusBadgeTextPending,
                  ]}>
                    {profile.isApproved ? 'Approved' : 'Pending'}
                  </Text>
                </View>
              </View>

              <View style={s.metaRow}>
                <View style={s.metaItem}>
                  <Calendar size={14} color={theme.textMuted} />
                  <Text style={s.metaText}>
                    Joined {new Date(recruiterUser.createdAt || profile.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              {!profile.isApproved && (
                <View style={s.actionRow}>
                  <TouchableOpacity
                    style={[s.actionButton, s.approveButton]}
                    onPress={() => handleApprove(profile._id, recruiterUser.name || 'this recruiter')}
                  >
                    <CheckCircle size={16} color="#10b981" />
                    <Text style={[s.actionButtonText, s.approveButtonText]}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.actionButton, s.rejectButton]}
                    onPress={() => handleReject(profile._id, recruiterUser.name || 'this recruiter')}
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
