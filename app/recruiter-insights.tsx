import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, BarChart3, Briefcase, Calendar, Eye, RefreshCw, Users } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { RecruiterRoute } from '../components/ProtectedRoute';
import { useRecruiterStore } from '../src/store/useRecruiterStore';
import { getJobPerformanceInsight } from '../src/utils/recruiterInsights';

type JobInsightItem = {
  id: string;
  title: string;
  views: number;
  applications: number;
  applicationRate: number;
  recommendation: string;
  stageCounts?: Record<string, number>;
};

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function RecruiterInsightsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { getMyJobs, getJobInsights, getRecruiterPipeline, getRecruiterInterviews } = useRecruiterStore();
  const [items, setItems] = useState<JobInsightItem[]>([]);
  const [pipeline, setPipeline] = useState<Record<string, number>>({});
  const [interviews, setInterviews] = useState<any[]>([]);
  const [interviewsError, setInterviewsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadInsights = useCallback(async () => {
    setLoading(true);
    setError(null);
    const jobsResult = await getMyJobs();
    if (!jobsResult.success) {
      setError(jobsResult.error || 'Unable to load your jobs.');
      setLoading(false);
      return;
    }

    const pipelineResult = await getRecruiterPipeline();
    if (!pipelineResult.success) {
      setError(pipelineResult.error || 'Unable to load your application pipeline.');
      setLoading(false);
      return;
    }

    setPipeline(pipelineResult.stages || {});
    const interviewsResult = await getRecruiterInterviews();
    setInterviews(interviewsResult.success ? interviewsResult.interviews || [] : []);
    setInterviewsError(interviewsResult.success ? null : interviewsResult.error || 'Unable to load upcoming interviews.');
    const jobs = (jobsResult.jobs || []).filter((job: any) => job?._id);
    const results = await Promise.all(jobs.map(async (job: any) => {
      const result = await getJobInsights(job._id);
      if (!result.success) {
        return { error: result.error || `Unable to load insights for ${job.title || 'a job'}.` };
      }

      const insights = result.insights || {};
      const views = Number(insights.views ?? job.views ?? 0);
      const applications = Number(insights.applicationsCount ?? job.applicationsCount ?? 0);
      const fallback = getJobPerformanceInsight(views, applications);
      return {
        item: {
          id: job._id,
          title: job.title || 'Untitled job',
          views,
          applications,
          applicationRate: Number(insights.applicationRate ?? fallback.applicationRate),
          recommendation: insights.recommendation || fallback.recommendation,
          stageCounts: insights.stages,
        },
      };
    }));

    const failedResult = results.find((result) => 'error' in result);
    if (failedResult && 'error' in failedResult) {
      setError(failedResult.error);
      setLoading(false);
      return;
    }

    setItems(results.flatMap((result) => ('item' in result ? [result.item] : [])));
    setLoading(false);
  }, [getMyJobs, getJobInsights, getRecruiterPipeline, getRecruiterInterviews]);

  useFocusEffect(React.useCallback(() => {
    void loadInsights();
  }, [loadInsights]));

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    content: { paddingBottom: 40 },
    header: { paddingHorizontal: 24, paddingTop: 56, paddingBottom: 20 },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
    backButton: {
      width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
      backgroundColor: theme.cardBg, borderWidth: 1, borderColor: theme.cardBorder,
    },
    title: { flex: 1, fontSize: 24, fontWeight: '800', color: theme.textPrimary },
    subtitle: { fontSize: 14, color: theme.textSecondary },
    section: { paddingHorizontal: 24, marginBottom: 20 },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: theme.textPrimary, marginBottom: 12 },
    summary: { flexDirection: 'row', gap: 12 },
    summaryCard: {
      flex: 1, alignItems: 'center', padding: 18, backgroundColor: theme.cardBg,
      borderRadius: 16, borderWidth: 1, borderColor: theme.cardBorder,
    },
    summaryValue: { fontSize: 25, fontWeight: '800', color: theme.textPrimary, marginTop: 8 },
    summaryLabel: { fontSize: 12, color: theme.textMuted, marginTop: 4, textAlign: 'center' },
    card: {
      backgroundColor: theme.cardBg, borderRadius: 16, padding: 16, marginBottom: 12,
      borderWidth: 1, borderColor: theme.cardBorder,
    },
    jobTitle: { fontSize: 16, fontWeight: '700', color: theme.textPrimary, marginBottom: 12 },
    metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 12 },
    metric: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    metricText: { fontSize: 13, color: theme.textSecondary, fontWeight: '600' },
    recommendation: { fontSize: 13, color: theme.textSecondary, lineHeight: 19 },
    empty: { alignItems: 'center', padding: 32, backgroundColor: theme.cardBg, borderRadius: 16 },
    emptyText: { textAlign: 'center', color: theme.textSecondary, marginTop: 10, lineHeight: 20 },
    retry: {
      flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12,
      alignSelf: 'center', backgroundColor: theme.cardBg, borderRadius: 10,
    },
    retryText: { color: theme.secondary, fontWeight: '700' },
    stageRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    stageChip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 16, backgroundColor: theme.surfaceLight },
    stageText: { fontSize: 12, fontWeight: '600', color: theme.textSecondary },
    interviewCard: {
      flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14,
      backgroundColor: theme.cardBg, borderRadius: 14, marginBottom: 10,
      borderWidth: 1, borderColor: theme.cardBorder,
    },
    interviewInfo: { flex: 1 },
    interviewTitle: { fontSize: 14, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 },
    interviewMeta: { fontSize: 12, color: theme.textSecondary, marginBottom: 3 },
  });

  const totalApplications = items.reduce((sum, item) => sum + item.applications, 0);
  const totalViews = items.reduce((sum, item) => sum + item.views, 0);
  const averageRate = totalViews ? Math.round((totalApplications / totalViews) * 100) : 0;
  const upcomingInterviews = interviews
    .filter((interview) => {
      const date = new Date(interview.scheduledDate);
      return !Number.isNaN(date.getTime()) && date > new Date() && interview.status !== 'cancelled';
    })
    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
    .slice(0, 5);
  const stageLabels: Record<string, string> = {
    pending: 'Applied',
    reviewed: 'Under Review',
    shortlisted: 'Shortlisted',
    interview: 'Interview',
    offered: 'Selected',
    rejected: 'Rejected',
    hired: 'Hired',
    withdrawn: 'Withdrawn',
  };

  return (
    <RecruiterRoute>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()} accessibilityLabel="Go back">
            <ArrowLeft size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          <Text style={styles.title}>Hiring Insights</Text>
        </View>
        <Text style={styles.subtitle}>Understand how your job posts are performing.</Text>
      </View>

      {loading ? (
        <View style={styles.empty}><ActivityIndicator size="large" color={theme.secondary} /></View>
      ) : error ? (
        <View style={styles.section}>
          <View style={styles.empty}>
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity style={styles.retry} onPress={() => void loadInsights()}>
              <RefreshCw size={16} color={theme.secondary} />
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recruiting Overview</Text>
            <View style={styles.summary}>
              <View style={styles.summaryCard}>
                <Briefcase size={21} color={theme.primary} />
                <Text style={styles.summaryValue}>{items.length}</Text>
                <Text style={styles.summaryLabel}>Tracked Jobs</Text>
              </View>
              <View style={styles.summaryCard}>
                <Users size={21} color={theme.secondary} />
                <Text style={styles.summaryValue}>{totalApplications}</Text>
                <Text style={styles.summaryLabel}>Applications</Text>
              </View>
            </View>
            <View style={[styles.summaryCard, { marginTop: 12 }]}>
              <Eye size={21} color={theme.primary} />
              <Text style={styles.summaryValue}>{totalViews}</Text>
              <Text style={styles.summaryLabel}>Views • {averageRate}% view-to-application rate</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Candidate Pipeline</Text>
            <View style={styles.card}>
              <View style={styles.stageRow}>
                {Object.entries(stageLabels).map(([key, label]) => (
                  <View key={key} style={styles.stageChip}>
                    <Text style={styles.stageText}>{label}: {pipeline[key] || 0}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upcoming Interviews</Text>
            {interviewsError ? <Text style={styles.recommendation}>{interviewsError}</Text> : null}
            {upcomingInterviews.length ? upcomingInterviews.map((interview) => {
              const application = interview.applicationId || {};
              const scheduledDate = new Date(interview.scheduledDate);
              return (
                <View key={interview._id} style={styles.interviewCard}>
                  <Calendar size={18} color={theme.secondary} />
                  <View style={styles.interviewInfo}>
                    <Text style={styles.interviewTitle}>
                      {application.applicantName || application.applicantId?.name || 'Candidate'}
                    </Text>
                    <Text style={styles.interviewMeta}>
                      {application.jobTitle || application.jobId?.title || 'Interview'} • {interview.type || 'Interview'}
                    </Text>
                    <Text style={styles.interviewMeta}>
                      {scheduledDate.toLocaleString()} • {interview.duration || 60} min
                    </Text>
                  </View>
                </View>
              );
            }) : !interviewsError ? (
              <View style={styles.empty}>
                <Calendar size={26} color={theme.textMuted} />
                <Text style={styles.emptyText}>No upcoming interviews scheduled.</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Job Performance</Text>
            {items.length ? items.map((item) => (
              <View key={item.id} style={styles.card}>
                <Text style={styles.jobTitle}>{item.title}</Text>
                <View style={styles.metrics}>
                  <View style={styles.metric}>
                    <Eye size={15} color={theme.textMuted} />
                    <Text style={styles.metricText}>{item.views} views</Text>
                  </View>
                  <View style={styles.metric}>
                    <Users size={15} color={theme.textMuted} />
                    <Text style={styles.metricText}>{item.applications} applications</Text>
                  </View>
                  <View style={styles.metric}>
                    <BarChart3 size={15} color={theme.textMuted} />
                    <Text style={styles.metricText}>{item.applicationRate}% conversion</Text>
                  </View>
                </View>
                <Text style={styles.recommendation}>{item.recommendation}</Text>
              </View>
            )) : (
              <View style={styles.empty}>
                <Briefcase size={28} color={theme.textMuted} />
                <Text style={styles.emptyText}>Post a job to see performance insights.</Text>
              </View>
            )}
          </View>
        </>
      )}
    </ScrollView>
    </RecruiterRoute>
  );
}
