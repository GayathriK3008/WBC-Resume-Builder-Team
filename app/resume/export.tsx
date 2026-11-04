import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useResumeStore } from '../../src/store/useResumeStore';
import { getBaseUrl } from '../../src/services/api';
import { Download, Link2, Copy, FileText, ChevronRight, History } from 'lucide-react-native';
import api from '../../src/services/api';
import { useAlert } from '@/src/hooks/useAlert';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  return { isDark, colors: Colors[colorScheme] };
}

const PINK = '#db4076';

export default function ExportScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { currentResume } = useResumeStore();
  const [atsText, setAtsText] = useState('');
  const [atsModal, setAtsModal] = useState(false);
  const [loadingAts, setLoadingAts] = useState(false);
  const { isDark, colors } = useTheme();

  if (!currentResume) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>No active resume data found.</Text>
      </View>
    );
  }

  const backendUrl = getBaseUrl();
  const shareLink = `${backendUrl}/api/export/${id}/view`;
  const pdfDownloadUrl = `${backendUrl}/api/export/${id}/pdf`;

  const handleDownloadPDF = async () => {
    try {
      showAlert(
        'Download PDF',
        'We will open the PDF download link in your browser. Would you like to proceed?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Open Link', 
            onPress: () => {
              const { useAuthStore } = require('../../src/store/useAuthStore');
              const token = useAuthStore.getState().token;
              const authenticatedPdfUrl = `${pdfDownloadUrl}?token=${token}`;
              Linking.openURL(authenticatedPdfUrl);
            }
          }
        ]
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      showAlert('Error', 'Failed to open download link: ' + message);
    }
  };

  const handleCopyLink = () => {
    require('react-native').Clipboard.setString(shareLink);
    showAlert('Copied', 'Shareable resume link copied to clipboard!');
  };

  const handleFetchATS = async () => {
    setLoadingAts(true);
    try {
      const response = await api.get(`/api/export/${id}/ats`);
      setAtsText(response.data);
      setAtsModal(true);
    } catch (err: any) {
      if (err.response?.data) {
        setAtsText(err.response.data);
        setAtsModal(true);
      } else {
        showAlert('Error', 'Failed to fetch ATS-friendly version.');
      }
    } finally {
      setLoadingAts(false);
    }
  };

  const handleCopyATS = () => {
    if (atsText) {
      require('react-native').Clipboard.setString(atsText);
      showAlert('Copied', 'ATS plain text version copied to clipboard!');
    }
  };

  const handleNavigateVersions = () => {
    router.push({
      pathname: '/resume/versions',
      params: { id }
    });
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{currentResume.title}</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        Select how you would like to export and share your professional resume.
      </Text>

      <View style={styles.optionsList}>
        
        {/* PDF Export */}
        <TouchableOpacity 
          style={[styles.optionCard, { 
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.8)' : '#ffffff',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.cardBorder,
          }]} 
          onPress={handleDownloadPDF}
        >
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(219, 64, 118, 0.12)' }]}>
            <Download size={22} color={PINK} />
          </View>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>Download PDF Document</Text>
            <Text style={[styles.optionDesc, { color: colors.textMuted }]}>
              Generate a high-fidelity, print-ready PDF using your selected template style.
            </Text>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Shareable Link */}
        <TouchableOpacity 
          style={[styles.optionCard, { 
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.8)' : '#ffffff',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.cardBorder,
          }]} 
          onPress={handleCopyLink}
        >
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(219, 64, 118, 0.12)' }]}>
            <Link2 size={22} color={PINK} />
          </View>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>Copy Shareable Web Link</Text>
            <Text style={[styles.optionDesc, { color: colors.textMuted }]}>
              Get a public, read-only URL of your resume to share with recruiters.
            </Text>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        {/* ATS Text */}
        <TouchableOpacity 
          style={[styles.optionCard, { 
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.8)' : '#ffffff',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.cardBorder,
          }]} 
          onPress={handleFetchATS} 
          disabled={loadingAts}
        >
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(219, 64, 118, 0.12)' }]}>
            <FileText size={22} color={PINK} />
          </View>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>ATS-Friendly Text Version</Text>
            <Text style={[styles.optionDesc, { color: colors.textMuted }]}>
              Extract candidate fields into a clean text block for copy-pasting into job portals.
            </Text>
          </View>
          {loadingAts ? (
            <ActivityIndicator color={PINK} size="small" />
          ) : (
            <ChevronRight size={18} color={colors.textMuted} />
          )}
        </TouchableOpacity>

        {/* Version History */}
        <TouchableOpacity 
          style={[styles.optionCard, { 
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.8)' : '#ffffff',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : colors.cardBorder,
          }]} 
          onPress={handleNavigateVersions}
        >
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(219, 64, 118, 0.12)' }]}>
            <History size={22} color={PINK} />
          </View>
          <View style={styles.optionInfo}>
            <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>Browse Version Backups</Text>
            <Text style={[styles.optionDesc, { color: colors.textMuted }]}>
              View and restore older saves of this resume from your auto-save history.
            </Text>
          </View>
          <ChevronRight size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      {/* ATS Modal */}
      {atsModal && (
        <View style={[styles.atsContainer, { 
          backgroundColor: isDark ? '#1e293b' : '#ffffff',
          borderColor: isDark ? '#334155' : colors.cardBorder,
        }]}>
          <View style={styles.atsHeader}>
            <Text style={[styles.atsTitle, { color: colors.textPrimary }]}>ATS Text Preview</Text>
            <TouchableOpacity style={[styles.copyBtn, { backgroundColor: 'rgba(219, 64, 118, 0.12)' }]} onPress={handleCopyATS}>
              <Copy size={14} color={PINK} style={{ marginRight: 6 }} />
              <Text style={[styles.copyBtnText, { color: PINK }]}>Copy Text</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={[styles.atsBody, { backgroundColor: isDark ? '#0f172a' : '#f1f5f9' }]} nestedScrollEnabled>
            <Text style={[styles.atsTextContent, { color: colors.textSecondary }]}>{atsText}</Text>
          </ScrollView>
          <TouchableOpacity 
            style={[styles.closeAtsBtn, { backgroundColor: isDark ? '#334155' : '#e2e8f0' }]} 
            onPress={() => setAtsModal(false)}
          >
            <Text style={[styles.closeAtsText, { color: isDark ? '#cbd5e1' : '#475569' }]}>Close Preview</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 32,
  },
  optionsList: {
    gap: 16,
    marginBottom: 24,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  optionInfo: {
    flex: 1,
    marginRight: 8,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  optionDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  atsContainer: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginTop: 16,
    maxHeight: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  atsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  atsTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  copyBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  atsBody: {
    borderRadius: 12,
    padding: 14,
    maxHeight: 250,
  },
  atsTextContent: {
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 16,
  },
  closeAtsBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    height: 38,
    borderRadius: 10,
  },
  closeAtsText: {
    fontSize: 13,
    fontWeight: '600',
  },
});