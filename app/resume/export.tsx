import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Clipboard, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useResumeStore } from '../../src/store/useResumeStore';
import { getBaseUrl } from '../../src/services/api';
import { Download, Link2, Copy, FileText, ChevronRight, History } from 'lucide-react-native';
import api from '../../src/services/api';
import { useAlert } from '@/src/hooks/useAlert';

export default function ExportScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { currentResume } = useResumeStore();
  const [atsText, setAtsText] = useState('');
  const [atsModal, setAtsModal] = useState(false);
  const [loadingAts, setLoadingAts] = useState(false);

  if (!currentResume) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>No active resume data found.</Text>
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
              // Open the endpoint in standard system browser (attaching token isn't needed for public view,
              // but for PDF export, the backend expects verifyToken. Since linking.openURL doesn't carry headers,
              // we can configure the backend to accept a query token e.g. ?token=JWT, or for developer convenience,
              // we can serve PDF downloads, or let the user print from the public view link!
              // Let's open the PDF link. Wait, since PDF link requires Auth, we can pass the token as a query parameter!
              // Let's check: our backend export PDF endpoint expects verifyToken middleware.
              // To make it easy to load in a standard browser, we can append token as query: ?token=<JWT>.
              // Let's modify the backend auth middleware to also check query token if header token is missing!
              // That is a classic, bullet-proof developer secret for PDF generation downloads on mobile!
              const { useAuthStore } = require('../../src/store/useAuthStore');
              const token = useAuthStore.getState().token;
              const authenticatedPdfUrl = `${pdfDownloadUrl}?token=${token}`;
              
              Linking.openURL(authenticatedPdfUrl);
            }
          }
        ]
      );
    } catch (err) {
      showAlert('Error', 'Failed to open download link: ' + err.message);
    }
  };

  const handleCopyLink = () => {
    Clipboard.setString(shareLink);
    showAlert('Copied', 'Shareable resume link copied to clipboard!');
  };

  const handleFetchATS = async () => {
    setLoadingAts(true);
    try {
      const response = await api.get(`/api/export/${id}/ats`);
      setAtsText(response.data);
      setAtsModal(true);
    } catch (err) {
      // If server returns text file stream directly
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
      Clipboard.setString(atsText);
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
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{currentResume.title}</Text>
      <Text style={styles.subtitle}>
        Select how you would like to export and share your professional resume.
      </Text>

      <View style={styles.optionsList}>
        
        {/* Option 1: PDF Export */}
        <TouchableOpacity style={styles.optionCard} onPress={handleDownloadPDF}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(239, 68, 68, 0.12)' }]}>
            <Download size={22} color="#ef4444" />
          </View>
          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>Download PDF Document</Text>
            <Text style={styles.optionDesc}>
              Generate a high-fidelity, print-ready PDF using your selected template style.
            </Text>
          </View>
          <ChevronRight size={18} color="#64748b" />
        </TouchableOpacity>

        {/* Option 2: Shareable Web Link */}
        <TouchableOpacity style={styles.optionCard} onPress={handleCopyLink}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(56, 189, 248, 0.12)' }]}>
            <Link2 size={22} color="#38bdf8" />
          </View>
          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>Copy Shareable Web Link</Text>
            <Text style={styles.optionDesc}>
              Get a public, read-only URL of your resume to share with recruiters or attach to applications.
            </Text>
          </View>
          <ChevronRight size={18} color="#64748b" />
        </TouchableOpacity>

        {/* Option 3: ATS-Friendly Plain Text */}
        <TouchableOpacity style={styles.optionCard} onPress={handleFetchATS} disabled={loadingAts}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(168, 85, 247, 0.12)' }]}>
            <FileText size={22} color="#a855f7" />
          </View>
          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>ATS-Friendly Text Version</Text>
            <Text style={styles.optionDesc}>
              Extract candidate fields into a clean text block for copy-pasting into job portal applications.
            </Text>
          </View>
          {loadingAts ? (
            <ActivityIndicator color="#a855f7" size="small" />
          ) : (
            <ChevronRight size={18} color="#64748b" />
          )}
        </TouchableOpacity>

        {/* Option 4: Version History */}
        <TouchableOpacity style={styles.optionCard} onPress={handleNavigateVersions}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(14, 165, 233, 0.12)' }]}>
            <History size={22} color="#0ea5e9" />
          </View>
          <View style={styles.optionInfo}>
            <Text style={styles.optionTitle}>Browse Version Backups</Text>
            <Text style={styles.optionDesc}>
              View and restore older saves of this resume from your auto-save history list.
            </Text>
          </View>
          <ChevronRight size={18} color="#64748b" />
        </TouchableOpacity>

      </View>

      {/* ATS Text Modal View */}
      {atsModal && (
        <View style={styles.atsContainer}>
          <View style={styles.atsHeader}>
            <Text style={styles.atsTitle}>ATS Text Preview</Text>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopyATS}>
              <Copy size={14} color="#38bdf8" style={{ marginRight: 6 }} />
              <Text style={styles.copyBtnText}>Copy Text</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.atsBody} nestedScrollEnabled>
            <Text style={styles.atsTextContent}>{atsText}</Text>
          </ScrollView>
          <TouchableOpacity style={styles.closeAtsBtn} onPress={() => setAtsModal(false)}>
            <Text style={styles.closeAtsText}>Close Preview</Text>
          </TouchableOpacity>
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0f172a',
    padding: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  errorText: {
    color: '#ef4444',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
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
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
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
    color: '#f8fafc',
    marginBottom: 4,
  },
  optionDesc: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 16,
  },
  // ATS Text Container
  atsContainer: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 20,
    marginTop: 16,
    maxHeight: 400,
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
    color: '#cbd5e1',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  copyBtnText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  atsBody: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    maxHeight: 250,
  },
  atsTextContent: {
    color: '#cbd5e1',
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 16,
  },
  closeAtsBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    height: 38,
    backgroundColor: '#334155',
    borderRadius: 10,
  },
  closeAtsText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '600',
  },
});
