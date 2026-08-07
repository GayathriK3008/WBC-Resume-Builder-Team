import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { AdminRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { Users, Search, Filter, CheckCircle, XCircle, Shield, MoreVertical, User, Mail, Calendar } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import api from '../../src/services/api';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function AdminUsersScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { canManageUsers } = usePermissions();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    if (canManageUsers()) {
      loadUsers();
    }
  }, [searchQuery, roleFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (searchQuery) params.search = searchQuery;
      if (roleFilter !== 'all') params.role = roleFilter;

      const response = await api.get('/api/admin/users', { params });
      setUsers(response.data.users);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRecruiter = async (userId: string, userName: string) => {
    try {
      await api.put(`/api/admin/recruiters/${userId}/approve`);
      showAlert('Success', `${userName} has been approved as a recruiter`);
      loadUsers();
    } catch (error) {
      showAlert('Error', 'Failed to approve recruiter');
    }
  };

  const handleRejectRecruiter = async (userId: string, userName: string) => {
    try {
      await api.put(`/api/admin/recruiters/${userId}/reject`);
      showAlert('Success', `${userName} has been rejected`);
      loadUsers();
    } catch (error) {
      showAlert('Error', 'Failed to reject recruiter');
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    showAlert('Delete User', `Are you sure you want to delete ${userName}? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/api/admin/users/${userId}`);
            showAlert('Success', 'User deleted successfully');
            loadUsers();
          } catch (error) {
            showAlert('Error', 'Failed to delete user');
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
    searchSection: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 16,
    },
    searchInput: {
      flex: 1,
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: theme.textPrimary,
      fontSize: 14,
    },
    filterButton: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 16,
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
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
    userCard: {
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
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.surfaceLight,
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
    roleBadge: {
      backgroundColor: '#f3f4f6',
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    roleBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    roleBadgeAdmin: {
      backgroundColor: theme.error + '20',
    },
    roleBadgeAdminText: {
      color: theme.error,
    },
    roleBadgeRecruiter: {
      backgroundColor: theme.secondary + '20',
    },
    roleBadgeRecruiterText: {
      color: theme.secondary,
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
    statusBadge: {
      backgroundColor: theme.warning + '20',
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
      alignSelf: 'flex-start',
    },
    statusBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.warning,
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
    approveButton: {
      backgroundColor: theme.secondary + '15',
    },
    approveButtonText: {
      color: theme.secondary,
    },
    rejectButton: {
      backgroundColor: theme.error + '15',
    },
    rejectButtonText: {
      color: theme.error,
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

  const roleFilters = ['all', 'job_seeker', 'recruiter', 'admin'];

  return (
    <AdminRoute>
      <KeyboardAvoidingWrapper style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>User Management</Text>
          
          {/* Search */}
          <View style={s.searchSection}>
            <TextInput
              style={s.searchInput}
              placeholder="Search users..."
              placeholderTextColor={theme.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={Keyboard.dismiss}
              returnKeyType="search"
            />
            <TouchableOpacity style={s.filterButton}>
              <Filter size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Role Filters */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
            {roleFilters.map(role => (
              <TouchableOpacity
                key={role}
                style={[s.filterChip, roleFilter === role && s.filterChipActive]}
                onPress={() => setRoleFilter(role)}
              >
                <Text style={[s.filterChipText, roleFilter === role && s.filterChipTextActive]}>
                  {role.charAt(0).toUpperCase() + role.slice(1).replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Users List */}
        {loading ? (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color={theme.secondary} />
          </View>
        ) : users.length === 0 ? (
          <View style={s.emptyContainer}>
            <Users size={48} color={theme.textMuted} style={s.emptyIcon} />
            <Text style={s.emptyTitle}>No Users Found</Text>
            <Text style={s.emptySubtitle}>
              {searchQuery || roleFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'No users registered yet'}
            </Text>
          </View>
        ) : (
          users.map((userItem: any) => (
            <View key={userItem._id} style={s.userCard}>
              <View style={s.cardHeader}>
                <View style={s.userInfo}>
                  <View style={s.userAvatar}>
                    <User size={20} color={theme.textSecondary} />
                  </View>
                  <View>
                    <Text style={s.userName}>{userItem.name}</Text>
                    <Text style={s.userEmail}>{userItem.email}</Text>
                  </View>
                </View>
                <View style={[
                  s.roleBadge,
                  userItem.role === 'admin' ? s.roleBadgeAdmin :
                  userItem.role === 'recruiter' ? s.roleBadgeRecruiter : {}
                ]}>
                  <Text style={[
                    s.roleBadgeText,
                    userItem.role === 'admin' ? s.roleBadgeAdminText :
                    userItem.role === 'recruiter' ? s.roleBadgeRecruiterText : {}
                  ]}>
                    {userItem.role.replace('_', ' ')}
                  </Text>
                </View>
              </View>

              <View style={s.metaRow}>
                <View style={s.metaItem}>
                  <Calendar size={14} color={theme.textMuted} />
                  <Text style={s.metaText}>
                    Joined {new Date(userItem.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                {userItem.role === 'recruiter' && !userItem.isRecruiterApproved && (
                  <View style={s.statusBadge}>
                    <Text style={s.statusBadgeText}>Pending Approval</Text>
                  </View>
                )}
              </View>

              {userItem.role === 'recruiter' && !userItem.isRecruiterApproved && (
                <View style={s.actionRow}>
                  <TouchableOpacity
                    style={[s.actionButton, s.approveButton]}
                    onPress={() => handleApproveRecruiter(userItem._id, userItem.name)}
                  >
                    <CheckCircle size={14} color={theme.secondary} />
                    <Text style={[s.actionButtonText, s.approveButtonText]}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.actionButton, s.rejectButton]}
                    onPress={() => handleRejectRecruiter(userItem._id, userItem.name)}
                  >
                    <XCircle size={14} color={theme.error} />
                    <Text style={[s.actionButtonText, s.rejectButtonText]}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}

              {userItem._id !== user?._id && (
                <View style={s.actionRow}>
                  <TouchableOpacity
                    style={[s.actionButton, s.deleteButton]}
                    onPress={() => handleDeleteUser(userItem._id, userItem.name)}
                  >
                    <XCircle size={14} color={theme.error} />
                    <Text style={[s.actionButtonText, s.deleteButtonText]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </KeyboardAvoidingWrapper>
    </AdminRoute>
  );
}