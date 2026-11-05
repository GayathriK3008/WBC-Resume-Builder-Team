import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Modal, TextInput } from 'react-native';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { RecruiterRoute } from '../../components/ProtectedRoute';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle, Clock, FileText, RefreshCw, User, XCircle, GitCompare, Mail, Sparkles, Plus, Trash2, Edit2 } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import { getCandidateMatch, getOutreachTemplate } from '../../src/utils/recruiterInsights';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

const normalizeApplicationStatus = (status?: string) => {
  const value = String(status || 'pending').trim().toLowerCase();
  if (['under review', 'under_review', 'review'].includes(value)) return 'reviewed';
  if (['interview scheduled', 'interview_scheduled', 'scheduled interview'].includes(value)) return 'interview';
  if (['selected', 'offer accepted', 'offer'].includes(value)) return 'offered';
  return value;
};

const getStatusLabel = (status?: string) => {
  const normalized = normalizeApplicationStatus(status);

  const labels: Record<string, string> = {
    pending: 'Pending',
    reviewed: 'Under Review',
    shortlisted: 'Shortlisted',
    interview: 'Interview Scheduled',
    offered: 'Selected',
    rejected: 'Rejected',
    withdrawn: 'Withdrawn',
    hired: 'Hired',
  };

  return labels[normalized] || String(status || 'Pending');
};

const formatAppliedDate = (value?: string) => {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString();
};

const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
  pending: { color: '#f59e0b', icon: Clock, label: 'Pending' },
  reviewed: { color: '#3b82f6', icon: FileText, label: 'Under Review' },
  shortlisted: { color: '#10b981', icon: CheckCircle, label: 'Shortlisted' },
  interview: { color: '#8b5cf6', icon: Calendar, label: 'Interview Scheduled' },
  offered: { color: '#10b981', icon: CheckCircle, label: 'Selected' },
  rejected: { color: '#ef4444', icon: XCircle, label: 'Rejected' },
  withdrawn: { color: '#6b7280', icon: XCircle, label: 'Withdrawn' },
  hired: { color: '#10b981', icon: CheckCircle, label: 'Hired' },
};

export default function RecruiterApplicationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const params = useLocalSearchParams<{ jobId?: string | string[]; status?: string | string[] }>();
  const jobId = Array.isArray(params.jobId) ? params.jobId[0] : params.jobId;
  const initialStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const {
    jobApplications,
    getJobApplications,
    getRecruiterApplications,
    updateApplicationStatus,
    getRecruiterPipeline,
    compareApplications,
    getJobMatches,
    getCommunicationTemplates,
    sendRecruiterCommunication,
    createCommunicationTemplate,
    updateCommunicationTemplate,
    deleteCommunicationTemplate,
    scheduleInterview,
    loading,
  } = useRecruiterStore();
  const { canUpdateApplicationStatus } = usePermissions();

  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus || 'all');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalApplications, setTotalApplications] = useState(0);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<any | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pipelineSummary, setPipelineSummary] = useState<Record<string, number>>({});
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [comparisonApplications, setComparisonApplications] = useState<any[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [messageApplication, setMessageApplication] = useState<any | null>(null);
  const [messageTemplates, setMessageTemplates] = useState<any[]>([]);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [templateForm, setTemplateForm] = useState({ name: '', subject: '', body: '' });
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [sortByMatch, setSortByMatch] = useState(false);
  const [bestMatches, setBestMatches] = useState<any[]>([]);
  const [bestMatchesError, setBestMatchesError] = useState<string | null>(null);
  const [showBestMatches, setShowBestMatches] = useState(false);
  const [interviewApplication, setInterviewApplication] = useState<any | null>(null);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [schedulingInterview, setSchedulingInterview] = useState(false);
  const [interviewForm, setInterviewForm] = useState({
    dateTime: '',
    duration: '30',
    type: 'video',
    location: '',
    meetingLink: '',
  });

  const loadApplications = React.useCallback(async (page = currentPage) => {
    const filters = {
      ...(selectedStatus !== 'all' ? { status: selectedStatus } : {}),
      ...(appliedSearch ? { search: appliedSearch } : {}),
      page,
      limit: 10,
    };
    const [result, pipelineResult] = await Promise.all([
      jobId ? getJobApplications(jobId, filters) : getRecruiterApplications(filters),
      getRecruiterPipeline(jobId ? { jobId } : {}),
    ]);
    setLoadError(result.success ? null : result.error || 'Unable to load applications');
    if (result.success) {
      setCurrentPage(result.page || page);
      setTotalPages(result.pages || 1);
      setTotalApplications(result.total || 0);
    }
    setPipelineSummary(pipelineResult.success
      ? { ...(pipelineResult.stages || {}), total: pipelineResult.total || 0 }
      : {});
    setPipelineError(pipelineResult.success ? null : pipelineResult.error || 'Unable to load pipeline counts');
  }, [selectedStatus, appliedSearch, currentPage, jobId, getJobApplications, getRecruiterApplications, getRecruiterPipeline]);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setAppliedSearch(searchInput.trim());
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  useFocusEffect(React.useCallback(() => {
    loadApplications();
  }, [loadApplications]));

  // Define valid status transitions
  const getValidTransitions = (currentStatus: string) => {
    const transitions: Record<string, Array<{ status: string; label: string; positive: boolean }>> = {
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
    return transitions[normalizeApplicationStatus(currentStatus)] || [];
  };

  const handleStatusUpdate = (application: any) => {
    setSelectedApplication(application);
    setStatusNote('');
    setShowStatusModal(true);
  };

  const toggleCompare = (applicationId: string) => {
    setCompareIds((current) => {
      if (current.includes(applicationId)) return current.filter((id) => id !== applicationId);
      if (current.length >= 3) {
        showAlert('Compare up to 3', 'Remove a candidate before adding another to the comparison.');
        return current;
      }
      return [...current, applicationId];
    });
  };

  const handleCompare = async () => {
    if (compareIds.length < 2) {
      showAlert('Select candidates', 'Choose at least two candidates to compare.');
      return;
    }

    setComparing(true);
    const result = await compareApplications(compareIds);
    setComparing(false);
    if (!result.success) {
      showAlert('Comparison unavailable', result.error || 'Unable to compare candidates.');
      return;
    }
    setComparisonApplications(result.applications);
    setShowCompareModal(true);
  };

  const openCommunication = async (application: any) => {
    setMessageApplication(application);
    setMessageError(null);
    const result = await getCommunicationTemplates();
    const builtInTemplates = ['interview', 'shortlisted', 'rejected', 'offered', 'default'].map((status) => {
      const template = getOutreachTemplate(
        status,
        application.applicantName || application.applicantId?.name || 'Candidate',
        application.jobTitle || application.jobId?.title || 'the role'
      );
      return { _id: status, status, ...template };
    });
    setMessageTemplates(result.success && result.templates.length ? result.templates : builtInTemplates);
    setMessageError(result.success ? null : result.error || 'Saved templates could not be loaded. Built-in templates are available.');
    setShowMessageModal(true);
  };

  const sendTemplate = async (template: any) => {
    if (!messageApplication?._id) return;
    const isBuiltIn = ['interview', 'shortlisted', 'rejected', 'offered', 'default'].includes(template._id);
    setSendingMessage(true);
    const result = await sendRecruiterCommunication({
      applicationId: messageApplication._id,
      ...(isBuiltIn ? { subject: template.subject, body: template.body } : { templateId: template._id }),
    });
    setSendingMessage(false);
    if (!result.success) {
      showAlert('Message not sent', result.error || 'Unable to send the message.');
      return;
    }
    setShowMessageModal(false);
    showAlert('Message sent', `Your message to ${messageApplication.applicantName || 'the candidate'} was sent.`);
  };

  const loadBestMatches = async () => {
    if (!jobId) return;
    setBestMatchesError(null);
    const result = await getJobMatches(jobId, { limit: 50 });
    if (!result.success) {
      setBestMatchesError(result.error || 'Unable to load candidate matches.');
      showAlert('Matches unavailable', result.error || 'Unable to load candidate matches.');
      return;
    }
    const matchedApplications = result.matches.map((match: any) => ({
      ...(match.application || match),
      matchScore: match.score,
      matchedSkills: match.matchedSkills,
      missingSkills: match.missingSkills,
    })).filter((application: any) => (
      selectedStatus === 'all' || normalizeApplicationStatus(application.status) === normalizeApplicationStatus(selectedStatus)
    ));
    setShowBestMatches(true);
    setSortByMatch(true);
  };

  const saveTemplate = async () => {
    if (!templateForm.name.trim() || !templateForm.subject.trim() || !templateForm.body.trim()) {
      showAlert('Template details required', 'Enter a name, subject, and message body.');
      return;
    }

    setSavingTemplate(true);
    const result = editingTemplateId
      ? await updateCommunicationTemplate(editingTemplateId, templateForm)
      : await createCommunicationTemplate(templateForm);
    setSavingTemplate(false);
    if (!result.success) {
      showAlert(editingTemplateId ? 'Template not updated' : 'Template not saved', result.error || 'Unable to save this template.');
      return;
    }
    setMessageTemplates((current) => editingTemplateId
      ? current.map((item) => item._id === editingTemplateId ? result.template : item)
      : [result.template, ...current]);
    setTemplateForm({ name: '', subject: '', body: '' });
    setEditingTemplateId(null);
    setShowTemplateForm(false);
  };

  const openTemplateForm = (template?: any) => {
    setEditingTemplateId(template?._id || null);
    setTemplateForm(template
      ? { name: template.name || '', subject: template.subject || '', body: template.body || '' }
      : { name: '', subject: '', body: '' });
    setShowTemplateForm(true);
  };

  const removeTemplate = (template: any) => {
    if (!template._id || ['interview', 'shortlisted', 'rejected', 'offered', 'default'].includes(template._id)) return;
    showAlert('Delete message template?', 'This template will be removed from your saved messages.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const result = await deleteCommunicationTemplate(template._id);
          if (!result.success) {
            showAlert('Template not deleted', result.error || 'Unable to delete this template.');
            return;
          }
          setMessageTemplates((current) => current.filter((item) => item._id !== template._id));
        },
      },
    ]);
  };

  const updateStatus = async (newStatus: string) => {
    if (!selectedApplication) return;

    const result = await updateApplicationStatus(selectedApplication._id, newStatus, statusNote.trim());
    if (result.success) {
      const friendlyLabel = getStatusLabel(newStatus);
      showAlert('Success', `Status updated to ${friendlyLabel}`);
      setShowStatusModal(false);
      setSelectedApplication(null);
      setStatusNote('');
      await loadApplications();
    } else {
      showAlert('Error', result.error || 'Failed to update status');
    }
  };

  const openInterviewScheduler = (application: any) => {
    setInterviewApplication(application);
    setInterviewForm({ dateTime: '', duration: '30', type: 'video', location: '', meetingLink: '' });
    setShowInterviewModal(true);
  };

  const submitInterviewSchedule = async () => {
    if (!interviewApplication?._id) return;
    const scheduledDate = new Date(interviewForm.dateTime);
    const duration = Number(interviewForm.duration);
    if (Number.isNaN(scheduledDate.getTime()) || scheduledDate <= new Date()) {
      showAlert('Invalid interview time', 'Choose a future date and time.');
      return;
    }
    if (!Number.isInteger(duration) || duration < 15 || duration > 480) {
      showAlert('Invalid duration', 'Interview duration must be between 15 and 480 minutes.');
      return;
    }
    if (interviewForm.type === 'video' && !interviewForm.meetingLink.trim()) {
      showAlert('Meeting link required', 'Add a meeting link for a video interview.');
      return;
    }
    if (interviewForm.type === 'onsite' && !interviewForm.location.trim()) {
      showAlert('Location required', 'Add the interview location for an onsite interview.');
      return;
    }

    setSchedulingInterview(true);
    const result = await scheduleInterview({
      applicationId: interviewApplication._id,
      scheduledDate: scheduledDate.toISOString(),
      duration,
      type: interviewForm.type,
      location: interviewForm.location.trim(),
      meetingLink: interviewForm.meetingLink.trim(),
    });
    setSchedulingInterview(false);
    if (!result.success) {
      showAlert('Interview not scheduled', result.error || 'Unable to schedule the interview.');
      return;
    }

    setShowInterviewModal(false);
    showAlert('Interview scheduled', 'The interview is now added to your recruiting schedule.');
    await loadApplications();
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
      flex: 1,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
    },
    backButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    filterRow: {
      marginBottom: 16,
    },
    searchInput: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      color: theme.textPrimary,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 12,
      fontSize: 14,
    },
    paginationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginHorizontal: 24,
      marginBottom: 20,
    },
    paginationButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    paginationButtonDisabled: {
      opacity: 0.45,
    },
    paginationText: {
      color: theme.textSecondary,
      fontSize: 12,
      fontWeight: '600',
    },
    paginationSummary: {
      color: theme.textMuted,
      fontSize: 12,
    },
    latestNote: {
      color: theme.textMuted,
      fontSize: 12,
      lineHeight: 17,
      marginBottom: 12,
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
      minWidth: 0,
      marginRight: 8,
    },
    applicantText: {
      flex: 1,
      minWidth: 0,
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
      flexShrink: 1,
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
      flexWrap: 'wrap',
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
      paddingTop: 12,
      gap: 8,
    },
    actionButton: {
      flexGrow: 1,
      flexBasis: '40%',
      minWidth: 112,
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
    toolbar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    toolbarButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: theme.cardBg,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 12,
      paddingVertical: 9,
    },
    toolbarButtonActive: {
      borderColor: theme.secondary,
      backgroundColor: theme.secondary + '15',
    },
    toolbarButtonText: {
      color: theme.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    compareCount: {
      color: theme.secondary,
      fontSize: 12,
      fontWeight: '800',
    },
    pipelineSummary: {
      color: theme.textMuted,
      fontSize: 12,
      marginBottom: 10,
    },
    pipelineError: {
      color: theme.error,
      fontSize: 12,
      marginBottom: 10,
    },
    matchBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 5,
      borderRadius: 8,
      paddingHorizontal: 9,
      paddingVertical: 5,
      marginBottom: 10,
      backgroundColor: theme.primary + '15',
    },
    matchBadgeText: {
      color: theme.primary,
      fontSize: 11,
      fontWeight: '700',
    },
    matchReason: {
      color: theme.textMuted,
      fontSize: 11,
      marginBottom: 10,
    },
    compareDetails: {
      flex: 1,
      padding: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    compareName: {
      color: theme.textPrimary,
      fontWeight: '700',
      fontSize: 15,
      marginBottom: 4,
    },
    compareMeta: {
      color: theme.textSecondary,
      fontSize: 12,
      marginBottom: 6,
    },
    compareSkill: {
      color: theme.textMuted,
      fontSize: 12,
      lineHeight: 18,
    },
    messageTemplate: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 14,
      marginHorizontal: 20,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    messageTemplateTitle: {
      color: theme.textPrimary,
      fontWeight: '700',
      marginBottom: 4,
    },
    messageTemplateSubject: {
      color: theme.textSecondary,
      fontSize: 12,
      marginBottom: 6,
    },
    messageTemplateBody: {
      color: theme.textMuted,
      fontSize: 12,
      lineHeight: 17,
    },
    templateCreateButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 7,
      backgroundColor: theme.surfaceLight,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 9,
      marginHorizontal: 20,
      marginTop: 12,
    },
    templateInput: {
      backgroundColor: theme.surfaceLight,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      color: theme.textPrimary,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 20,
      marginBottom: 10,
    },
    templateSaveButton: {
      alignItems: 'center',
      backgroundColor: theme.secondary,
      borderRadius: 10,
      padding: 12,
      marginHorizontal: 20,
      marginBottom: 16,
    },
    templateSaveText: { color: '#fff', fontWeight: '700' },
    stageTrack: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
      gap: 3,
    },
    stageItem: {
      flex: 1,
      alignItems: 'center',
    },
    stageDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      marginBottom: 4,
    },
    stageName: {
      color: theme.textMuted,
      fontSize: 9,
      textAlign: 'center',
    },
    interviewInput: {
      backgroundColor: theme.surfaceLight,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      color: theme.textPrimary,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 20,
      marginBottom: 10,
    },
    interviewTypeRow: {
      flexDirection: 'row',
      gap: 8,
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    interviewTypeOption: {
      minWidth: 78,
      alignItems: 'center',
      paddingVertical: 9,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
    },
    interviewTypeOptionActive: {
      borderColor: theme.secondary,
      backgroundColor: theme.secondary + '15',
    },
    interviewTypeText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      textTransform: 'capitalize',
    },
    interviewSubmitButton: {
      alignItems: 'center',
      backgroundColor: theme.secondary,
      borderRadius: 10,
      padding: 12,
      marginHorizontal: 20,
      marginBottom: 16,
    },
    interviewSubmitText: { color: '#fff', fontWeight: '700' },
  });

  const statusFilters = ['all', 'pending', 'reviewed', 'shortlisted', 'interview', 'offered', 'rejected', 'hired', 'withdrawn'];
  const visibleApplications = showBestMatches
    ? bestMatches.filter((application: any) => (
      selectedStatus === 'all' || normalizeApplicationStatus(application.status) === normalizeApplicationStatus(selectedStatus)
    ))
    : jobApplications;
  const applicationsToRender = sortByMatch
    ? [...visibleApplications].sort((a: any, b: any) => {
      const scoreA = a.matchScore ?? getCandidateMatch(a).score ?? -1;
      const scoreB = b.matchScore ?? getCandidateMatch(b).score ?? -1;
      return scoreB - scoreA;
    })
    : visibleApplications;

  return (
    <>
    <RecruiterRoute>
      <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
          <View style={s.headerRow}>
            {jobId ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Back to my jobs"
                style={s.backButton}
                onPress={() => router.replace('/(tabs)/recruiter-jobs')}
              >
                <ArrowLeft size={20} color={theme.textSecondary} />
              </TouchableOpacity>
            ) : null}
            <Text style={s.headerTitle}>{jobId ? 'Job Applications' : 'All Applications'}</Text>
          </View>
        
        {/* Status Filters */}
        <TextInput
          style={s.searchInput}
          value={searchInput}
          onChangeText={setSearchInput}
          placeholder="Search candidates by name, email or job"
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          returnKeyType="search"
          accessibilityLabel="Search candidates by name, email or job"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
          {statusFilters.map(status => (
            <TouchableOpacity
              key={status}
              style={[s.filterChip, selectedStatus === status && s.filterChipActive]}
              onPress={() => {
                setSelectedStatus(status);
                setCurrentPage(1);
              }}
            >
              <Text style={[s.filterChipText, selectedStatus === status && s.filterChipTextActive]}>
                {status === 'all'
                  ? `All (${pipelineSummary.total ?? 0})`
                  : `${getStatusLabel(status)} (${pipelineSummary[status] ?? pipelineSummary[status.replace(/[\s-]+/g, '_')] ?? 0})`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        {pipelineError ? (
          <Text style={s.pipelineError}>{pipelineError}</Text>
        ) : (
          <Text style={s.pipelineSummary}>
            {pipelineSummary.total ?? 0} applicants across your hiring pipeline
          </Text>
        )}
        <View style={s.toolbar}>
          <TouchableOpacity
            style={[s.toolbarButton, sortByMatch && s.toolbarButtonActive]}
            onPress={() => setSortByMatch((value) => !value)}
          >
            <Sparkles size={15} color={theme.primary} />
            <Text style={s.toolbarButtonText}>{sortByMatch ? 'Best match first' : 'Sort by match'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.toolbarButton}
            onPress={() => void handleCompare()}
            disabled={comparing}
          >
            {comparing ? <ActivityIndicator size="small" color={theme.secondary} /> : <GitCompare size={15} color={theme.secondary} />}
            <Text style={s.toolbarButtonText}>Compare</Text>
            <Text style={s.compareCount}>{compareIds.length}/3</Text>
          </TouchableOpacity>
          {jobId ? (
            <TouchableOpacity
              style={[s.toolbarButton, showBestMatches && s.toolbarButtonActive]}
              onPress={() => showBestMatches ? setShowBestMatches(false) : void loadBestMatches()}
            >
              <Sparkles size={15} color={theme.primary} />
              <Text style={s.toolbarButtonText}>{showBestMatches ? 'All candidates' : 'Find matches'}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
        {bestMatchesError ? <Text style={s.pipelineError}>{bestMatchesError}</Text> : null}
      </View>

      {/* Applications List */}
      {loading ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.secondary} />
        </View>
      ) : loadError ? (
        <View style={s.emptyContainer}>
          <Text style={s.errorTitle}>Could not load applications</Text>
          <Text style={s.emptySubtitle}>{loadError}</Text>
          <TouchableOpacity style={s.retryButton} onPress={() => void loadApplications()}>
            <RefreshCw size={16} color={theme.secondary} />
            <Text style={s.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : applicationsToRender.length === 0 ? (
        <View style={s.emptyContainer}>
          <FileText size={48} color={theme.textMuted} style={s.emptyIcon} />
          <Text style={s.emptyTitle}>No Applications Found</Text>
          <Text style={s.emptySubtitle}>
            {showBestMatches
              ? 'No candidate matches were found for this job and stage.'
              : selectedStatus === 'all'
                ? 'No applications received yet'
                : `No ${selectedStatus} applications found`}
          </Text>
        </View>
      ) : (
        applicationsToRender.map((application: any) => {
          const normalizedStatus = normalizeApplicationStatus(application.status);
          const statusInfo = statusConfig[normalizedStatus] || statusConfig.pending;
          const StatusIcon = statusInfo.icon;
          const match = getCandidateMatch(application);
          const score = application.matchScore ?? match.score;
          const matchedSkills = application.matchedSkills || match.matchedSkills;
          const requiredSkillCount = matchedSkills.length + (application.missingSkills || match.missingSkills).length;
          const pipelineStages = ['pending', 'reviewed', 'shortlisted', 'interview', 'offered'];
          const currentStageIndex = normalizedStatus === 'hired'
            ? pipelineStages.length - 1
            : pipelineStages.indexOf(normalizedStatus);
          const isRejected = normalizedStatus === 'rejected' || normalizedStatus === 'withdrawn';
          const applicantName = application.applicantName || application.applicantId?.name || 'Applicant';
          const applicantEmail = application.applicantEmail || application.applicantId?.email || 'No email provided';
          const jobTitle = application.jobTitle || application.jobId?.title || 'Job Posting';
          const appliedAt = formatAppliedDate(application.appliedAt || application.createdAt);
          const latestStatusNote = application.statusHistory?.slice(-1)[0]?.notes;
          const companyId = typeof application.companyId === 'string'
            ? application.companyId
            : application.companyId?._id;
          const canUpdate = !!companyId && canUpdateApplicationStatus(companyId);

          return (
            <View key={application._id} style={s.applicationCard}>
              <View style={s.cardHeader}>
                <View style={s.applicantInfo}>
                  <View style={s.applicantAvatar}>
                    <User size={20} color={theme.textSecondary} />
                  </View>
                  <View style={s.applicantText}>
                    <Text style={s.applicantName} numberOfLines={1}>{applicantName}</Text>
                    <Text style={s.applicantEmail} numberOfLines={1}>{applicantEmail}</Text>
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
                <Text style={s.jobTitle} numberOfLines={1}>{jobTitle}</Text>
                <View style={s.jobMeta}>
                  <Text style={s.jobMetaText}>
                    Applied {appliedAt}
                  </Text>
                </View>
              </View>
              {latestStatusNote ? (
                <Text style={s.latestNote} numberOfLines={2}>Latest recruiter note: {latestStatusNote}</Text>
              ) : null}

              <View style={s.stageTrack}>
                {pipelineStages.map((stage, index) => {
                  const complete = !isRejected && currentStageIndex >= index;
                  return (
                    <View key={stage} style={s.stageItem}>
                      <View style={[s.stageDot, { backgroundColor: complete ? theme.secondary : theme.cardBorder }]} />
                      <Text style={[s.stageName, complete && { color: theme.secondary }]} numberOfLines={1}>
                        {({ pending: 'Applied', reviewed: 'Review', shortlisted: 'Shortlist', interview: 'Interview', offered: 'Selected' } as Record<string, string>)[stage]}
                      </Text>
                    </View>
                  );
                })}
              </View>
              {isRejected ? <Text style={s.matchReason}>This application is {getStatusLabel(normalizedStatus).toLowerCase()}.</Text> : null}

              {score !== null && score !== undefined ? (
                <>
                  <View style={s.matchBadge}>
                    <Sparkles size={13} color={theme.primary} />
                    <Text style={s.matchBadgeText}>{score}% listed-skill match</Text>
                  </View>
                  <Text style={s.matchReason}>
                    Matches {matchedSkills.length} of {requiredSkillCount} listed skills by exact name.
                    {matchedSkills.length ? `\nMatched: ${matchedSkills.join(', ')}` : ''}
                    {(application.missingSkills || match.missingSkills).length
                      ? `\nNot listed on resume: ${(application.missingSkills || match.missingSkills).join(', ')}`
                      : ''}
                  </Text>
                </>
              ) : null}

              {application.applicantId?.jobSeekerProfile?.skills && (
                <View style={s.skillsSection}>
              {(Array.isArray(application.applicantId.jobSeekerProfile.skills) ? application.applicantId.jobSeekerProfile.skills : []).slice(0, 4).map((skill: any, index: number) => (
                    <View key={index} style={s.skillTag}>
                      <Text style={s.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={s.actionRow}>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={[s.actionButton, compareIds.includes(application._id) && s.toolbarButtonActive]}
                  onPress={() => application._id && toggleCompare(application._id)}
                  disabled={!application._id}
                >
                  <GitCompare size={14} color={theme.secondary} />
                  <Text style={s.actionButtonText}>{compareIds.includes(application._id) ? 'Selected' : 'Compare'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  accessibilityRole="button"
                  style={s.actionButton}
                  onPress={() => void openCommunication(application)}
                  disabled={!applicantEmail || applicantEmail === 'No email provided'}
                >
                  <Mail size={14} color={theme.textSecondary} />
                  <Text style={s.actionButtonText}>Message</Text>
                </TouchableOpacity>
                {canUpdate && !['rejected', 'withdrawn', 'hired'].includes(normalizedStatus) ? (
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={s.actionButton}
                    onPress={() => openInterviewScheduler(application)}
                  >
                    <Calendar size={14} color={theme.textSecondary} />
                    <Text style={s.actionButtonText}>Schedule Interview</Text>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  style={[s.actionButton, s.viewResumeButton]}
                  disabled={!application._id}
                  onPress={() => application._id && router.push({ pathname: '/resume/view/[id]', params: { id: application._id } })}
                >
                  <FileText size={14} color={theme.secondary} />
                  <Text style={[s.actionButtonText, s.viewResumeButtonText]}>View Resume</Text>
                </TouchableOpacity>
                {canUpdate ? (
                  <TouchableOpacity
                    accessibilityRole="button"
                    style={s.actionButton}
                    onPress={() => handleStatusUpdate(application)}
                    disabled={loading}
                  >
                    <ArrowRight size={14} color={theme.textSecondary} />
                    <Text style={s.actionButtonText}>Update Status</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          );
        })
      )}
      {!showBestMatches && totalPages > 1 ? (
        <View style={s.paginationRow}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Previous applications page"
            style={[s.paginationButton, currentPage <= 1 && s.paginationButtonDisabled]}
            disabled={currentPage <= 1 || loading}
            onPress={() => void loadApplications(currentPage - 1)}
          >
            <ArrowLeft size={15} color={theme.textSecondary} />
            <Text style={s.paginationText}>Previous</Text>
          </TouchableOpacity>
          <Text style={s.paginationSummary}>
            Page {currentPage} of {totalPages} · {totalApplications} applicants
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Next applications page"
            style={[s.paginationButton, currentPage >= totalPages && s.paginationButtonDisabled]}
            disabled={currentPage >= totalPages || loading}
            onPress={() => void loadApplications(currentPage + 1)}
          >
            <Text style={s.paginationText}>Next</Text>
            <ArrowRight size={15} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      ) : null}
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
                  Current Status: {getStatusLabel(selectedApplication.status)}
                </Text>
              </View>

              <View style={s.modalSection}>
                <Text style={s.modalSectionTitle}>Recruiter note (optional)</Text>
                <TextInput
                  style={s.searchInput}
                  value={statusNote}
                  onChangeText={setStatusNote}
                  placeholder="Add context for this status change"
                  placeholderTextColor={theme.textMuted}
                  multiline
                  maxLength={500}
                  accessibilityLabel="Recruiter note for status change"
                />
                <Text style={[s.paginationSummary, { textAlign: 'right', marginBottom: 12 }]}>
                  {statusNote.length}/500
                </Text>
                <Text style={s.modalSectionTitle}>Move to</Text>
                {getValidTransitions(selectedApplication.status).length === 0 ? (
                  <Text style={s.noTransitionsText}>
                    No status transitions available for {selectedApplication.status} applications.
                  </Text>
                ) : (
                  getValidTransitions(selectedApplication.status).map((transition) => (
                    <TouchableOpacity
                      key={transition.status}
                      disabled={loading}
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

    <Modal
      visible={showCompareModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowCompareModal(false)}
    >
      <TouchableOpacity style={s.modalOverlay} activeOpacity={1} onPress={() => setShowCompareModal(false)}>
        <View style={[s.modalContent, { maxHeight: '85%' }]} onStartShouldSetResponder={() => true}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Candidate Comparison</Text>
            <TouchableOpacity onPress={() => setShowCompareModal(false)}>
              <Text style={s.modalClose}>Close</Text>
            </TouchableOpacity>
          </View>
          <ScrollView>
            {comparisonApplications.map((application: any) => {
              const profile = application.applicantId?.jobSeekerProfile || {};
              const resume = application.resumeId || application.resume || {};
              const skills = profile.skills || resume.skills || [];
              const experience = profile.experience || resume.experience || [];
              const education = profile.education || resume.education || [];
              const name = application.applicantName || application.applicantId?.name || 'Applicant';
              const match = getCandidateMatch(application);
              return (
                <View key={application._id} style={s.compareDetails}>
                  <Text style={s.compareName}>{name}</Text>
                  <Text style={s.compareMeta}>{application.applicantEmail || application.applicantId?.email || 'Email unavailable'}</Text>
                  <Text style={s.compareMeta}>Stage: {getStatusLabel(application.status)}</Text>
                  {match.score !== null && <Text style={s.compareMeta}>Listed-skill match: {match.score}%</Text>}
                  <Text style={s.compareSkill}>Skills: {Array.isArray(skills) ? skills.map((skill: any) => typeof skill === 'string' ? skill : skill?.name || skill?.skill).filter(Boolean).join(', ') || 'Not provided' : 'Not provided'}</Text>
                  <Text style={s.compareSkill}>Experience: {Array.isArray(experience) ? experience.map((item: any) => item?.title || item?.position || item?.company).filter(Boolean).join(', ') || 'Not provided' : 'Not provided'}</Text>
                  <Text style={s.compareSkill}>Education: {Array.isArray(education) ? education.map((item: any) => item?.degree || item?.institution || item?.school).filter(Boolean).join(', ') || 'Not provided' : 'Not provided'}</Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>

    <Modal
      visible={showMessageModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowMessageModal(false)}
    >
      <TouchableOpacity style={s.modalOverlay} activeOpacity={1} onPress={() => setShowMessageModal(false)}>
        <View style={[s.modalContent, { maxHeight: '85%' }]} onStartShouldSetResponder={() => true}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Message Candidate</Text>
            <TouchableOpacity onPress={() => setShowMessageModal(false)}>
              <Text style={s.modalClose}>Close</Text>
            </TouchableOpacity>
          </View>
          {messageError ? (
            <Text style={[s.pipelineError, { paddingHorizontal: 20, paddingTop: 10 }]}>{messageError}</Text>
          ) : null}
          <Text style={[s.modalCurrentStatus, { paddingHorizontal: 20, paddingTop: 12 }]}>
            Choose a reusable message for {messageApplication?.applicantName || 'this candidate'}.
          </Text>
          <TouchableOpacity style={s.templateCreateButton} onPress={() => openTemplateForm()}>
            <Plus size={15} color={theme.secondary} />
            <Text style={s.actionButtonText}>Create reusable template</Text>
          </TouchableOpacity>
          <ScrollView style={{ paddingTop: 12 }}>
            {messageTemplates.map((template: any) => (
              <View key={template._id || template.name || template.subject} style={s.messageTemplate}>
                <TouchableOpacity onPress={() => void sendTemplate(template)} disabled={sendingMessage}>
                  <Text style={s.messageTemplateTitle}>
                    {template.name || getStatusLabel(template.status || 'pending')}
                  </Text>
                  <Text style={s.messageTemplateSubject}>{template.subject}</Text>
                  <Text style={s.messageTemplateBody} numberOfLines={3}>{template.body}</Text>
                </TouchableOpacity>
                {template._id && !['interview', 'shortlisted', 'rejected', 'offered', 'default'].includes(template._id) ? (
                  <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 16, paddingTop: 8 }}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel={`Edit ${template.name} template`}
                      onPress={() => openTemplateForm(template)}
                    >
                      <Edit2 size={16} color={theme.secondary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${template.name} template`}
                      onPress={() => void removeTemplate(template)}
                    >
                      <Trash2 size={16} color={theme.error} />
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            ))}
            {sendingMessage ? <ActivityIndicator size="small" color={theme.secondary} /> : null}
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>

    <Modal
      visible={showInterviewModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowInterviewModal(false)}
    >
      <TouchableOpacity style={s.modalOverlay} activeOpacity={1} onPress={() => setShowInterviewModal(false)}>
        <View style={[s.modalContent, { maxHeight: '90%' }]} onStartShouldSetResponder={() => true}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>Schedule Interview</Text>
            <TouchableOpacity onPress={() => setShowInterviewModal(false)}>
              <Text style={s.modalClose}>Cancel</Text>
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 14 }}>
            <Text style={[s.modalCurrentStatus, { paddingHorizontal: 20, marginBottom: 12 }]}>
              Scheduling for {interviewApplication?.applicantName || interviewApplication?.applicantId?.name || 'candidate'}
            </Text>
            <TextInput
              style={s.interviewInput}
              placeholder="Date and time (YYYY-MM-DDTHH:mm)"
              placeholderTextColor={theme.textMuted}
              value={interviewForm.dateTime}
              onChangeText={(dateTime) => setInterviewForm((current) => ({ ...current, dateTime }))}
              autoCapitalize="none"
            />
            <TextInput
              style={s.interviewInput}
              placeholder="Duration in minutes (15-480)"
              placeholderTextColor={theme.textMuted}
              value={interviewForm.duration}
              onChangeText={(duration) => setInterviewForm((current) => ({ ...current, duration }))}
              keyboardType="number-pad"
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.interviewTypeRow}
            >
              {['phone', 'video', 'technical', 'onsite', 'panel'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[s.interviewTypeOption, interviewForm.type === type && s.interviewTypeOptionActive]}
                  onPress={() => setInterviewForm((current) => ({ ...current, type }))}
                >
                  <Text style={s.interviewTypeText}>{type}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {interviewForm.type === 'video' ? (
              <TextInput
                style={s.interviewInput}
                placeholder="Meeting link"
                placeholderTextColor={theme.textMuted}
                value={interviewForm.meetingLink}
                onChangeText={(meetingLink) => setInterviewForm((current) => ({ ...current, meetingLink }))}
                autoCapitalize="none"
              />
            ) : null}
            {interviewForm.type === 'onsite' ? (
              <TextInput
                style={s.interviewInput}
                placeholder="Interview location"
                placeholderTextColor={theme.textMuted}
                value={interviewForm.location}
                onChangeText={(location) => setInterviewForm((current) => ({ ...current, location }))}
              />
            ) : null}
            <TouchableOpacity
              style={s.interviewSubmitButton}
              onPress={() => void submitInterviewSchedule()}
              disabled={schedulingInterview}
            >
              {schedulingInterview ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={s.interviewSubmitText}>Confirm Interview</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </TouchableOpacity>
    </Modal>

    <Modal
      visible={showTemplateForm}
      transparent
      animationType="fade"
      onRequestClose={() => setShowTemplateForm(false)}
    >
      <View style={[s.modalOverlay, { justifyContent: 'center', paddingHorizontal: 16 }]}>
        <View style={[s.modalContent, { borderRadius: 18, paddingBottom: 16 }]} onStartShouldSetResponder={() => true}>
          <View style={s.modalHeader}>
            <Text style={s.modalTitle}>{editingTemplateId ? 'Edit Message Template' : 'New Message Template'}</Text>
            <TouchableOpacity onPress={() => setShowTemplateForm(false)}>
              <Text style={s.modalClose}>Cancel</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={s.templateInput}
            placeholder="Template name"
            placeholderTextColor={theme.textMuted}
            value={templateForm.name}
            onChangeText={(name) => setTemplateForm((current) => ({ ...current, name }))}
          />
          <TextInput
            style={s.templateInput}
            placeholder="Email subject"
            placeholderTextColor={theme.textMuted}
            value={templateForm.subject}
            onChangeText={(subject) => setTemplateForm((current) => ({ ...current, subject }))}
          />
          <TextInput
            style={[s.templateInput, { minHeight: 120, textAlignVertical: 'top' }]}
            placeholder="Message body. Use {{candidateName}} and {{jobTitle}} for personalization."
            placeholderTextColor={theme.textMuted}
            value={templateForm.body}
            onChangeText={(body) => setTemplateForm((current) => ({ ...current, body }))}
            multiline
          />
          <TouchableOpacity style={s.templateSaveButton} onPress={() => void saveTemplate()} disabled={savingTemplate}>
            {savingTemplate
              ? <ActivityIndicator size="small" color="#fff" />
              : <Text style={s.templateSaveText}>{editingTemplateId ? 'Update Template' : 'Save Template'}</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
    </>
  );
}