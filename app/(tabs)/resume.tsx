import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, FlatList, TextInput, Modal, Platform } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useResumeStore } from '../../src/store/useResumeStore';
import { Plus, Edit2, Copy, Trash2, FileText, Share2, Award, Eye, Users, Search, Sparkles, CheckCircle, ArrowRight, X, Download, Calendar, Briefcase, GraduationCap } from 'lucide-react-native';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import { usePermissions } from '@/src/hooks/usePermissions';
import api from '@/src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function ResumeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { resumes, fetchMyResumes, deleteResume, cloneResume, loading } = useResumeStore();
  const { getRecruiterApplications, updateApplicationStatus } = useRecruiterStore();
  const { canUpdateApplicationStatus } = usePermissions();
  const isRecruiter = user?.role === 'recruiter';
  const [candidateApplications, setCandidateApplications] = useState<any[]>([]);
  const [candidatePage, setCandidatePage] = useState(1);
  const [candidatePages, setCandidatePages] = useState(1);
  const [candidateTotal, setCandidateTotal] = useState(0);
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [candidateError, setCandidateError] = useState<string | null>(null);
  const [resumeSearch, setResumeSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [resumeStatusFilter, setResumeStatusFilter] = useState('all');
  const [resumeDateFilter, setResumeDateFilter] = useState<'all' | '7d' | '30d'>('all');
  const [previewApplication, setPreviewApplication] = useState<any | null>(null);
  const [previewResume, setPreviewResume] = useState<any | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [updatingApplicationId, setUpdatingApplicationId] = useState<string | null>(null);
  const [resumeFilter, setResumeFilter] = useState<'all' | 'ready' | 'in-progress'>('all');
  const [sortByProgress, setSortByProgress] = useState(false);

  const loadCandidateResumes = React.useCallback(async (page = 1, append = false) => {
    setCandidateLoading(true);
    setCandidateError(null);
    const result = await getRecruiterApplications({
      page,
      limit: 50,
      hasResume: true,
      ...(resumeStatusFilter !== 'all' ? { status: resumeStatusFilter } : {}),
      ...(appliedSearch ? { search: appliedSearch } : {}),
    });
    if (result.success) {
      setCandidateApplications((current) => append
        ? [...current, ...(result.applications || [])]
        : result.applications || []);
      setCandidatePage(result.page || page);
      setCandidatePages(result.pages || 1);
      setCandidateTotal(result.total || 0);
    } else {
      setCandidateError(result.error || 'Failed to load applicant resumes');
    }
    setCandidateLoading(false);
  }, [appliedSearch, getRecruiterApplications, resumeStatusFilter]);

  useFocusEffect(
    React.useCallback(() => {
      if (isRecruiter) {
        loadCandidateResumes(1);
      } else {
        fetchMyResumes();
      }
    }, [isRecruiter, loadCandidateResumes, fetchMyResumes])
  );

  React.useEffect(() => {
    if (!isRecruiter) return;
    const timeout = setTimeout(() => setAppliedSearch(resumeSearch.trim()), 300);
    return () => clearTimeout(timeout);
  }, [isRecruiter, resumeSearch]);

  const filteredCandidateApplications = React.useMemo(() => {
    if (resumeDateFilter === 'all') return candidateApplications;
    const cutoff = Date.now() - (resumeDateFilter === '7d' ? 7 : 30) * 24 * 60 * 60 * 1000;
    return candidateApplications.filter((application) => {
      const appliedAt = new Date(application.appliedAt || application.createdAt).getTime();
      return Number.isFinite(appliedAt) && appliedAt >= cutoff;
    });
  }, [candidateApplications, resumeDateFilter]);

  const closeResumePreview = () => {
    setPreviewApplication(null);
    setPreviewResume(null);
    setPreviewError(null);
  };

  const openResumePreview = async (application: any) => {
    setPreviewApplication(application);
    setPreviewResume(null);
    setPreviewError(null);
    setPreviewLoading(true);
    try {
      const response = await api.get(`/api/applications/${application._id}/resume`);
      setPreviewResume(response.data?.resume || null);
      if (!response.data?.resume) setPreviewError('Resume details are not available for this application.');
    } catch (error: any) {
      setPreviewError(error.response?.data?.message || 'Unable to load this resume.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleCandidateStatus = async (application: any, status: string) => {
    const companyId = typeof application.companyId === 'string'
      ? application.companyId
      : application.companyId?._id;
    if (!application._id || !companyId || !canUpdateApplicationStatus(companyId)) return;

    setUpdatingApplicationId(application._id);
    const result = await updateApplicationStatus(application._id, status, '');
    setUpdatingApplicationId(null);
    if (!result.success) {
      showAlert('Could not update application', result.error || 'Please try again.');
      return;
    }
    await loadCandidateResumes(candidatePage);
  };

  const downloadApplicantResume = () => {
    if (Platform.OS !== 'web' || !previewResume) return;
    const escapeHtml = (value: unknown) => String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const basicInfo = previewResume.basicInfo || {};
    const asText = (value: any) => typeof value === 'string' ? value : value?.name || value?.skill || '';
    const skills = (previewResume.skills || []).map(asText).filter(Boolean);
    const experience = (previewResume.experience || []).map((item: any) => (
      `<article><h3>${escapeHtml(item.position || 'Experience')}</h3><p>${escapeHtml(item.company || '')} · ${escapeHtml(item.startDate || '')} – ${escapeHtml(item.isCurrent ? 'Present' : item.endDate || '')}</p><p>${escapeHtml(item.description || '')}</p></article>`
    )).join('');
    const education = (previewResume.education || []).map((item: any) => (
      `<article><h3>${escapeHtml(item.degree || 'Education')}</h3><p>${escapeHtml(item.school || '')} · ${escapeHtml(item.fieldOfStudy || '')}</p></article>`
    )).join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(basicInfo.name || 'Applicant Resume')}</title><style>body{font:15px/1.6 Arial,sans-serif;max-width:780px;margin:40px auto;padding:0 28px;color:#172033}h1{font-size:30px;margin-bottom:4px}h2{font-size:18px;border-bottom:1px solid #dce1e8;padding-bottom:6px;margin-top:28px}h3{font-size:15px;margin-bottom:0}p{margin-top:5px;color:#475569}.contact{color:#64748b}article{margin:14px 0}@media print{body{margin:18mm auto}}</style></head><body><h1>${escapeHtml(basicInfo.name || 'Applicant')}</h1><p class="contact">${escapeHtml([basicInfo.email, basicInfo.phone, basicInfo.location].filter(Boolean).join(' · '))}</p><p>${escapeHtml(basicInfo.summary || '')}</p>${skills.length ? `<h2>Skills</h2><p>${skills.map(escapeHtml).join(' · ')}</p>` : ''}${experience ? `<h2>Experience</h2>${experience}` : ''}${education ? `<h2>Education</h2>${education}` : ''}</body></html>`;
    const printWindow = globalThis.open('', '_blank');
    if (!printWindow) {
      showAlert('Pop-up blocked', 'Allow pop-ups to open the printable resume.');
      return;
    }
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const handleCreateNew = () => {
    router.push('/resume/select-template');
  };

  const handleEdit = (id: string) => {
    router.push({ pathname: '/resume/editor', params: { id } });
  };

  const handleClone = (id: string, title: string) => {
    showAlert('Clone Resume', `Are you sure you want to clone "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clone', onPress: async () => {
        const success = await cloneResume(id);
        if (success) {
          showAlert('Success', 'Resume cloned successfully!');
          fetchMyResumes();
        } else {
          showAlert('Error', 'Failed to clone resume.');
        }
      }}
    ]);
  };

  const handleDelete = (id: string, title: string) => {
    showAlert('Delete Resume', `Are you sure you want to delete "${title}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const success = await deleteResume(id);
        if (success) {
          showAlert('Success', 'Resume deleted successfully!');
        } else {
          showAlert('Error', 'Failed to delete resume.');
        }
      }}
    ]);
  };

  const handleExport = (id: string) => {
    router.push({ pathname: '/resume/export', params: { id } });
  };

  const calculateProgress = (resume: any) => {
    let score = 0;
    if (resume.basicInfo?.name && resume.basicInfo?.summary) score += 1;
    if (resume.education?.length > 0) score += 1;
    if (resume.experience?.length > 0) score += 1;
    if (resume.skills?.length > 0) score += 1;
    if (resume.projects?.length > 0) score += 1;
    if (resume.certifications?.length > 0) score += 1;
    return Math.round((score / 6) * 100);
  };

  const getNextResumeStep = (resume: any) => {
    if (!resume.basicInfo?.name || !resume.basicInfo?.summary) return 'Add your professional summary';
    if (!resume.experience?.length) return 'Add relevant work experience';
    if (!resume.skills?.length) return 'Highlight your key skills';
    if (!resume.education?.length) return 'Add your education';
    if (!resume.projects?.length) return 'Showcase a project';
    if (!resume.certifications?.length) return 'Add certifications if relevant';
    return 'Review and export your resume';
  };

  const averageProgress = resumes.length
    ? Math.round(resumes.reduce((total: number, resume: any) => total + calculateProgress(resume), 0) / resumes.length)
    : 0;
  const readyResumeCount = resumes.filter((resume: any) => calculateProgress(resume) >= 80).length;
  const filteredResumes = React.useMemo(() => {
    const query = resumeSearch.trim().toLowerCase();
    const filtered = resumes.filter((resume: any) => {
      const progress = calculateProgress(resume);
      const title = `${resume.title || ''} ${resume.basicInfo?.name || ''}`.toLowerCase();
      const matchesSearch = !query || title.includes(query);
      const matchesFilter = resumeFilter === 'all'
        || (resumeFilter === 'ready' && progress >= 80)
        || (resumeFilter === 'in-progress' && progress < 80);
      return matchesSearch && matchesFilter;
    });
    return sortByProgress
      ? [...filtered].sort((a: any, b: any) => calculateProgress(b) - calculateProgress(a))
      : filtered;
  }, [resumes, resumeSearch, resumeFilter, sortByProgress]);

  const s = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 16,
      backgroundColor: theme.background,
    },
    titleSection: {
      flex: 1,
    },
    titleLabel: {
      fontSize: 14,
      color: theme.textMuted,
      fontWeight: '500',
    },
    titleCount: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.textPrimary,
      marginTop: 2,
    },
    createHeaderBtn: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 10,
      flexDirection: 'row',
      alignItems: 'center',
    },
    createHeaderBtnText: {
      color: '#fff',
      fontSize: 13,
      fontWeight: '700',
      marginLeft: 6,
    },
    listContainer: {
      paddingHorizontal: 24,
      paddingBottom: 100,
    },
    resumeCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 20,
      padding: 20,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    cardHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      marginRight: 12,
    },
    cardIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: theme.primary + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      flex: 1,
    },
    templateTag: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.secondary,
      backgroundColor: theme.secondary + '15',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.3,
    },
    progressSection: {
      marginBottom: 16,
    },
    progressTextContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    progressLabel: {
      fontSize: 12,
      color: theme.textMuted,
    },
    progressValue: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.accent,
    },
    progressBarBg: {
      height: 6,
      backgroundColor: theme.cardBorder,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: theme.accent,
      borderRadius: 3,
    },
    readinessHint: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surfaceLight,
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 8,
      marginBottom: 14,
      gap: 7,
    },
    readinessHintText: {
      color: theme.textSecondary,
      fontSize: 12,
      flex: 1,
    },
    libraryOverview: {
      marginHorizontal: 24,
      marginBottom: 16,
      padding: 16,
      borderRadius: 16,
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    overviewHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    overviewTitle: {
      flex: 1,
      color: theme.textPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    overviewScore: {
      color: theme.secondary,
      fontSize: 15,
      fontWeight: '800',
    },
    overviewTrack: {
      height: 7,
      borderRadius: 4,
      backgroundColor: theme.cardBorder,
      overflow: 'hidden',
      marginBottom: 12,
    },
    overviewFill: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: theme.secondary,
    },
    overviewMetrics: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    overviewMetricText: {
      color: theme.textMuted,
      fontSize: 12,
      flex: 1,
    },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderColor: theme.cardBorder,
      borderWidth: 1,
      borderRadius: 12,
      marginHorizontal: 24,
      marginBottom: 12,
      paddingHorizontal: 12,
    },
    searchInput: {
      flex: 1,
      color: theme.textPrimary,
      fontSize: 14,
      paddingVertical: 11,
      paddingHorizontal: 9,
    },
    filtersRow: {
      marginBottom: 12,
      paddingLeft: 24,
      flexGrow: 0,
    },
    filterChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: theme.cardBg,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginRight: 8,
    },
    filterChipActive: {
      backgroundColor: theme.secondary,
      borderColor: theme.secondary,
    },
    filterChipText: {
      color: theme.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    filterChipTextActive: {
      color: '#fff',
    },
    dateText: {
      fontSize: 11,
      color: theme.textMuted,
      marginBottom: 16,
    },
    actionRow: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
      paddingTop: 14,
      gap: 8,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surfaceLight,
      borderColor: theme.cardBorder,
      borderWidth: 1,
      borderRadius: 10,
      height: 36,
      gap: 4,
    },
    actionButtonDelete: {
      flex: 0,
      width: 36,
      backgroundColor: theme.error + '15',
      borderColor: theme.error + '30',
    },
    actionText: {
      color: theme.textSecondary,
      fontSize: 13,
      fontWeight: '600',
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 80,
      paddingHorizontal: 24,
    },
    emptyIconWrap: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.primary + '15',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: theme.textMuted,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: 28,
      paddingHorizontal: 20,
    },
    createBtn: {
      backgroundColor: theme.secondary,
      borderRadius: 14,
      paddingHorizontal: 28,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
    },
    createBtnText: {
      color: '#fff',
      fontSize: 15,
      fontWeight: '700',
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      color: theme.textMuted,
      marginTop: 12,
      fontSize: 14,
    },
    recruiterSubtitle: {
      fontSize: 14,
      color: theme.textMuted,
      marginTop: 6,
      lineHeight: 20,
    },
    recruiterControls: {
      paddingHorizontal: 24,
      marginBottom: 8,
    },
    recruiterSearch: {
      minHeight: 46,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 12,
      paddingHorizontal: 13,
      marginBottom: 12,
      gap: 9,
    },
    recruiterSearchInput: {
      flex: 1,
      color: theme.textPrimary,
      fontSize: 14,
      paddingVertical: 11,
    },
    recruiterFilterLabel: {
      color: theme.textMuted,
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: 7,
    },
    recruiterFilterRow: {
      flexGrow: 0,
      marginBottom: 11,
    },
    recruiterFilterChip: {
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 18,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginRight: 7,
      backgroundColor: theme.cardBg,
    },
    recruiterFilterChipActive: {
      backgroundColor: theme.secondary,
      borderColor: theme.secondary,
    },
    recruiterFilterText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    recruiterFilterTextActive: {
      color: '#fff',
    },
    recruiterResults: {
      color: theme.textMuted,
      fontSize: 12,
      marginHorizontal: 24,
      marginBottom: 10,
    },
    applicantCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    applicantCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    applicantIcon: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: theme.primary + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    applicantInfo: {
      flex: 1,
      minWidth: 0,
    },
    applicantName: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    applicantMeta: {
      fontSize: 13,
      color: theme.textMuted,
      marginTop: 3,
    },
    applicantJob: {
      fontSize: 13,
      color: theme.textSecondary,
      marginBottom: 8,
    },
    applicantStatus: {
      alignSelf: 'flex-start',
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 9,
      marginBottom: 12,
      backgroundColor: theme.surfaceLight,
    },
    applicantStatusText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    applicantActions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 9,
    },
    applicantActionButton: {
      minHeight: 36,
      flexGrow: 1,
      flexBasis: 105,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.surfaceLight,
    },
    applicantActionText: {
      color: theme.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    viewResumeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: theme.secondary,
      borderRadius: 10,
      paddingVertical: 11,
    },
    viewResumeButtonText: {
      color: '#fff',
      fontSize: 14,
      fontWeight: '700',
    },
    applicantActionPrimary: {
      backgroundColor: theme.secondary,
      borderColor: theme.secondary,
    },
    applicantActionPrimaryText: {
      color: '#fff',
    },
    applicantActionDanger: {
      borderColor: `${theme.error}45`,
      backgroundColor: `${theme.error}10`,
    },
    applicantActionDangerText: {
      color: theme.error,
    },
    loadMoreButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      paddingVertical: 13,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      marginTop: 4,
    },
    loadMoreText: {
      color: theme.secondary,
      fontSize: 14,
      fontWeight: '700',
    },
    errorText: {
      color: theme.error,
      fontSize: 14,
      textAlign: 'center',
      marginBottom: 12,
    },
    emptyActions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 10,
    },
    secondaryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      paddingHorizontal: 18,
      paddingVertical: 13,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
    },
    secondaryButtonText: {
      color: theme.textSecondary,
      fontSize: 14,
      fontWeight: '700',
    },
    previewBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.55)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    previewPanel: {
      width: '100%',
      maxWidth: 940,
      maxHeight: '90%',
      backgroundColor: theme.background,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      overflow: 'hidden',
    },
    previewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 22,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    previewTitle: {
      color: theme.textPrimary,
      fontSize: 18,
      fontWeight: '800',
    },
    previewClose: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      backgroundColor: theme.surfaceLight,
    },
    previewBody: {
      padding: 20,
    },
    previewColumns: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      gap: 14,
    },
    previewContext: {
      flex: 1,
      minWidth: 220,
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 14,
      padding: 16,
    },
    previewResume: {
      flex: 2,
      minWidth: 280,
    },
    previewSectionTitle: {
      color: theme.textPrimary,
      fontSize: 15,
      fontWeight: '800',
      marginBottom: 10,
    },
    previewMeta: {
      color: theme.textSecondary,
      fontSize: 13,
      marginBottom: 9,
      lineHeight: 19,
    },
    previewName: {
      color: theme.textPrimary,
      fontSize: 22,
      fontWeight: '800',
      marginBottom: 5,
    },
    previewSummary: {
      color: theme.textSecondary,
      fontSize: 13,
      lineHeight: 20,
      marginBottom: 16,
    },
    previewCard: {
      backgroundColor: theme.cardBg,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      borderRadius: 14,
      padding: 16,
      marginBottom: 10,
    },
    previewItemTitle: {
      color: theme.textPrimary,
      fontSize: 13,
      fontWeight: '700',
    },
    previewItemText: {
      color: theme.textSecondary,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },
    previewFooter: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: 9,
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
    },
    previewError: {
      color: theme.error,
      padding: 20,
      textAlign: 'center',
    },
  });

  if (isRecruiter) {
    return (
      <View style={s.container}>
        <View style={s.header}>
          <View style={s.titleSection}>
            <Text style={s.titleLabel}>Applicant Resumes</Text>
            <Text style={s.titleCount}>{candidateTotal} Resume{candidateTotal === 1 ? '' : 's'}</Text>
            <Text style={s.recruiterSubtitle}>Review resumes submitted with applications to your jobs.</Text>
          </View>
        </View>

        <View style={s.recruiterControls}>
          <View style={s.recruiterSearch}>
            <Search size={17} color={theme.textMuted} />
            <TextInput
              style={s.recruiterSearchInput}
              value={resumeSearch}
              onChangeText={setResumeSearch}
              placeholder="Search candidates or job titles"
              placeholderTextColor={theme.textMuted}
              accessibilityLabel="Search applicant resumes by candidate or job"
              returnKeyType="search"
            />
            {candidateLoading ? <ActivityIndicator size="small" color={theme.secondary} /> : null}
          </View>

          <Text style={s.recruiterFilterLabel}>Application status</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.recruiterFilterRow}>
            {[
              ['all', 'All statuses'],
              ['pending', 'New'],
              ['reviewed', 'Under review'],
              ['shortlisted', 'Shortlisted'],
              ['interview', 'Interview'],
              ['offered', 'Offer'],
              ['rejected', 'Rejected'],
              ['hired', 'Hired'],
            ].map(([value, label]) => (
              <TouchableOpacity
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: resumeStatusFilter === value }}
                style={[s.recruiterFilterChip, resumeStatusFilter === value && s.recruiterFilterChipActive]}
                onPress={() => setResumeStatusFilter(value)}
              >
                <Text style={[s.recruiterFilterText, resumeStatusFilter === value && s.recruiterFilterTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={s.recruiterFilterLabel}>Applied</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 }}>
            {([
              ['all', 'Any time'],
              ['7d', 'Last 7 days'],
              ['30d', 'Last 30 days'],
            ] as const).map(([value, label]) => (
              <TouchableOpacity
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: resumeDateFilter === value }}
                style={[s.recruiterFilterChip, resumeDateFilter === value && s.recruiterFilterChipActive]}
                onPress={() => setResumeDateFilter(value)}
              >
                <Text style={[s.recruiterFilterText, resumeDateFilter === value && s.recruiterFilterTextActive]}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={s.recruiterResults}>
          {filteredCandidateApplications.length} shown from {candidateApplications.length} loaded · {candidateTotal} search matches
          {resumeDateFilter !== 'all' ? ' · Date range filters loaded results' : ''}
        </Text>

        {candidateLoading && candidateApplications.length === 0 ? (
          <View style={s.centerContainer}>
            <ActivityIndicator size="large" color={theme.accent} />
            <Text style={s.loadingText}>Loading applicant resumes...</Text>
          </View>
        ) : candidateError && candidateApplications.length === 0 ? (
          <View style={s.emptyContainer}>
            <Text style={s.errorText}>{candidateError}</Text>
            <TouchableOpacity style={s.createBtn} onPress={() => loadCandidateResumes(1)}>
              <Text style={s.createBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : candidateApplications.length === 0 ? (
          <ScrollView contentContainerStyle={s.emptyContainer}>
            <View style={s.emptyIconWrap}>
              <Users size={36} color={theme.primary} />
            </View>
            <Text style={s.emptyTitle}>
              {resumeSearch || resumeStatusFilter !== 'all' || resumeDateFilter !== 'all'
                ? 'No matching resumes'
                : 'No applicant resumes yet'}
            </Text>
            <Text style={s.emptySubtitle}>
              {resumeSearch || resumeStatusFilter !== 'all' || resumeDateFilter !== 'all'
                ? 'Try another search or clear the selected filters.'
                : 'Resumes appear when candidates apply to one of your jobs with a resume attached. Post a role or check your current openings.'}
            </Text>
            {resumeSearch || resumeStatusFilter !== 'all' || resumeDateFilter !== 'all' ? (
              <TouchableOpacity
                style={s.secondaryButton}
                onPress={() => {
                  setResumeSearch('');
                  setAppliedSearch('');
                  setResumeStatusFilter('all');
                  setResumeDateFilter('all');
                }}
              >
                <Text style={s.secondaryButtonText}>Clear filters</Text>
              </TouchableOpacity>
            ) : (
              <View style={s.emptyActions}>
                <TouchableOpacity style={s.secondaryButton} onPress={() => router.push('/(tabs)/recruiter-jobs')}>
                  <Briefcase size={16} color={theme.textSecondary} />
                  <Text style={s.secondaryButtonText}>My Jobs</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.createBtn} onPress={() => router.push('/jobs/create')}>
                  <Plus size={16} color="#fff" />
                  <Text style={[s.createBtnText, { marginLeft: 7 }]}>Post a job</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        ) : filteredCandidateApplications.length === 0 ? (
          <View style={s.emptyContainer}>
            <View style={s.emptyIconWrap}>
              <Calendar size={32} color={theme.primary} />
            </View>
            <Text style={s.emptyTitle}>No applications in this date range</Text>
            <Text style={s.emptySubtitle}>Choose a wider date range or load more applications to include older results.</Text>
            <TouchableOpacity
              style={s.secondaryButton}
              onPress={() => setResumeDateFilter('all')}
            >
              <Text style={s.secondaryButtonText}>Show any time</Text>
            </TouchableOpacity>
            {candidatePage < candidatePages ? (
              <TouchableOpacity
                style={[s.secondaryButton, { marginTop: 10 }]}
                onPress={() => loadCandidateResumes(candidatePage + 1, true)}
                disabled={candidateLoading}
              >
                <Text style={s.secondaryButtonText}>Load more applications</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          <FlatList
            data={filteredCandidateApplications}
            keyExtractor={(item) => item._id || `${item.applicantId?._id}-${item.appliedAt}`}
            contentContainerStyle={s.listContainer}
            showsVerticalScrollIndicator={false}
            refreshing={candidateLoading}
            onRefresh={() => loadCandidateResumes(1)}
            renderItem={({ item }) => {
              const applicantName = item.applicantName || item.applicantId?.name || 'Applicant';
              const applicantEmail = item.applicantEmail || item.applicantId?.email;
              const jobTitle = item.jobTitle || item.jobId?.title || 'Job application';
              const appliedAt = item.appliedAt || item.createdAt ? new Date(item.appliedAt || item.createdAt) : null;
              const appliedDate = appliedAt && !Number.isNaN(appliedAt.getTime())
                ? appliedAt.toLocaleDateString()
                : 'Date unavailable';
              const status = String(item.status || 'pending').trim().toLowerCase().replace(/[\s-]+/g, '_');
              const statusLabel: Record<string, string> = {
                pending: 'New',
                reviewed: 'Under review',
                under_review: 'Under review',
                shortlisted: 'Shortlisted',
                interview: 'Interview',
                interview_scheduled: 'Interview',
                offered: 'Offer',
                hired: 'Hired',
                rejected: 'Rejected',
                withdrawn: 'Withdrawn',
              };
              const companyId = typeof item.companyId === 'string' ? item.companyId : item.companyId?._id;
              const canUpdate = !!companyId && canUpdateApplicationStatus(companyId);
              const transitions: Record<string, Array<{ status: string; label: string; icon: React.ReactNode; danger?: boolean }>> = {
                pending: [
                  { status: 'reviewed', label: 'Mark reviewed', icon: <CheckCircle size={14} color={theme.secondary} /> },
                  { status: 'rejected', label: 'Reject', icon: <X size={14} color={theme.error} />, danger: true },
                ],
                reviewed: [
                  { status: 'shortlisted', label: 'Shortlist', icon: <CheckCircle size={14} color={theme.secondary} /> },
                  { status: 'interview', label: 'Move to interview', icon: <Calendar size={14} color={theme.secondary} /> },
                  { status: 'rejected', label: 'Reject', icon: <X size={14} color={theme.error} />, danger: true },
                ],
                shortlisted: [
                  { status: 'interview', label: 'Move to interview', icon: <Calendar size={14} color={theme.secondary} /> },
                  { status: 'rejected', label: 'Reject', icon: <X size={14} color={theme.error} />, danger: true },
                ],
                interview: [
                  { status: 'offered', label: 'Make offer', icon: <CheckCircle size={14} color={theme.secondary} /> },
                  { status: 'rejected', label: 'Reject', icon: <X size={14} color={theme.error} />, danger: true },
                ],
                offered: [{ status: 'hired', label: 'Mark hired', icon: <CheckCircle size={14} color={theme.secondary} /> }],
              };

              return (
                <View style={s.applicantCard}>
                  <View style={s.applicantCardHeader}>
                    <View style={s.applicantIcon}>
                      <FileText size={20} color={theme.primary} />
                    </View>
                    <View style={s.applicantInfo}>
                      <Text style={s.applicantName} numberOfLines={1}>{applicantName}</Text>
                      <Text style={s.applicantMeta} numberOfLines={1}>
                        {applicantEmail || `Applied ${appliedDate}`}
                      </Text>
                    </View>
                  </View>
                  <Text style={s.applicantJob} numberOfLines={2}>
                    {jobTitle} · Applied {appliedDate}
                  </Text>
                  <View style={s.applicantStatus}>
                    <Text style={s.applicantStatusText}>{statusLabel[status] || status.replace(/_/g, ' ')}</Text>
                  </View>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Preview ${applicantName}'s resume`}
                    style={s.viewResumeButton}
                    onPress={() => void openResumePreview(item)}
                  >
                    <Eye size={16} color="#fff" />
                    <Text style={s.viewResumeButtonText}>Quick preview</Text>
                  </TouchableOpacity>
                  <View style={s.applicantActions}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      style={s.applicantActionButton}
                      onPress={() => router.push({ pathname: '/resume/view/[id]', params: { id: item._id } })}
                    >
                      <FileText size={14} color={theme.textSecondary} />
                      <Text style={s.applicantActionText}>Full resume</Text>
                    </TouchableOpacity>
                    {canUpdate ? (transitions[status] || []).map((action) => (
                      <TouchableOpacity
                        key={action.status}
                        accessibilityRole="button"
                        style={[
                          s.applicantActionButton,
                          action.status === 'shortlisted' && s.applicantActionPrimary,
                          action.danger && s.applicantActionDanger,
                        ]}
                        onPress={() => {
                          if (action.status === 'rejected') {
                            showAlert('Reject applicant?', `Reject ${applicantName} for ${jobTitle}?`, [
                              { text: 'Cancel', style: 'cancel' },
                              {
                                text: 'Reject',
                                style: 'destructive',
                                onPress: () => void handleCandidateStatus(item, action.status),
                              },
                            ]);
                            return;
                          }
                          void handleCandidateStatus(item, action.status);
                        }}
                        disabled={updatingApplicationId === item._id}
                      >
                        {updatingApplicationId === item._id
                          ? <ActivityIndicator size="small" color={theme.secondary} />
                          : action.icon}
                        <Text style={[
                          s.applicantActionText,
                          action.status === 'shortlisted' && s.applicantActionPrimaryText,
                          action.danger && s.applicantActionDangerText,
                        ]}>
                          {action.label}
                        </Text>
                      </TouchableOpacity>
                    )) : null}
                  </View>
                </View>
              );
            }}
            ListFooterComponent={
              candidatePage < candidatePages ? (
                <TouchableOpacity
                  style={s.loadMoreButton}
                  onPress={() => loadCandidateResumes(candidatePage + 1, true)}
                  disabled={candidateLoading}
                >
                  {candidateLoading ? (
                    <ActivityIndicator size="small" color={theme.secondary} />
                  ) : (
                    <Text style={s.loadMoreText}>Load More Resumes</Text>
                  )}
                </TouchableOpacity>
              ) : null
            }
          />
        )}

        <Modal
          visible={!!previewApplication}
          transparent
          animationType="fade"
          onRequestClose={closeResumePreview}
        >
          <View style={s.previewBackdrop}>
            <View style={s.previewPanel}>
              <View style={s.previewHeader}>
                <Text style={s.previewTitle}>Candidate resume</Text>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Close resume preview"
                  style={s.previewClose}
                  onPress={closeResumePreview}
                >
                  <X size={18} color={theme.textSecondary} />
                </TouchableOpacity>
              </View>

              {previewLoading ? (
                <View style={[s.centerContainer, { minHeight: 220 }]}>
                  <ActivityIndicator size="large" color={theme.secondary} />
                  <Text style={s.loadingText}>Loading resume...</Text>
                </View>
              ) : previewError ? (
                <Text style={s.previewError}>{previewError}</Text>
              ) : previewResume ? (
                <ScrollView contentContainerStyle={s.previewBody}>
                  <View style={s.previewColumns}>
                    <View style={s.previewContext}>
                      <Text style={s.previewSectionTitle}>Application</Text>
                      <Text style={s.previewMeta}>
                        Candidate: {previewApplication?.applicantName || previewApplication?.applicantId?.name || 'Applicant'}
                      </Text>
                      {previewApplication?.applicantEmail || previewApplication?.applicantId?.email ? (
                        <Text style={s.previewMeta}>
                          Email: {previewApplication.applicantEmail || previewApplication.applicantId.email}
                        </Text>
                      ) : null}
                      <Text style={s.previewMeta}>
                        Role: {previewApplication?.jobTitle || previewApplication?.jobId?.title || 'Job application'}
                      </Text>
                      <Text style={s.previewMeta}>
                        Applied: {previewApplication?.appliedAt
                          ? new Date(previewApplication.appliedAt).toLocaleDateString()
                          : 'Date unavailable'}
                      </Text>
                      <Text style={s.previewMeta}>
                        Status: {String(previewApplication?.status || 'pending').replace(/[_-]/g, ' ')}
                      </Text>
                      {previewApplication?.coverLetter ? (
                        <>
                          <Text style={s.previewSectionTitle}>Cover letter</Text>
                          <Text style={s.previewMeta}>{previewApplication.coverLetter}</Text>
                        </>
                      ) : null}
                    </View>

                    <View style={s.previewResume}>
                      <View style={s.previewCard}>
                        <Text style={s.previewName}>{previewResume.basicInfo?.name || 'Applicant'}</Text>
                        {previewResume.basicInfo?.summary ? (
                          <Text style={s.previewSummary}>{previewResume.basicInfo.summary}</Text>
                        ) : null}
                        {[previewResume.basicInfo?.email, previewResume.basicInfo?.phone, previewResume.basicInfo?.location]
                          .filter(Boolean)
                          .map((detail: string, index: number) => (
                            <Text key={`${detail}-${index}`} style={s.previewMeta}>{detail}</Text>
                          ))}
                      </View>

                      {previewResume.skills?.length ? (
                        <View style={s.previewCard}>
                          <Text style={s.previewSectionTitle}>Skills</Text>
                          <Text style={s.previewMeta}>
                            {previewResume.skills.map((skill: any) => typeof skill === 'string' ? skill : skill?.name || skill?.skill).filter(Boolean).join(' · ')}
                          </Text>
                        </View>
                      ) : null}

                      {previewResume.experience?.length ? (
                        <View style={s.previewCard}>
                          <Text style={s.previewSectionTitle}>Experience</Text>
                          {previewResume.experience.map((experience: any, index: number) => (
                            <View key={`experience-${index}`} style={{ marginBottom: 12 }}>
                              <Text style={s.previewItemTitle}>{experience.position || 'Position'}</Text>
                              <Text style={s.previewItemText}>
                                {[experience.company, experience.startDate, experience.isCurrent ? 'Present' : experience.endDate]
                                  .filter(Boolean).join(' · ')}
                              </Text>
                              {experience.description ? <Text style={s.previewItemText}>{experience.description}</Text> : null}
                            </View>
                          ))}
                        </View>
                      ) : null}

                      {previewResume.education?.length ? (
                        <View style={s.previewCard}>
                          <Text style={s.previewSectionTitle}>Education</Text>
                          {previewResume.education.map((education: any, index: number) => (
                            <View key={`education-${index}`} style={{ marginBottom: 10 }}>
                              <Text style={s.previewItemTitle}>{education.degree || 'Education'}</Text>
                              <Text style={s.previewItemText}>
                                {[education.school, education.fieldOfStudy].filter(Boolean).join(' · ')}
                              </Text>
                            </View>
                          ))}
                        </View>
                      ) : null}
                    </View>
                  </View>
                </ScrollView>
              ) : null}

              {!previewLoading && previewResume ? (
                <View style={s.previewFooter}>
                  {Platform.OS === 'web' ? (
                    <TouchableOpacity style={s.secondaryButton} onPress={downloadApplicantResume}>
                      <Download size={15} color={theme.textSecondary} />
                      <Text style={s.secondaryButtonText}>Print / save PDF</Text>
                    </TouchableOpacity>
                  ) : null}
                  <TouchableOpacity
                    style={s.createBtn}
                    onPress={() => {
                      const applicationId = previewApplication?._id;
                      closeResumePreview();
                      if (applicationId) router.push({ pathname: '/resume/view/[id]', params: { id: applicationId } });
                    }}
                  >
                    <FileText size={15} color="#fff" />
                    <Text style={[s.createBtnText, { marginLeft: 7 }]}>Open full resume</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  const renderResumeCard = ({ item }: { item: any }) => {
    const progress = calculateProgress(item);
    return (
      <View style={s.resumeCard}>
        <View style={s.cardHeader}>
          <View style={s.cardHeaderLeft}>
            <View style={s.cardIcon}>
              <FileText size={20} color={theme.primary} />
            </View>
            <Text style={s.cardTitle} numberOfLines={1}>{item.basicInfo?.name || item.title || 'Untitled Resume'}</Text>
          </View>
          <Text style={s.templateTag}>{item.templateId || 'classic'}</Text>
        </View>

        <View style={s.progressSection}>
          <View style={s.progressTextContainer}>
            <Text style={s.progressLabel}>Completion Progress</Text>
            <Text style={s.progressValue}>{progress}%</Text>
          </View>
          <View style={s.progressBarBg}>
            <View style={[s.progressBarFill, { width: `${progress}%` }]} />
          </View>
        </View>

        <View style={s.readinessHint}>
          {progress >= 80
            ? <CheckCircle size={15} color={theme.success} />
            : <Sparkles size={15} color={theme.primary} />}
          <Text style={s.readinessHintText}>
            {progress >= 80 ? 'Looking ready to share.' : `Next step: ${getNextResumeStep(item)}.`}
          </Text>
          {progress < 80 ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Continue improving ${item.title || 'resume'}`}
              onPress={() => handleEdit(item._id)}
            >
              <ArrowRight size={16} color={theme.secondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={s.dateText}>
          Last updated: {item.updatedAt && !Number.isNaN(new Date(item.updatedAt).getTime())
            ? new Date(item.updatedAt).toLocaleDateString()
            : 'Date unavailable'}
        </Text>

        <View style={s.actionRow}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Edit ${item.title || 'resume'}`} style={s.actionButton} onPress={() => handleEdit(item._id)}>
            <Edit2 size={14} color={theme.textSecondary} />
            <Text style={s.actionText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Clone ${item.title || 'resume'}`} style={s.actionButton} onPress={() => handleClone(item._id, item.title)}>
            <Copy size={14} color={theme.textSecondary} />
            <Text style={s.actionText}>Clone</Text>
          </TouchableOpacity>

          <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Export ${item.title || 'resume'}`} style={s.actionButton} onPress={() => handleExport(item._id)}>
            <Share2 size={14} color={theme.textSecondary} />
            <Text style={s.actionText}>Export</Text>
          </TouchableOpacity>

          <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Delete ${item.title || 'resume'}`} style={[s.actionButton, s.actionButtonDelete]} onPress={() => handleDelete(item._id, item.title)}>
            <Trash2 size={14} color={theme.error} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <View style={s.titleSection}>
          <Text style={s.titleLabel}>Your career, ready to share</Text>
          <Text style={s.titleCount}>{resumes?.length || 0} Resume{(resumes?.length || 0) !== 1 ? 's' : ''}</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" style={s.createHeaderBtn} onPress={handleCreateNew}>
          <Plus size={18} color="#fff" />
          <Text style={s.createHeaderBtnText}>Create</Text>
        </TouchableOpacity>
      </View>

      <View style={s.libraryOverview}>
        <View style={s.overviewHeading}>
          <Text style={s.overviewTitle}>Resume library readiness</Text>
          <Text style={s.overviewScore}>{averageProgress}%</Text>
        </View>
        <View
          style={s.overviewTrack}
          accessibilityRole="progressbar"
          accessibilityLabel="Average resume completion"
          accessibilityValue={{ min: 0, max: 100, now: averageProgress }}
        >
          <View style={[s.overviewFill, { width: `${averageProgress}%` }]} />
        </View>
        <View style={s.overviewMetrics}>
          <CheckCircle size={15} color={theme.success} />
          <Text style={s.overviewMetricText}>
            {readyResumeCount} ready to share · {resumes.length - readyResumeCount} still in progress
          </Text>
        </View>
      </View>

      <View style={s.searchWrap}>
        <Search size={17} color={theme.textMuted} />
        <TextInput
          accessibilityLabel="Search resumes"
          style={s.searchInput}
          value={resumeSearch}
          onChangeText={setResumeSearch}
          placeholder="Search by name or resume title"
          placeholderTextColor={theme.textMuted}
          returnKeyType="search"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filtersRow}>
        {([
          { key: 'all', label: `All (${resumes.length})` },
          { key: 'in-progress', label: 'In progress' },
          { key: 'ready', label: `Ready to share (${readyResumeCount})` },
        ] as const).map((filter) => (
          <TouchableOpacity
            key={filter.key}
            accessibilityRole="button"
            style={[s.filterChip, resumeFilter === filter.key && s.filterChipActive]}
            onPress={() => setResumeFilter(filter.key)}
          >
            <Text style={[s.filterChipText, resumeFilter === filter.key && s.filterChipTextActive]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          accessibilityRole="button"
          style={[s.filterChip, sortByProgress && s.filterChipActive]}
          onPress={() => setSortByProgress((value) => !value)}
        >
          <Sparkles size={13} color={sortByProgress ? '#fff' : theme.secondary} />
          <Text style={[s.filterChipText, sortByProgress && s.filterChipTextActive]}>
            {sortByProgress ? 'Most complete' : 'Sort by progress'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {loading && resumes.length === 0 ? (
        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={s.loadingText}>Fetching your resumes...</Text>
        </View>
      ) : resumes.length === 0 ? (
        <View style={s.emptyContainer}>
          <View style={s.emptyIconWrap}>
            <Award size={36} color={theme.primary} />
          </View>
          <Text style={s.emptyTitle}>No Resumes Found</Text>
          <Text style={s.emptySubtitle}>
            Create your first AI-assisted resume to stand out to recruiters and get hired faster.
          </Text>
          <TouchableOpacity style={s.createBtn} onPress={handleCreateNew}>
            <Plus size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={s.createBtnText}>Create Resume</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredResumes}
          keyExtractor={(item) => item._id}
          renderItem={renderResumeCard}
          contentContainerStyle={s.listContainer}
          refreshing={loading}
          onRefresh={fetchMyResumes}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.emptyContainer}>
              <Search size={34} color={theme.textMuted} style={{ marginBottom: 16 }} />
              <Text style={s.emptyTitle}>No matching resumes</Text>
              <Text style={s.emptySubtitle}>Try another title or switch the readiness filter.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}