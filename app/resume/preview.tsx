import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useResumeStore } from '../../src/store/useResumeStore';
import { LayoutGrid, Share2, ArrowLeft } from 'lucide-react-native';

const TEMPLATE_MODES = [
  { id: 'classic', label: 'Classic' },
  { id: 'modern', label: 'Modern' },
  { id: 'minimalist', label: 'Minimalist' },
  { id: 'creative', label: 'Creative' }
];

export default function PreviewScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { currentResume, updateCurrentResume } = useResumeStore();
  const [activeTemplate, setActiveTemplate] = useState(currentResume?.templateId || 'classic');

  if (!currentResume) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>No active resume data found.</Text>
      </View>
    );
  }

  const handleSwitchTemplate = async (templateId) => {
    setActiveTemplate(templateId);
    // Persist template choice to DB
    await updateCurrentResume({ templateId });
  };

  const handleExportNavigate = () => {
    router.push({
      pathname: '/resume/export',
      params: { id }
    });
  };

  const { basicInfo, education = [], experience = [], skills = [], projects = [], certifications = [], customSections = [] } = currentResume;

  // Render Template-Specific Styles
  const isSerif = activeTemplate === 'classic' || activeTemplate === 'minimalist';
  const fontStyle = isSerif ? styles.serifText : styles.sansText;
  const boldStyle = isSerif ? styles.serifBold : styles.sansBold;

  return (
    <View style={styles.container}>
      {/* Template Selector Top Header */}
      <View style={styles.topSelector}>
        <Text style={styles.selectorLabel}>Switch Layout:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
          {TEMPLATE_MODES.map((mode) => (
            <TouchableOpacity
              key={mode.id}
              style={[
                styles.modeButton,
                activeTemplate === mode.id && styles.modeButtonActive
              ]}
              onPress={() => handleSwitchTemplate(mode.id)}
            >
              <Text style={[
                styles.modeButtonText,
                activeTemplate === mode.id && styles.modeButtonTextActive
              ]}>{mode.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Styled Resume Preview Container */}
      <ScrollView contentContainerStyle={styles.previewScroll}>
        <View style={[
          styles.resumeSheet,
          activeTemplate === 'minimalist' && styles.sheetMinimalist,
          activeTemplate === 'creative' && styles.sheetCreative
        ]}>
          
          {/* CREATIVE: Header Banner styling */}
          {activeTemplate === 'creative' && (
            <View style={styles.creativeHeader}>
              <Text style={styles.creativeName}>{basicInfo.name || 'Your Name'}</Text>
              <Text style={styles.creativeTitle}>
                {experience[0]?.position || 'Professional Summary'}
              </Text>
              <Text style={styles.creativeContact}>
                {basicInfo.email} {basicInfo.phone ? `| ${basicInfo.phone}` : ''} {basicInfo.location ? `| ${basicInfo.location}` : ''}
              </Text>
            </View>
          )}

          {/* CLASSIC / MODERN / MINIMALIST: Standard Headers */}
          {activeTemplate !== 'creative' && (
            <View style={[
              styles.resumeHeader,
              activeTemplate === 'classic' && styles.headerClassic,
              activeTemplate === 'minimalist' && styles.headerMinimalist
            ]}>
              <Text style={[
                styles.candidateName, 
                fontStyle, 
                boldStyle,
                activeTemplate === 'modern' && styles.nameModern
              ]}>
                {basicInfo.name || 'Your Name'}
              </Text>
              <Text style={[styles.candidateContact, fontStyle]}>
                {basicInfo.email} {basicInfo.phone ? ` • ${basicInfo.phone}` : ''}
              </Text>
              <Text style={[styles.candidateContact, fontStyle]}>
                {basicInfo.location} {basicInfo.website ? ` • ${basicInfo.website}` : ''}
              </Text>
            </View>
          )}

          <View style={styles.resumeBody}>
            {/* Professional Summary */}
            {basicInfo.summary ? (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, fontStyle, boldStyle, activeTemplate === 'modern' && styles.titleModern, activeTemplate === 'creative' && styles.titleCreative]}>
                  Professional Summary
                </Text>
                <View style={[styles.sectionDivider, activeTemplate === 'creative' && styles.dividerCreative, activeTemplate === 'modern' && styles.dividerModern]} />
                <Text style={[styles.bodyText, fontStyle]}>{basicInfo.summary}</Text>
              </View>
            ) : null}

            {/* Experience */}
            {experience.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, fontStyle, boldStyle, activeTemplate === 'modern' && styles.titleModern, activeTemplate === 'creative' && styles.titleCreative]}>
                  Work Experience
                </Text>
                <View style={[styles.sectionDivider, activeTemplate === 'creative' && styles.dividerCreative, activeTemplate === 'modern' && styles.dividerModern]} />
                {experience.map((exp, idx) => (
                  <View key={idx} style={styles.itemBlock}>
                    <View style={styles.itemHeader}>
                      <Text style={[styles.itemTitle, fontStyle, boldStyle]}>
                        {exp.position} — {exp.company}
                      </Text>
                      <Text style={[styles.itemDates, fontStyle]}>
                        {exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}
                      </Text>
                    </View>
                    {exp.location ? <Text style={[styles.itemSub, fontStyle]}>{exp.location}</Text> : null}
                    <Text style={[styles.itemDesc, fontStyle]}>{exp.description}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Education */}
            {education.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, fontStyle, boldStyle, activeTemplate === 'modern' && styles.titleModern, activeTemplate === 'creative' && styles.titleCreative]}>
                  Education
                </Text>
                <View style={[styles.sectionDivider, activeTemplate === 'creative' && styles.dividerCreative, activeTemplate === 'modern' && styles.dividerModern]} />
                {education.map((edu, idx) => (
                  <View key={idx} style={styles.itemBlock}>
                    <View style={styles.itemHeader}>
                      <Text style={[styles.itemTitle, fontStyle, boldStyle]}>
                        {edu.degree} in {edu.fieldOfStudy}
                      </Text>
                      <Text style={[styles.itemDates, fontStyle]}>
                        {edu.startDate} - {edu.endDate}
                      </Text>
                    </View>
                    <Text style={[styles.itemSub, fontStyle]}>{edu.school}</Text>
                    {edu.description ? <Text style={[styles.itemDesc, fontStyle]}>{edu.description}</Text> : null}
                  </View>
                ))}
              </View>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, fontStyle, boldStyle, activeTemplate === 'modern' && styles.titleModern, activeTemplate === 'creative' && styles.titleCreative]}>
                  Skills
                </Text>
                <View style={[styles.sectionDivider, activeTemplate === 'creative' && styles.dividerCreative, activeTemplate === 'modern' && styles.dividerModern]} />
                <Text style={[styles.bodyText, fontStyle]}>
                  {skills.map(s => `${s.name}${s.level ? ` (${s.level})` : ''}`).join(', ')}
                </Text>
              </View>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, fontStyle, boldStyle, activeTemplate === 'modern' && styles.titleModern, activeTemplate === 'creative' && styles.titleCreative]}>
                  Projects
                </Text>
                <View style={[styles.sectionDivider, activeTemplate === 'creative' && styles.dividerCreative, activeTemplate === 'modern' && styles.dividerModern]} />
                {projects.map((p, idx) => (
                  <View key={idx} style={styles.itemBlock}>
                    <View style={styles.itemHeader}>
                      <Text style={[styles.itemTitle, fontStyle, boldStyle]}>
                        {p.name} {p.role ? `(${p.role})` : ''}
                      </Text>
                      {p.link ? <Text style={[styles.linkText, fontStyle]}>{p.link}</Text> : null}
                    </View>
                    {p.technologies ? <Text style={[styles.itemSub, fontStyle]}>Tech: {p.technologies}</Text> : null}
                    <Text style={[styles.itemDesc, fontStyle]}>{p.description}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, fontStyle, boldStyle, activeTemplate === 'modern' && styles.titleModern, activeTemplate === 'creative' && styles.titleCreative]}>
                  Certifications
                </Text>
                <View style={[styles.sectionDivider, activeTemplate === 'creative' && styles.dividerCreative, activeTemplate === 'modern' && styles.dividerModern]} />
                {certifications.map((c, idx) => (
                  <View key={idx} style={styles.itemBlock}>
                    <View style={styles.itemHeader}>
                      <Text style={[styles.itemTitle, fontStyle, boldStyle]}>{c.name}</Text>
                      <Text style={[styles.itemDates, fontStyle]}>{c.date}</Text>
                    </View>
                    <Text style={[styles.itemSub, fontStyle]}>{c.issuer}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Custom Sections */}
            {customSections.map((cs, idx) => (
              <View key={idx} style={styles.section}>
                <Text style={[styles.sectionTitle, fontStyle, boldStyle, activeTemplate === 'modern' && styles.titleModern, activeTemplate === 'creative' && styles.titleCreative]}>
                  {cs.sectionTitle}
                </Text>
                <View style={[styles.sectionDivider, activeTemplate === 'creative' && styles.dividerCreative, activeTemplate === 'modern' && styles.dividerModern]} />
                {cs.items.map((item, itemIdx) => (
                  <View key={itemIdx} style={styles.itemBlock}>
                    <View style={styles.itemHeader}>
                      <Text style={[styles.itemTitle, fontStyle, boldStyle]}>{item.title}</Text>
                      <Text style={[styles.itemDates, fontStyle]}>{item.date}</Text>
                    </View>
                    {item.subtitle ? <Text style={[styles.itemSub, fontStyle]}>{item.subtitle}</Text> : null}
                    {item.description ? <Text style={[styles.itemDesc, fontStyle]}>{item.description}</Text> : null}
                  </View>
                ))}
              </View>
            ))}

          </View>
        </View>
      </ScrollView>

      {/* Floating Export Navigate Panel */}
      <TouchableOpacity style={styles.exportBtn} onPress={handleExportNavigate}>
        <Share2 size={18} color="#ffffff" style={{ marginRight: 8 }} />
        <Text style={styles.exportBtnText}>Export Options (PDF / Link)</Text>
      </TouchableOpacity>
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
    backgroundColor: '#0f172a',
  },
  errorText: {
    color: '#ef4444',
  },
  topSelector: {
    backgroundColor: '#1e293b',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  selectorLabel: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  selectorRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  modeButton: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  modeButtonActive: {
    backgroundColor: '#0284c7',
    borderColor: '#0284c7',
  },
  modeButtonText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
  },
  modeButtonTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },
  previewScroll: {
    padding: 16,
    paddingBottom: 100,
  },
  resumeSheet: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    minHeight: 600,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  sheetMinimalist: {
    padding: 30,
  },
  sheetCreative: {
    padding: 0,
    borderRadius: 16,
    overflow: 'hidden',
  },
  // Font systems
  serifText: {
    fontFamily: 'Times New Roman',
    color: '#111111',
  },
  sansText: {
    color: '#334155',
  },
  serifBold: {
    fontWeight: 'bold',
  },
  sansBold: {
    fontWeight: '700',
  },
  // Normal headers
  resumeHeader: {
    marginBottom: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 16,
  },
  headerClassic: {
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#111111',
  },
  headerMinimalist: {
    alignItems: 'flex-start',
    borderBottomWidth: 0,
  },
  candidateName: {
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 4,
  },
  nameModern: {
    color: '#1e3a8a',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  candidateContact: {
    fontSize: 11,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 2,
  },
  // Creative banner header
  creativeHeader: {
    backgroundColor: '#764ba2',
    padding: 32,
  },
  creativeName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#ffffff',
  },
  creativeTitle: {
    fontSize: 14,
    color: '#e2e8f0',
    marginTop: 4,
  },
  creativeContact: {
    fontSize: 11,
    color: '#f1f5f9',
    marginTop: 10,
  },
  resumeBody: {
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    textTransform: 'uppercase',
    color: '#111111',
    letterSpacing: 0.5,
  },
  titleModern: {
    color: '#1e3a8a',
  },
  titleCreative: {
    color: '#764ba2',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#111111',
    marginTop: 4,
    marginBottom: 10,
  },
  dividerModern: {
    backgroundColor: '#1e3a8a',
    height: 2,
  },
  dividerCreative: {
    backgroundColor: '#764ba2',
  },
  bodyText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#334155',
  },
  itemBlock: {
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 12,
    color: '#1e293b',
    flex: 1,
    marginRight: 12,
  },
  itemDates: {
    fontSize: 11,
    color: '#64748b',
  },
  itemSub: {
    fontSize: 11,
    fontStyle: 'italic',
    color: '#64748b',
    marginTop: 2,
  },
  itemDesc: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
    marginTop: 4,
  },
  linkText: {
    fontSize: 11,
    color: '#2563eb',
    textDecorationLine: 'underline',
  },
  exportBtn: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0284c7',
    height: 48,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  exportBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
