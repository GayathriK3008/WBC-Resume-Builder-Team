import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { useAlert } from "@/src/hooks/useAlert";
import { useFocusEffect, useRouter } from "expo-router";
import {
  Award,
  Copy,
  Edit2,
  FileText,
  Plus,
  Share2,
  Trash2,
} from "lucide-react-native";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useResumeStore } from "../../src/store/useResumeStore";

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function ResumeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user, logout } = useAuthStore();
  const {
    resumes,
    fetchMyResumes,
    deleteResume,
    cloneResume,
    createNewResume,
    loading,
  } = useResumeStore();
  // console.log('resumes in child', resumes[0].basicInfo.name)
  useFocusEffect(
    React.useCallback(() => {
      fetchMyResumes();
    }, []),
  );
  const handleCreateNew = async () => {
    if (loading) return;

    const newResume = await createNewResume("My Resume", "classic");

    if (newResume) {
      router.push({
        pathname: "/resume/editor",
        params: { id: newResume._id },
      });
    } else {
      showAlert("Error", "Failed to create resume. Check connection.");
    }
  };

  const handleEdit = (id) => {
    router.push({ pathname: "/resume/editor", params: { id } });
  };

  const handleClone = (id, title) => {
    showAlert("Clone Resume", `Are you sure you want to clone "${title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clone",
        onPress: async () => {
          const success = await cloneResume(id);
          if (success) {
            showAlert("Success", "Resume cloned successfully!");
            fetchMyResumes();
          } else {
            showAlert("Error", "Failed to clone resume.");
          }
        },
      },
    ]);
  };

  const handleDelete = (id, title) => {
    showAlert(
      "Delete Resume",
      `Are you sure you want to delete "${title}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const success = await deleteResume(id);
            if (success) {
              showAlert("Success", "Resume deleted successfully!");
            } else {
              showAlert("Error", "Failed to delete resume.");
            }
          },
        },
      ],
    );
  };

  const handleExport = (id) => {
    router.push({ pathname: "/resume/export", params: { id } });
  };

  const calculateProgress = (resume) => {
    let score = 0;
    if (resume.basicInfo?.name && resume.basicInfo?.summary) score += 1;
    if (resume.education?.length > 0) score += 1;
    if (resume.experience?.length > 0) score += 1;
    if (resume.skills?.length > 0) score += 1;
    if (resume.projects?.length > 0) score += 1;
    if (resume.certifications?.length > 0) score += 1;
    return Math.round((score / 6) * 100);
  };

  const s = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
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
      fontWeight: "500",
    },
    titleCount: {
      fontSize: 26,
      fontWeight: "800",
      color: theme.textPrimary,
      marginTop: 2,
    },
    createHeaderBtn: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 10,
      flexDirection: "row",
      alignItems: "center",
    },
    createHeaderBtnText: {
      color: "#fff",
      fontSize: 13,
      fontWeight: "700",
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
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    cardHeaderLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      marginRight: 12,
    },
    cardIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: theme.primary + "20",
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.textPrimary,
      flex: 1,
    },
    templateTag: {
      fontSize: 11,
      fontWeight: "700",
      color: theme.secondary,
      backgroundColor: theme.secondary + "15",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      textTransform: "uppercase",
      letterSpacing: 0.3,
    },
    progressSection: {
      marginBottom: 16,
    },
    progressTextContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    progressLabel: {
      fontSize: 12,
      color: theme.textMuted,
    },
    progressValue: {
      fontSize: 12,
      fontWeight: "700",
      color: theme.accent,
    },
    progressBarBg: {
      height: 6,
      backgroundColor: theme.cardBorder,
      borderRadius: 3,
      overflow: "hidden",
    },
    progressBarFill: {
      height: "100%",
      backgroundColor: theme.accent,
      borderRadius: 3,
    },
    dateText: {
      fontSize: 11,
      color: theme.textMuted,
      marginBottom: 16,
    },
    actionRow: {
      flexDirection: "row",
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
      paddingTop: 14,
      gap: 8,
    },
    actionButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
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
      backgroundColor: theme.error + "15",
      borderColor: theme.error + "30",
    },
    actionText: {
      color: theme.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 80,
      paddingHorizontal: 24,
    },
    emptyIconWrap: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.primary + "15",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 20,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.textPrimary,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: theme.textMuted,
      textAlign: "center",
      lineHeight: 20,
      marginBottom: 28,
      paddingHorizontal: 20,
    },
    createBtn: {
      backgroundColor: theme.secondary,
      borderRadius: 14,
      paddingHorizontal: 28,
      paddingVertical: 14,
      flexDirection: "row",
      alignItems: "center",
    },
    createBtnText: {
      color: "#fff",
      fontSize: 15,
      fontWeight: "700",
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      color: theme.textMuted,
      marginTop: 12,
      fontSize: 14,
    },
  });

  const renderResumeCard = ({ item }: { item: any }) => {
    const progress = calculateProgress(item);
    return (
      <View style={s.resumeCard}>
        <View style={s.cardHeader}>
          <View style={s.cardHeaderLeft}>
            <View style={s.cardIcon}>
              <FileText size={20} color={theme.primary} />
            </View>
            <Text style={s.cardTitle} numberOfLines={1}>
              {item.basicInfo.name || item.title}
            </Text>
          </View>
          <Text style={s.templateTag}>{item.templateId}</Text>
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

        <Text style={s.dateText}>
          Last updated: {new Date(item.updatedAt).toLocaleDateString()}
        </Text>

        <View style={s.actionRow}>
          <TouchableOpacity
            style={s.actionButton}
            onPress={() => handleEdit(item._id)}
          >
            <Edit2 size={14} color={theme.textSecondary} />
            <Text style={s.actionText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.actionButton}
            onPress={() => handleClone(item._id, item.title)}
          >
            <Copy size={14} color={theme.textSecondary} />
            <Text style={s.actionText}>Clone</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.actionButton}
            onPress={() => handleExport(item._id)}
          >
            <Share2 size={14} color={theme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.actionButton, s.actionButtonDelete]}
            onPress={() => handleDelete(item._id, item.title)}
          >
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
          <Text style={s.titleLabel}>My Resumes</Text>
          <Text style={s.titleCount}>
            {resumes?.length || 0} Resume
            {(resumes?.length || 0) !== 1 ? "s" : ""}
          </Text>
        </View>
        <TouchableOpacity style={s.createHeaderBtn} onPress={handleCreateNew}>
          <Plus size={18} color="#fff" />
          <Text style={s.createHeaderBtnText}>Create</Text>
        </TouchableOpacity>
      </View>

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
            Create your first AI-assisted resume to stand out to recruiters and
            get hired faster.
          </Text>
          <TouchableOpacity style={s.createBtn} onPress={handleCreateNew}>
            <Plus size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={s.createBtnText}>Create Resume</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={resumes}
          keyExtractor={(item) => item._id}
          renderItem={renderResumeCard}
          contentContainerStyle={s.listContainer}
          refreshing={loading}
          onRefresh={fetchMyResumes}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
