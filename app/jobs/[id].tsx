import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useJobStore } from '../../src/store/useJobStore';
import { ArrowLeft, MapPin, Briefcase, DollarSign, Clock, Building2, Users, Send, Heart, Share2 } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function JobDetailsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { id } = useLocalSearchParams();
  const { user } = useAuthStore();
  const { currentJob, getJobById, getSimilarJobs, applyToJob, saveJob, loading } = useJobStore();

  const [similarJobs, setSimilarJobs] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedResume, setSelectedResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    if (id) {
      loadJobDetails(id);
    }
  }, [id]);

  const loadJobDetails = async (jobId) => {
    const result = await getJobById(jobId);
    if (result.success) {
      // Load similar jobs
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

    const result = await applyToJob({
      jobId: id,
      resumeId: selectedResume,
      coverLetter,
    });

    if (result.success) {
      showAlert('Success', 'Application submitted successfully!');
      setShowApplyModal(false);
      router.push('/(tabs)/applications');
    } else {
      showAlert('Error', result.error || 'Failed to submit application');
    }
  };

  const handleSaveJob = async () => {
    const result = await saveJob(id);
    if (result.success) {
      setIsSaved(result.saved);
      showAlert('Success', result.saved ? 'Job saved successfully' : 'Job removed from saved');
    } else {
      showAlert('Error', result.error || 'Failed to save job');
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
    companyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      marginBottom: 16,
    },
    companyLogo: {
      width: 48,
      height: 48,
      borderRadius: 8,
      backgroundColor: theme.surfaceLight,
      marginRight: 12,
    },
    companyInfo: {
      flex: 1,
    },
    companyInfoText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    companyInfoSub: {
      fontSize: 12,
      color: theme.textMuted,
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
    applyButton: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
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
          
          <View style={s.companyCard}>
            <View style={s.companyLogo}>
              {currentJob.companyLogo ? (
                <Text style={{ fontSize: 20 }}>🏢</Text>
              ) : (
                <Building2 size={24} color={theme.textSecondary} />
              )}
            </View>
            <View style={s.companyInfo}>
              <Text style={s.companyInfoText}>{currentJob.companyName}</Text>
              <Text style={s.companyInfoSub}>{currentJob.companyWebsite || 'No website'}</Text>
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
          {currentJob.salaryRange.min > 0 && (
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
        {currentJob.benefits && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Benefits</Text>
            <Text style={s.sectionContent}>{currentJob.benefits}</Text>
          </View>
        )}

        {/* Skills */}
        {currentJob.skills && currentJob.skills.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Required Skills</Text>
            <View style={s.skillsSection}>
              {currentJob.skills.map((skill, index) => (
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
            {similarJobs.map(job => (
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
        <TouchableOpacity style={s.applyButton} onPress={() => setShowApplyModal(true)}>
          <Text style={s.applyButtonText}>Apply Now</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}