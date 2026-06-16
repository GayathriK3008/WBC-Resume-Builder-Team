import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useResumeStore } from '../../src/store/useResumeStore';
import { ChevronRight, LayoutGrid, Check } from 'lucide-react-native';
import { useAlert } from '@/src/hooks/useAlert';

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Executive',
    description: 'Clean Helvetica sans-serif with deep blue accents. Excellent for tech, engineering, and product roles.',
    gradient: ['#1e3a8a', '#3b82f6'],
    features: ['Sans-serif typography', 'Bold accents', 'Optimal layout space']
  },
  {
    id: 'classic',
    name: 'Classic Academic',
    description: 'Traditional Times New Roman layout. Best for banking, legal, academic, and executive applications.',
    gradient: ['#1e293b', '#64748b'],
    features: ['Serif layout', 'Centered styling', 'Compact ATS-safe spacing']
  },
  {
    id: 'minimalist',
    name: 'Minimal Writer',
    description: 'Elegant Garamond design with generous white space. Ideal for writers, designers, and consultants.',
    gradient: ['#0f172a', '#334155'],
    features: ['Minimalist lines', 'Spacious padding', 'Elegant typography']
  },
  {
    id: 'creative',
    name: 'Creative Portfolio',
    description: 'Stunning purple-to-indigo header layout. Perfect for marketing, startup roles, and design applicants.',
    gradient: ['#764ba2', '#667eea'],
    features: ['Colorful banner', 'Creative badges', 'High visual engagement']
  }
];

export default function SelectTemplateScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { createNewResume, loading } = useResumeStore();

  const handleSelectTemplate = async (templateId, templateName) => {
    if (loading) return;

    // Create a base resume with default name
    const initialTitle = `My ${templateName}`;
    const newResume = await createNewResume(initialTitle, templateId);

    if (newResume) {
      router.replace({
        pathname: '/resume/editor',
        params: { id: newResume._id }
      });
    } else {
      showAlert('Error', 'Failed to create resume. Check connection.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Select a Template</Text>
      <Text style={styles.subtitle}>
        Choose the visual style that matches your target industry. You can easily switch templates later.
      </Text>

      <View style={styles.grid}>
        {TEMPLATES.map((tpl) => (
          <TouchableOpacity
            key={tpl.id}
            style={styles.card}
            onPress={() => handleSelectTemplate(tpl.id, tpl.name)}
            disabled={loading}
          >
            {/* Visual Thumbnail Gradient */}
            <View style={[styles.thumbnail, { backgroundColor: tpl.gradient[0] }]}>
              <LayoutGrid size={32} color="#ffffff" style={{ opacity: 0.6 }} />
              <View style={styles.thumbnailBadge}>
                <Text style={styles.thumbnailBadgeText}>{tpl.id.toUpperCase()}</Text>
              </View>
            </View>

            {/* Content info */}
            <View style={styles.cardBody}>
              <Text style={styles.cardName}>{tpl.name}</Text>
              <Text style={styles.cardDesc}>{tpl.description}</Text>
              
              {/* Features badges */}
              <View style={styles.featuresRow}>
                {tpl.features.map((feat, idx) => (
                  <View key={idx} style={styles.featureBadge}>
                    <Check size={10} color="#38bdf8" style={{ marginRight: 3 }} />
                    <Text style={styles.featureText}>{feat}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.arrowContainer}>
              <ChevronRight size={20} color="#475569" />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0f172a',
    padding: 24,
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
    marginBottom: 28,
  },
  grid: {
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    overflow: 'hidden',
  },
  thumbnail: {
    width: 90,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  thumbnailBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  thumbnailBadgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  cardBody: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 16,
    marginBottom: 10,
  },
  featuresRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  featureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  featureText: {
    color: '#cbd5e1',
    fontSize: 10,
    fontWeight: '500',
  },
  arrowContainer: {
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
});
