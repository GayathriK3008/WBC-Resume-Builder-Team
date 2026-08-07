import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { RecruiterRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { FileText, User, MapPin, Calendar, Clock, CheckCircle, XCircle, MoreVertical, ArrowRight } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

const statusConfig = {
  pending: { color: '#f59e0b', icon: Clock, label: 'Pending' },
  reviewed: { color: '#3b82f6', icon: FileText, label: 'Reviewed' },
  shortlisted: { color: '#10b981', icon: CheckCircle, label: 'Shortlisted' },
  interview: { color: '#8b5cf6', icon: Calendar, label: 'Interview' },
  offered: { color: '#10b981', icon: CheckCircle, label: 'Offered' },
  rejected: { color: '#ef4444', icon: XCircle, label: 'Rejected' },
  withdrawn: { color: '#6b7280', icon: XCircle, label: 'Withdrawn' },
  hired: { color: '#10b981', icon: CheckCircle, label: 'Hired' },
};

export default function RecruiterApplicationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { jobId } = useLocalSearchParams();
  const { user } = useAuthStore();
  const { jobApplications, getJobApplications, getRecruiterApplications, updateApplicationStatus, loading } = useRecruiterStore();
  const { canUpdateApplicationStatus } = usePermissions();

  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      if (jobId) {
        getJobApplications(jobId, selectedStatus !== 'all' ? { status: selectedStatus } : {});
      } else {
        getRecruiterApplications(selectedStatus !== 'all' ? { status: selectedStatus } : {});
      }
    }, [selectedStatus, jobId])
  );

  // Define valid status transitions
  const getValidTransitions = (currentStatus) => {
    const transitions = {
      pending: [
        { status: 'reviewed', label: 'Mark as Reviewed', positive: true },
        { status: 'rejected', label: 'Reject', positive: false },
      ],
      reviewed: [
        { status: 'shortlisted', label: 'Shortlist', positive: true },
        { status: 'interview', label: 'Schedule Interview', positive: true },
        { status: 'rejected', label: 'Reject', positive: false },
      ],
      shortlisted: [
        { status: 'interview', label: 'Schedule Interview', positive: true },
        { status: 'offered', label: 'Make Offer', positive: true },
        { status: 'rejected', label: 'Reject', positive: false },
      ],
      interview: [
        { status: 'offered', label: 'Make Offer', positive: true },
        { status: 'shortlisted', label: 'Shortlist Again', positive: true },
        { status: 'rejected', label: 'Reject', positive: false },
      ],
      offered: [
        { status: 'hired', label: 'Mark as Hired', positive: true },
        { status: 'rejected', label: 'Reject', positive: false },
      ],
      rejected: [],
      withdrawn: [],
      hired: [],
    };
    return transitions[currentStatus] || [];
  };

  const handleStatusUpdate = (application) => {
    setSelectedApplication(application);
    setShowStatusModal(true);
  };

  const updateStatus = async (newStatus) => {
    if (!selectedApplication) return;
    
    const result = await updateApplicationStatus(selectedApplication._id, newStatus);
    if (result.success) {
      showAlert('Success', `Status updated to ${newStatus}`);
      setShowStatusModal(false);
      setSelectedApplication(null);
    } else {
      showAlert('Error', result.error || 'Failed to update status');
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
    jobMeta: {
      flexDirection: 'row',
      gap: 12,
    },
    jobMetaText: {
      fontSize: 11,
      color: theme.textMuted,
    },
    skillsSection: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginBottom: 12,
    },
    skillTag: {
      backgroundColor: theme.primary + '15',
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    skillText: {
      fontSize: 10,
      color: theme.primary,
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
    viewResumeButton: {
      backgroundColor: theme.secondary + '15',
    },
    viewResumeButtonText: {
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
    // Status Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingBottom: 34,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    modalClose: {
      fontSize: 16,
      color: theme.secondary,
      fontWeight: '600',
    },
    modalApplicantInfo: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    modalApplicantName: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    modalCurrentStatus: {
      fontSize: 13,
      color: theme.textMuted,
    },
    modalSection: {
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    modalSectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    statusOption: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 16,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    statusOptionPositive: {
      borderColor: '#10b98140',
    },
    statusOptionNegative: {
      borderColor: '#ef444440',
    },
    statusOptionIcon: {
      marginRight: 12,
    },
    statusOptionInfo: {
      flex: 1,
    },
    statusOptionLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    statusOptionDesc: {
      fontSize: 12,
      color: theme.textMuted,
    },
    noTransitionsText: {
      fontSize: 14,
      color: theme.textMuted,
      textAlign: 'center',
      paddingVertical: 24,
    },
  });

  const statusFilters = ['all', 'pending', 'shortlisted', 'interview', 'offered', 'rejected'];

  return (
    <>
    <RecruiterRoute>
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.headerTitle}>
          {jobId ? 'Job Applications' : 'All Applications'}
        </Text>
        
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
      ) : jobApplications.length === 0 ? (
        <View style={s.emptyContainer}>
          <FileText size={48} color={theme.textMuted} style={s.emptyIcon} />
          <Text style={s.emptyTitle}>No Applications Found</Text>
          <Text style={s.emptySubtitle}>
            {selectedStatus === 'all' 
              ? 'No applications received yet'
              : `No ${selectedStatus} applications found`}
          </Text>
        </View>
      ) : (
        jobApplications.map(application => {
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
                    <Text style={s.applicantName}>{application.applicantName}</Text>
                    <Text style={s.applicantEmail}>{application.applicantEmail}</Text>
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
                <Text style={s.jobTitle} numberOfLines={1}>{application.jobTitle}</Text>
                <View style={s.jobMeta}>
                  <Text style={s.jobMetaText}>
                    Applied {new Date(application.appliedAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              {application.applicantId?.jobSeekerProfile?.skills && (
                <View style={s.skillsSection}>
                  {application.applicantId.jobSeekerProfile.skills.slice(0, 4).map((skill, index) => (
                    <View key={index} style={s.skillTag}>
                      <Text style={s.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={s.actionRow}>
                <TouchableOpacity
                  style={[s.actionButton, s.viewResumeButton]}
                  onPress={() => router.push(`/resume/view/${application._id}`)}
                >
                  <FileText size={14} color={theme.secondary} />
                  <Text style={[s.actionButtonText, s.viewResumeButtonText]}>View Resume</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.actionButton}
                  onPress={() => handleStatusUpdate(application)}
                >
                  <ArrowRight size={14} color={theme.textSecondary} />
                  <Text style={s.actionButtonText}>Update Status</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
    </RecruiterRoute>

    {/* Status Update Modal */}
    <Modal
      visible={showStatusModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowStatusModal(false)}
    >
      <TouchableOpacity 
        style={s.modalOverlay} 
        activeOpacity={1} 
        onPress={() => setShowStatusModal(false)}
      >
        <View style={s.modalContent} onStartShouldSetResponder={() => true}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Update Status</Text>
            <TouchableOpacity onPress={() => setShowStatusModal(false)}>
              <Text style={s.modalClose}>Cancel</Text>
            </TouchableOpacity>
          </View>

          {selectedApplication && (
            <>
              <View style={s.modalApplicantInfo}>
                <Text style={s.modalApplicantName}>{selectedApplication.applicantName}</Text>
                <Text style={s.modalCurrentStatus}>
                  Current Status: {statusConfig[selectedApplication.status]?.label || selectedApplication.status}
                </Text>
              </View>

              <View style={s.modalSection}>
                <Text style={s.modalSectionTitle}>Move to</Text>
                {getValidTransitions(selectedApplication.status).length === 0 ? (
                  <Text style={s.noTransitionsText}>
                    No status transitions available for {selectedApplication.status} applications.
                  </Text>
                ) : (
                  getValidTransitions(selectedApplication.status).map((transition) => (
                    <TouchableOpacity
                      key={transition.status}
                      style={[
                        s.statusOption,
                        transition.positive ? s.statusOptionPositive : s.statusOptionNegative,
                      ]}
                      onPress={() => updateStatus(transition.status)}
                    >
                      {transition.positive ? (
                        <CheckCircle size={20} color="#10b981" style={s.statusOptionIcon} />
                      ) : (
                        <XCircle size={20} color="#ef4444" style={s.statusOptionIcon} />
                      )}
                      <View style={s.statusOptionInfo}>
                        <Text style={s.statusOptionLabel}>{transition.label}</Text>
                        <Text style={s.statusOptionDesc}>
                          {transition.positive ? 'Positive move' : 'Negative move'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            </>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
    </>
  );
}