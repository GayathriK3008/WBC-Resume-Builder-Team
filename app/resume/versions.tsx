import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useResumeStore } from '../../src/store/useResumeStore';
import { History, RefreshCw, ChevronLeft, ArrowLeft } from 'lucide-react-native';
import { useAlert } from '@/src/hooks/useAlert';

export default function VersionHistoryScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { versions, fetchVersionHistory, restoreVersion, loading } = useResumeStore();

  useEffect(() => {
    if (id) {
      fetchVersionHistory(id);
    }
  }, [id]);

  const handleRestore = (versionId: string, timestamp: string | number | Date) => {
    const timeStr = new Date(timestamp).toLocaleString();
    showAlert(
      'Restore Version',
      `Are you sure you want to restore your resume to the version saved on ${timeStr}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          onPress: async () => {
            const success = await restoreVersion(id, versionId);
            if (success) {
              showAlert('Success', 'Resume reverted to selected version!');
              // Redirect back to editor to see the restored content
              router.replace({
                pathname: '/resume/editor',
                params: { id }
              });
            } else {
              showAlert('Error', 'Failed to restore selected version.');
            }
          }
        }
      ]
    );
  };

  const renderVersionItem = ({ item, index }: { item: any; index: number }) => {
    const date = new Date(item.timestamp);
    const timeLabel = date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconBox}>
            <History size={18} color="#38bdf8" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.versionTitle}>{item.title || 'Untitled Snapshot'}</Text>
            <Text style={styles.versionDate}>{timeLabel}</Text>
          </View>
          <Text style={styles.badge}>v{versions.length - index}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>Template: <Text style={styles.metaValue}>{item.templateId || 'classic'}</Text></Text>
          <Text style={styles.metaText}>
            Sections: <Text style={styles.metaValue}>
              {item.experience?.length || 0} exp, {item.education?.length || 0} edu
            </Text>
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.restoreBtn}
          onPress={() => handleRestore(item._id, item.timestamp)}
          disabled={loading}
        >
          <RefreshCw size={14} color="#0284c7" style={{ marginRight: 6 }} />
          <Text style={styles.restoreBtnText}>Restore this version</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {loading && versions.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0284c7" />
          <Text style={styles.loadingText}>Loading version history...</Text>
        </View>
      ) : versions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <History size={48} color="#475569" style={{ marginBottom: 16 }} />
          <Text style={styles.emptyTitle}>No History Found</Text>
          <Text style={styles.emptySubtitle}>
            We automatically save a backup version of your resume whenever you make edits and hit save.
          </Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={versions}
          keyExtractor={(item: any) => item._id}
          renderItem={renderVersionItem}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#94a3b8',
    marginTop: 12,
  },
  listContainer: {
    padding: 24,
  },
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconBox: {
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  versionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#f8fafc',
  },
  versionDate: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#cbd5e1',
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
  },
  metaText: {
    fontSize: 11,
    color: '#94a3b8',
  },
  metaValue: {
    color: '#f8fafc',
    fontWeight: '600',
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(2, 132, 199, 0.1)',
    borderColor: 'rgba(2, 132, 199, 0.2)',
    borderWidth: 1,
    borderRadius: 10,
    height: 38,
  },
  restoreBtnText: {
    color: '#38bdf8',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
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
  backBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backBtnText: {
    color: '#f8fafc',
    fontWeight: '600',
    fontSize: 14,
  },
});
