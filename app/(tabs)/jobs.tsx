import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Keyboard } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { JobSeekerRoute } from '../../components/ProtectedRoute';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useJobStore } from '../../src/store/useJobStore';
import { Search, MapPin, Briefcase, DollarSign, Clock, Heart, Bookmark, Filter } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function JobsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user } = useAuthStore();
  const { jobs, featuredJobs, savedJobs, appliedJobIds, getJobs, getFeaturedJobs, saveJob, fetchAppliedJobIds, loading } = useJobStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    jobType: '',
    location: '',
    experienceLevel: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      getJobs();
      getFeaturedJobs();
      if (user?.role === 'job_seeker') {
        fetchAppliedJobIds();
      }
    }, [])
  );

  const handleSearch = () => {
    getJobs({
      search: searchQuery,
      ...selectedFilters,
    });
  };

  const handleSaveJob = async (jobId: string) => {
    const result = await saveJob(jobId);
    if (result.success) {
      showAlert('Success', result.saved ? 'Job saved successfully' : 'Job removed from saved');
    } else {
      showAlert('Error', result.error || 'Failed to save job');
    }
  };

  const isJobSaved = (jobId: string) => {
    return savedJobs.some((sj: any) => sj.jobId === jobId);
  };

  const isJobApplied = (jobId: string) => {
    return appliedJobIds.includes(jobId);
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
      marginBottom: 16,
    },
    searchRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 12,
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
    searchButton: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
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
    filterSection: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    filterTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    filterRow: {
      marginBottom: 8,
    },
    filterChip: {
      backgroundColor: theme.surfaceLight,
      borderRadius: 8,
      paddingHorizontal: 12,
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
      fontSize: 12,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    filterChipTextActive: {
      color: '#fff',
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 14,
      paddingHorizontal: 24,
    },
    featuredSection: {
      marginBottom: 24,
    },
    featuredScroll: {
      paddingHorizontal: 24,
    },
    featuredRow: {
      flexDirection: 'row',
      gap: 12,
    },
    featuredCard: {
      width: 280,
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    featuredBadge: {
      backgroundColor: theme.accent,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 4,
      alignSelf: 'flex-start',
      marginBottom: 8,
    },
    featuredBadgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#fff',
    },
    jobTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    companyName: {
      fontSize: 13,
      color: theme.textMuted,
      marginBottom: 8,
    },
    jobMeta: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      marginBottom: 12,
    },
    jobMetaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    jobMetaText: {
      fontSize: 12,
      color: theme.textSecondary,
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
    jobCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    jobCardTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      flex: 1,
      marginRight: 8,
    },
    saveButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.surfaceLight,
    },
    saveButtonActive: {
      backgroundColor: theme.secondary + '20',
    },
    jobCardCompany: {
      fontSize: 13,
      color: theme.textMuted,
      marginBottom: 12,
    },
    jobCardMeta: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      marginBottom: 12,
    },
    jobCardMetaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    jobCardMetaText: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    applyButton: {
      backgroundColor: theme.secondary,
      borderRadius: 10,
      paddingVertical: 10,
      alignItems: 'center',
    },
    applyButtonApplied: {
      backgroundColor: '#10b98120',
    },
    applyButtonText: {
      color: '#fff',
      fontSize: 14,
      fontWeight: '700',
    },
    applyButtonTextApplied: {
      color: '#10b981',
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

  const JobTypeFilters = ['Full-time', 'Part-time', 'Contract', 'Remote'];
  const ExperienceFilters = ['Entry', 'Mid', 'Senior', 'Lead'];

  return (
    <JobSeekerRoute>
      <KeyboardAvoidingWrapper style={s.container} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
        <Text style={s.headerTitle}>Find Your Dream Job</Text>
        
        {/* Search */}
        <View style={s.searchSection}>
          <View style={s.searchRow}>
            <TextInput
              style={s.searchInput}
              placeholder="Search jobs, skills, companies..."
              placeholderTextColor={theme.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            <TouchableOpacity style={s.searchButton} onPress={handleSearch}>
              <Search size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={s.filterButton} onPress={() => setShowFilters(!showFilters)}>
              <Filter size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Filters */}
          {showFilters && (
            <View style={s.filterSection}>
              <Text style={s.filterTitle}>Job Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
                {JobTypeFilters.map(filter => (
                  <TouchableOpacity
                    key={filter}
                    style={[
                      s.filterChip,
                      selectedFilters.jobType === filter.toLowerCase() && s.filterChipActive
                    ]}
                    onPress={() => setSelectedFilters({
                      ...selectedFilters,
                      jobType: selectedFilters.jobType === filter.toLowerCase() ? '' : filter.toLowerCase()
                    })}
                  >
                    <Text style={[
                      s.filterChipText,
                      selectedFilters.jobType === filter.toLowerCase() && s.filterChipTextActive
                    ]}>{filter}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={[s.filterTitle, { marginTop: 12 }]}>Experience Level</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
                {ExperienceFilters.map(filter => (
                  <TouchableOpacity
                    key={filter}
                    style={[
                      s.filterChip,
                      selectedFilters.experienceLevel === filter.toLowerCase() && s.filterChipActive
                    ]}
                    onPress={() => setSelectedFilters({
                      ...selectedFilters,
                      experienceLevel: selectedFilters.experienceLevel === filter.toLowerCase() ? '' : filter.toLowerCase()
                    })}
                  >
                    <Text style={[
                      s.filterChipText,
                      selectedFilters.experienceLevel === filter.toLowerCase() && s.filterChipTextActive
                    ]}>{filter}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </View>

      {/* Featured Jobs */}
      {featuredJobs.length > 0 && (
        <View style={s.featuredSection}>
          <Text style={s.sectionTitle}>Featured Jobs</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.featuredScroll}>
            <View style={s.featuredRow}>
              {featuredJobs.map((job: any) => (
                <TouchableOpacity
                  key={job._id}
                  style={s.featuredCard}
                  onPress={() => router.push(`/jobs/${job._id}`)}
                >
                  <View style={s.featuredBadge}>
                    <Text style={s.featuredBadgeText}>FEATURED</Text>
                  </View>
                  <Text style={s.jobTitle} numberOfLines={1}>{job.title}</Text>
                  <Text style={s.companyName} numberOfLines={1}>{job.companyName}</Text>
                  <View style={s.jobMeta}>
                    <View style={s.jobMetaItem}>
                      <MapPin size={14} color={theme.textSecondary} />
                      <Text style={s.jobMetaText} numberOfLines={1}>{job.location}</Text>
                    </View>
                    <View style={s.jobMetaItem}>
                      <Briefcase size={14} color={theme.textSecondary} />
                      <Text style={s.jobMetaText}>{job.jobType}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* All Jobs */}
      <Text style={s.sectionTitle}>All Jobs</Text>
      
      {loading ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={theme.secondary} />
        </View>
      ) : jobs.length === 0 ? (
        <View style={s.emptyContainer}>
          <Briefcase size={48} color={theme.textMuted} style={s.emptyIcon} />
          <Text style={s.emptyTitle}>No Jobs Found</Text>
          <Text style={s.emptySubtitle}>Try adjusting your search criteria or filters</Text>
        </View>
      ) : (
        jobs.map((job: any) => (
          <TouchableOpacity
            key={job._id}
            style={s.jobCard}
            onPress={() => router.push(`/jobs/${job._id}`)}
          >
            <View style={s.jobCardHeader}>
              <Text style={s.jobCardTitle} numberOfLines={2}>{job.title}</Text>
              <TouchableOpacity
                style={[s.saveButton, isJobSaved(job._id) && s.saveButtonActive]}
                onPress={() => handleSaveJob(job._id)}
              >
                <Heart size={18} color={isJobSaved(job._id) ? theme.secondary : theme.textSecondary} fill={isJobSaved(job._id) ? theme.secondary : 'none'} />
              </TouchableOpacity>
            </View>
            <Text style={s.jobCardCompany}>{job.companyName}</Text>
            <View style={s.jobCardMeta}>
              <View style={s.jobCardMetaItem}>
                <MapPin size={14} color={theme.textSecondary} />
                <Text style={s.jobCardMetaText} numberOfLines={1}>{job.location}</Text>
              </View>
              <View style={s.jobCardMetaItem}>
                <Briefcase size={14} color={theme.textSecondary} />
                <Text style={s.jobCardMetaText}>{job.jobType}</Text>
              </View>
              {job.salaryRange.min > 0 && (
                <View style={s.jobCardMetaItem}>
                  <DollarSign size={14} color={theme.textSecondary} />
                  <Text style={s.jobCardMetaText}>
                    ${job.salaryRange.min.toLocaleString()} - ${job.salaryRange.max.toLocaleString()}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              style={[s.applyButton, isJobApplied(job._id) && s.applyButtonApplied]}
              onPress={() => router.push(`/jobs/${job._id}`)}
            >
              <Text style={[s.applyButtonText, isJobApplied(job._id) && s.applyButtonTextApplied]}>{isJobApplied(job._id) ? 'Applied' : 'View Details'}</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))
      )}
    </KeyboardAvoidingWrapper>
    </JobSeekerRoute>
  );
}