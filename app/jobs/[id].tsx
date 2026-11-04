import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Modal, Image, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useJobStore } from '../../src/store/useJobStore';
import { useResumeStore } from '../../src/store/useResumeStore';
import { ArrowLeft, MapPin, Briefcase, DollarSign, Clock, Building2, Heart, Share2, Check, FileText } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import api from '../../src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function JobDetailsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { id } = useLocalSearchParams();
  const jobId = Array.isArray(id) ? id[0] : id;
  const { user } = useAuthStore();
  const { currentJob, getJobById, getSimilarJobs, applyToJob, saveJob, appliedJobIds, fetchAppliedJobIds, loading } = useJobStore();
  const { resumes, fetchMyResumes } = useResumeStore();

  const [similarJobs, setSimilarJobs] = useState<any[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedResume, setSelectedResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (jobId) {
      loadJobDetails(jobId);
      if (user?.role === 'job_seeker') {
        fetchAppliedJobIds();
      }
    }
  }, [jobId]);

  useEffect(() => {
    if (showApplyModal && user?.role === 'job_seeker') {
      fetchMyResumes();
    }
  }, [showApplyModal]);

  const loadJobDetails = async (jobId: string) => {
    const result = await getJobById(jobId);
    if (result.success) {
      const similarResult = await getSimilarJobs(jobId);
      if (similarResult.success) {
        setSimilarJobs(similarResult.jobs);
      }
    }
  };

  const handleApply = async () => {
    if (!selectedResume) {
      showAlert('Resume Required', 'Please select a resume to apply with');
      return;
    }

    setApplying(true);
    const result = await applyToJob({
      jobId: jobId,
      resumeId: selectedResume,
      coverLetter,
    });
    setApplying(false);

    if (result.success) {
      showAlert('Success', 'Application submitted successfully!');
      setShowApplyModal(false);
      setSelectedResume('');
      setCoverLetter('');
      router.push('/(tabs)/applications');
    } else {
      showAlert('Error', result.error || 'Failed to submit application');
    }
  };

  const handleSaveJob = async () => {
    const result = await saveJob(jobId);
    if (result.success) {
      setIsSaved(result.saved);
      showAlert('Success', result.saved ? 'Job saved successfully' : 'Job removed from saved');
    } else {
      showAlert('Error', result.error || 'Failed to save job');
    }
  };

  const recruiterName = currentJob?.companyId?.name || currentJob?.companyName || 'Unknown';
  const recruiterAvatar = currentJob?.companyId?.avatar;
  const recruiterProfile = currentJob?.companyId?.recruiterProfile;
  const alreadyApplied = appliedJobIds.includes(jobId || '');

  const s = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 16,
      backgroundColor: theme.background,
    },
    backButton: {
      padding: 8,
      marginRight: 12,
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    headerTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    headerActions: {
      flexDirection: 'row',
      gap: 8,
    },
    headerButton: {
      padding: 8,
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    content: {
      paddingHorizontal: 24,
    },
    jobHeader: {
      marginBottom: 24,
    },
    jobTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    companyName: {
      fontSize: 16,
      color: theme.textSecondary,
      marginBottom: 16,
    },
    recruiterCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      marginBottom: 16,
    },
    recruiterAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.surfaceLight,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    recruiterAvatarImage: {
      width: 48,
      height: 48,
      borderRadius: 24,
    },
    recruiterInfo: {
      flex: 1,
    },
    recruiterName: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    recruiterRole: {
      fontSize: 12,
      color: theme.textMuted,
    },
    recruiterCompany: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    sectionContent: {
      fontSize: 14,
      color: theme.textSecondary,
      lineHeight: 22,
    },
    metaSection: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginBottom: 24,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    metaIcon: {
      marginRight: 8,
    },
    metaText: {
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    skillsSection: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 24,
    },
    skillTag: {
      backgroundColor: theme.primary + '15',
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: theme.primary + '30',
    },
    skillText: {
      fontSize: 12,
      color: theme.primary,
      fontWeight: '600',
    },
    similarSection: {
      marginBottom: 24,
    },
    similarCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    similarTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    similarCompany: {
      fontSize: 12,
      color: theme.textMuted,
      marginBottom: 8,
    },
    similarMeta: {
      flexDirection: 'row',
      gap: 12,
    },
    similarMetaText: {
      fontSize: 11,
      color: theme.textSecondary,
    },
    footer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.background,
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
    },
    footerButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    saveButtonFooter: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    applyButton: {
      flex: 1,
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    applyButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    errorText: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      marginBottom: 16,
    },
    // Apply Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '85%',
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
      flex: 1,
      marginRight: 12,
    },
    modalClose: {
      fontSize: 16,
      color: theme.secondary,
      fontWeight: '600',
    },
    modalBody: {
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    modalSection: {
      marginBottom: 20,
    },
    modalSectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    resumeCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 16,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      flexDirection: 'row',
      alignItems: 'center',
    },
    resumeCardSelected: {
      borderColor: theme.secondary,
      backgroundColor: theme.secondary + '10',
    },
    resumeIcon: {
      marginRight: 12,
    },
    resumeInfo: {
      flex: 1,
    },
    resumeName: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    resumeMeta: {
      fontSize: 12,
      color: theme.textMuted,
    },
    resumeCheck: {
      marginLeft: 8,
    },
    noResumeCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 24,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
    },
    noResumeText: {
      fontSize: 14,
      color: theme.textMuted,
      textAlign: 'center',
      marginBottom: 12,
    },
    createResumeButton: {
      backgroundColor: theme.secondary,
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    createResumeButtonText: {
      color: '#fff',
      fontSize: 13,
      fontWeight: '600',
    },
    coverLetterInput: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: theme.textPrimary,
      fontSize: 14,
      minHeight: 80,
      textAlignVertical: 'top',
    },
    applySubmitButton: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    applySubmitButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
    },
    appliedBadge: {
      flex: 1,
      backgroundColor: '#10b98120',
      borderRadius: 12,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    appliedBadgeText: {
      color: '#10b981',
      fontSize: 16,
      fontWeight: '700',
    },
  });

  if (loading && !currentJob) {
    return (
      <View style={s.loadingContainer}>
        <ActivityIndicator size="large" color={theme.secondary} />
      </View>
    );
  }

  if (!currentJob) {
    return (
      <View style={s.errorContainer}>
        <Text style={s.errorText}>Job not found or failed to load</Text>
        <TouchableOpacity style={s.backButton} onPress={() => router.back()}>
          <ArrowLeft size={20} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backButton} onPress={() => router.back()}>
          <ArrowLeft size={20} color={theme.textSecondary} />
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={1}>Job Details</Text>
        <View style={s.headerActions}>
          <TouchableOpacity style={s.headerButton} onPress={handleSaveJob}>
            <Heart size={20} color={isSaved ? theme.secondary : theme.textSecondary} fill={isSaved ? theme.secondary : 'none'} />
          </TouchableOpacity>
          <TouchableOpacity style={s.headerButton}>
            <Share2 size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <View style={s.content}>
        {/* Job Header */}
        <View style={s.jobHeader}>
          <Text style={s.jobTitle}>{currentJob.title}</Text>
          <Text style={s.companyName}>{currentJob.companyName}</Text>
          
          {/* Recruiter Info Card */}
          <View style={s.recruiterCard}>
            <View style={s.recruiterAvatar}>
              {recruiterAvatar ? (
                <Image source={{ uri: recruiterAvatar }} style={s.recruiterAvatarImage} />
              ) : (
                <Building2 size={24} color={theme.textSecondary} />
              )}
            </View>
            <View style={s.recruiterInfo}>
              <Text style={s.recruiterName}>{recruiterName}</Text>
              {recruiterProfile?.companyId?.name ? (
                <Text style={s.recruiterCompany}>{recruiterProfile.companyId.name}</Text>
              ) : (
                <Text style={s.recruiterRole}>Recruiter</Text>
              )}
            </View>
          </View>
        </View>

        {/* Meta Information */}
        <View style={s.metaSection}>
          <View style={s.metaItem}>
            <MapPin size={16} color={theme.textSecondary} style={s.metaIcon} />
            <Text style={s.metaText}>{currentJob.location}</Text>
          </View>
          <View style={s.metaItem}>
            <Briefcase size={16} color={theme.textSecondary} style={s.metaIcon} />
            <Text style={s.metaText}>{currentJob.jobType}</Text>
          </View>
          <View style={s.metaItem}>
            <Clock size={16} color={theme.textSecondary} style={s.metaIcon} />
            <Text style={s.metaText}>{currentJob.experienceLevel}</Text>
          </View>
          {currentJob.salaryRange?.min > 0 && (
            <View style={s.metaItem}>
              <DollarSign size={16} color={theme.textSecondary} style={s.metaIcon} />
              <Text style={s.metaText}>
                ${currentJob.salaryRange.min.toLocaleString()} - ${currentJob.salaryRange.max.toLocaleString()}/{currentJob.salaryRange.period}
              </Text>
            </View>
          )}
        </View>

        {/* Description */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Job Description</Text>
          <Text style={s.sectionContent}>{currentJob.description}</Text>
        </View>

        {/* Requirements */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Requirements</Text>
          <Text style={s.sectionContent}>{currentJob.requirements}</Text>
        </View>

        {/* Responsibilities */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Responsibilities</Text>
          <Text style={s.sectionContent}>{currentJob.responsibilities}</Text>
        </View>

        {/* Benefits */}
        {currentJob.benefits ? (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Benefits</Text>
            <Text style={s.sectionContent}>{currentJob.benefits}</Text>
          </View>
        ) : null}

        {/* Skills */}
        {currentJob.skills && currentJob.skills.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Required Skills</Text>
            <View style={s.skillsSection}>
              {currentJob.skills.map((skill: any, index: number) => (
                <View key={index} style={s.skillTag}>
                  <Text style={s.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Similar Jobs */}
        {similarJobs.length > 0 && (
          <View style={s.similarSection}>
            <Text style={s.sectionTitle}>Similar Jobs</Text>
            {similarJobs.map((job: any) => (
              <TouchableOpacity
                key={job._id}
                style={s.similarCard}
                onPress={() => router.push(`/jobs/${job._id}`)}
              >
                <Text style={s.similarTitle} numberOfLines={1}>{job.title}</Text>
                <Text style={s.similarCompany}>{job.companyName}</Text>
                <View style={s.similarMeta}>
                  <Text style={s.similarMetaText}>{job.location}</Text>
                  <Text style={s.similarMetaText}>•</Text>
                  <Text style={s.similarMetaText}>{job.jobType}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Footer */}
      <View style={s.footer}>
        <View style={s.footerButtons}>
          <TouchableOpacity style={s.saveButtonFooter} onPress={handleSaveJob}>
            <Heart size={22} color={isSaved ? theme.secondary : theme.textSecondary} fill={isSaved ? theme.secondary : 'none'} />
          </TouchableOpacity>
          {alreadyApplied ? (
            <View style={s.appliedBadge}>
              <Check size={18} color="#10b981" />
              <Text style={[s.appliedBadgeText, { marginLeft: 6 }]}>Applied</Text>
            </View>
          ) : (
            <TouchableOpacity style={s.applyButton} onPress={() => setShowApplyModal(true)}>
              <Text style={s.applyButtonText}>Apply Now</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Apply Modal */}
      <Modal
        visible={showApplyModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowApplyModal(false)}
      >
        <TouchableOpacity 
          style={s.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowApplyModal(false)}
        >
          <View style={s.modalContent} onStartShouldSetResponder={() => true}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle} numberOfLines={1}>Apply for {currentJob.title}</Text>
              <TouchableOpacity onPress={() => setShowApplyModal(false)}>
                <Text style={s.modalClose}>Cancel</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={s.modalBody} contentContainerStyle={{ paddingBottom: 16 }}>
              {/* Resume Selection */}
              <View style={s.modalSection}>
                <Text style={s.modalSectionTitle}>Select Resume *</Text>
                {resumes.length === 0 ? (
                  <View style={s.noResumeCard}>
                    <FileText size={32} color={theme.textMuted} />
                    <Text style={s.noResumeText}>No resumes found. Create a resume to apply for jobs.</Text>
                    <TouchableOpacity 
                      style={s.createResumeButton}
                      onPress={() => {
                        setShowApplyModal(false);
                        router.push('/resume/select-template');
                      }}
                    >
                      <Text style={s.createResumeButtonText}>Create Resume</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  resumes.map((resume: any) => (
                    <TouchableOpacity
                      key={resume._id}
                      style={[s.resumeCard, selectedResume === resume._id && s.resumeCardSelected]}
                      onPress={() => setSelectedResume(resume._id)}
                    >
                      <FileText size={20} color={theme.secondary} style={s.resumeIcon} />
                      <View style={s.resumeInfo}>
                        <Text style={s.resumeName} numberOfLines={1}>
                          {resume.basicInfo?.name || resume.title || 'Untitled Resume'}
                        </Text>
                        <Text style={s.resumeMeta}>
                          {resume.templateId || 'Standard'} • Updated {new Date(resume.updatedAt || resume.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      {selectedResume === resume._id && (
                        <Check size={20} color={theme.secondary} style={s.resumeCheck} />
                      )}
                    </TouchableOpacity>
                  ))
                )}
              </View>

              {/* Cover Letter */}
              <View style={s.modalSection}>
                <Text style={s.modalSectionTitle}>Cover Letter (Optional)</Text>
                <TextInput
                  style={[s.coverLetterInput, { color: theme.textPrimary }]}
                  placeholder="Write a brief cover letter..."
                  placeholderTextColor={theme.textMuted}
                  value={coverLetter}
                  onChangeText={setCoverLetter}
                  multiline
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>

            {/* Submit Button - Always visible */}
            <View style={{ paddingHorizontal: 24, paddingBottom: 34, paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.cardBorder }}>
              <TouchableOpacity 
                style={[s.applySubmitButton, (!selectedResume || applying) && { opacity: 0.5 }]} 
                onPress={handleApply}
                disabled={applying || !selectedResume}
              >
                {applying ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={s.applySubmitButtonText}>Submit Application</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}
