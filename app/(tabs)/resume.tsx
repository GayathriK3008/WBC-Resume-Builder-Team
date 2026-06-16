import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useResumeStore } from '../../src/store/useResumeStore';
import { Plus, Edit2, Copy, Trash2, FileText, Share2, LogOut, ChevronRight, Award } from 'lucide-react-native';
import { useAlert } from '@/src/hooks/useAlert';

export default function DashboardScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { user, logout, token, clearAuthData } = useAuthStore();
  const { resumes, fetchMyResumes, deleteResume, cloneResume, loading } = useResumeStore();
console.log('User:', user, token);
  // Refresh list when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      fetchMyResumes();
    }, [])
  );

  const handleCreateNew = () => {
    router.push('/resume/select-template');
  };

  const handleEdit = (id) => {
    router.push({
      pathname: '/resume/editor',
      params: { id }
    });
  };

  const handleClone = async (id, title) => {
    showAlert(
      'Clone Resume',
      `Are you sure you want to clone "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clone', 
          onPress: async () => {
            const success = await cloneResume(id);
            if (success) {
              showAlert('Success', 'Resume cloned successfully!');
              fetchMyResumes();
            } else {
              showAlert('Error', 'Failed to clone resume.');
            }
          }
        }
      ]
    );
  };

  const handleDelete = (id, title) => {
    showAlert(
      'Delete Resume',
      `Are you sure you want to delete "${title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            const success = await deleteResume(id);
            if (success) {
              showAlert('Success', 'Resume deleted successfully!');
            } else {
              showAlert('Error', 'Failed to delete resume.');
            }
          }
        }
      ]
    );
  };

  const handleExport = (id) => {
    router.push({
      pathname: '/resume/export',
      params: { id }
    });
  };

  const handleLogout = () => {
    console.log('Logging out user:', user);
    // logout() 
    showAlert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => logout() }
      ]
    );
  };

  // Helper to calculate progress percentage of a resume
  const calculateProgress = (resume) => {
    let score = 0;
    let max = 6;

    if (resume.basicInfo?.name && resume.basicInfo?.summary) score += 1;
    if (resume.education && resume.education.length > 0) score += 1;
    if (resume.experience && resume.experience.length > 0) score += 1;
    if (resume.skills && resume.skills.length > 0) score += 1;
    if (resume.projects && resume.projects.length > 0) score += 1;
    if (resume.certifications && resume.certifications.length > 0) score += 1;

    return Math.round((score / max) * 100);
  };

  const renderResumeCard = ({ item }) => {
    const progress = calculateProgress(item);
    
    return (
      <View style={styles.resumeCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <FileText size={22} color="#38bdf8" />
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          </View>
          <Text style={styles.templateTag}>{item.templateId}</Text>
        </View>

        {/* Completion Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressTextContainer}>
            <Text style={styles.progressLabel}>Completion Progress</Text>
            <Text style={styles.progressValue}>{progress}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
          </View>
        </View>

        <Text style={styles.dateText}>
          Last updated: {new Date(item.updatedAt).toLocaleDateString()}
        </Text>

        {/* Quick Action Buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(item._id)}>
            <Edit2 size={16} color="#e2e8f0" />
            <Text style={styles.actionText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => handleClone(item._id, item.title)}>
            <Copy size={16} color="#e2e8f0" />
            <Text style={styles.actionText}>Clone</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => handleExport(item._id)}>
            <Share2 size={16} color="#e2e8f0" />
            <Text style={styles.actionText}>Export</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={() => handleDelete(item._id, item.title)}>
            <Trash2 size={16} color="#f87171" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Profile Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Hello,</Text>
          <Text style={styles.nameText}>{user?.name || 'Job Seeker'}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#f87171" />
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>My Resumes</Text>

        {loading && resumes.length === 0 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#0284c7" />
            <Text style={styles.loadingText}>Fetching your resumes...</Text>
          </View>
        ) : resumes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Award size={64} color="#334155" style={{ marginBottom: 16 }} />
            <Text style={styles.emptyTitle}>No Resumes Found</Text>
            <Text style={styles.emptySubtitle}>
              Create your first AI-assisted resume to stand out to recruiters and get hired.
            </Text>
            <TouchableOpacity style={styles.createBtn} onPress={handleCreateNew}>
              <Plus size={20} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.createBtnText}>Create Resume</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={resumes}
            keyExtractor={(item) => item._id}
            renderItem={renderResumeCard}
            contentContainerStyle={styles.listContainer}
            refreshing={loading}
            onRefresh={fetchMyResumes}
          />
        )}
      </View>

      {/* Floating Create Button */}
      {resumes.length > 0 && (
        <TouchableOpacity style={styles.fab} onPress={handleCreateNew}>
          <Plus size={24} color="#ffffff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a', // Slate 900
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  nameText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#f8fafc',
  },
  logoutButton: {
    padding: 10,
    backgroundColor: 'rgba(248, 113, 113, 0.1)',
    borderRadius: 12,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#cbd5e1',
    marginBottom: 16,
  },
  listContainer: {
    paddingBottom: 100,
  },
  resumeCard: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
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
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    marginLeft: 10,
    flex: 1,
  },
  templateTag: {
    fontSize: 11,
    fontWeight: '600',
    color: '#38bdf8',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    textTransform: 'uppercase',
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
    color: '#94a3b8',
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#38bdf8',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#1e293b',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#0284c7', // Sky 600
    borderRadius: 3,
  },
  dateText: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: 14,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e293b',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderRadius: 10,
    height: 36,
    gap: 4,
  },
  actionText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 0,
    width: 36,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    color: '#94a3b8',
    marginTop: 12,
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.3)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.03)',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0284c7',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  createBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    backgroundColor: '#0284c7',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
});
