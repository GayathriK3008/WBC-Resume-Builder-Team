import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Mail, Phone, MapPin, Globe, Briefcase, GraduationCap, Wrench, FolderOpen, Award } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import api from '@/src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function ViewResumeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { id } = useLocalSearchParams();
  const [resume, setResume] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadResume();
  }, [id]);

  const loadResume = async () => {
    try {
      const response = await api.get(`/api/applications/${id}/resume`);
      setResume(response.data.resume);
    } catch (error: any) {
      showAlert('Error', error.response?.data?.message || 'Failed to load resume');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.secondary} />
      </View>
    );
  }

  if (!resume) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background, paddingHorizontal: 24 }}>
        <Text style={{ fontSize: 16, color: theme.textSecondary, textAlign: 'center', marginBottom: 16 }}>Resume not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 8, backgroundColor: theme.cardBg, borderRadius: 12, borderWidth: 1, borderColor: theme.cardBorder }}>
          <ArrowLeft size={20} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>
    );
  }

  const basicInfo = resume.basicInfo || {};
  const experiences = resume.experience || [];
  const educations = resume.education || [];
  const skills = resume.skills || [];
  const projects = resume.projects || [];
  const certifications = resume.certifications || [];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingTop: 60, paddingBottom: 16 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ padding: 8, marginRight: 12, backgroundColor: theme.cardBg, borderRadius: 12, borderWidth: 1, borderColor: theme.cardBorder }}>
            <ArrowLeft size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 18, fontWeight: '700', color: theme.textPrimary }}>Applicant Resume</Text>
        </View>

        <View style={{ paddingHorizontal: 24 }}>
          <View style={{ marginBottom: 24 }}>
            <View style={{ backgroundColor: theme.cardBg, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: theme.cardBorder }}>
              <Text style={{ fontSize: 24, fontWeight: '800', color: theme.textPrimary, marginBottom: 8 }}>{basicInfo.name || 'No Name'}</Text>
              {basicInfo.summary ? <Text style={{ fontSize: 14, color: theme.textSecondary, lineHeight: 22 }}>{basicInfo.summary}</Text> : null}
              <View style={{ marginTop: 12 }}>
                {basicInfo.email ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 }}>
                    <Mail size={16} color={theme.textSecondary} />
                    <Text style={{ fontSize: 14, color: theme.textSecondary }}>{basicInfo.email}</Text>
                  </View>
                ) : null}
                {basicInfo.phone ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 }}>
                    <Phone size={16} color={theme.textSecondary} />
                    <Text style={{ fontSize: 14, color: theme.textSecondary }}>{basicInfo.phone}</Text>
                  </View>
                ) : null}
                {basicInfo.location ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 }}>
                    <MapPin size={16} color={theme.textSecondary} />
                    <Text style={{ fontSize: 14, color: theme.textSecondary }}>{basicInfo.location}</Text>
                  </View>
                ) : null}
                {basicInfo.website ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 }}>
                    <Globe size={16} color={theme.textSecondary} />
                    <Text style={{ fontSize: 14, color: theme.textSecondary }}>{basicInfo.website}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {experiences.length > 0 ? (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
                <View style={{ width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.secondary + '20' }}>
                  <Briefcase size={18} color={theme.secondary} />
                </View>
                <Text style={{ fontSize: 16, fontWeight: '700', color: theme.textPrimary }}>Experience</Text>
              </View>
              {experiences.map((exp: any, i: number) => (
                <View key={i} style={{ backgroundColor: theme.cardBg, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: theme.cardBorder, marginBottom: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 }}>{exp.position || 'Position'}</Text>
                  <Text style={{ fontSize: 13, color: theme.textSecondary, marginBottom: 4 }}>{exp.company || 'Company'}</Text>
                  {exp.location ? <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 8 }}>{exp.location}</Text> : null}
                  <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 8 }}>{exp.startDate || 'Start'} - {exp.isCurrent ? 'Present' : (exp.endDate || 'End')}</Text>
                  {exp.description ? <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 20 }}>{exp.description}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}

          {educations.length > 0 ? (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
                <View style={{ width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary + '20' }}>
                  <GraduationCap size={18} color={theme.primary} />
                </View>
                <Text style={{ fontSize: 16, fontWeight: '700', color: theme.textPrimary }}>Education</Text>
              </View>
              {educations.map((edu: any, i: number) => (
                <View key={i} style={{ backgroundColor: theme.cardBg, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: theme.cardBorder, marginBottom: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 }}>{edu.degree || 'Degree'}</Text>
                  <Text style={{ fontSize: 13, color: theme.textSecondary, marginBottom: 4 }}>{edu.school || 'School'}</Text>
                  {edu.fieldOfStudy ? <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 8 }}>{edu.fieldOfStudy}</Text> : null}
                  <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 8 }}>{edu.startDate || 'Start'} - {edu.endDate || 'End'}</Text>
                  {edu.description ? <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 20 }}>{edu.description}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}

          {skills.length > 0 ? (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
                <View style={{ width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#10b98120' }}>
                  <Wrench size={18} color="#10b981" />
                </View>
                <Text style={{ fontSize: 16, fontWeight: '700', color: theme.textPrimary }}>Skills</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {skills.map((skill: any, i: number) => {
                  const name = typeof skill === 'string' ? skill : (skill.name || 'Skill');
                  const level = typeof skill === 'string' ? null : skill.level;
                  return (
                    <View key={i} style={{ backgroundColor: theme.primary + '15', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: theme.primary + '30' }}>
                      <Text style={{ fontSize: 12, color: theme.primary, fontWeight: '600' }}>{name}{level ? ` (${level})` : ''}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null}

          {projects.length > 0 ? (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
                <View style={{ width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f59e0b20' }}>
                  <FolderOpen size={18} color="#f59e0b" />
                </View>
                <Text style={{ fontSize: 16, fontWeight: '700', color: theme.textPrimary }}>Projects</Text>
              </View>
              {projects.map((proj: any, i: number) => (
                <View key={i} style={{ backgroundColor: theme.cardBg, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: theme.cardBorder, marginBottom: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 }}>{proj.name || 'Project'}</Text>
                  {proj.role ? <Text style={{ fontSize: 13, color: theme.textSecondary, marginBottom: 4 }}>Role: {proj.role}</Text> : null}
                  {proj.technologies ? <Text style={{ fontSize: 12, color: theme.textMuted, marginBottom: 8 }}>Technologies: {proj.technologies}</Text> : null}
                  {proj.description ? <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 20 }}>{proj.description}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}

          {certifications.length > 0 ? (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 }}>
                <View style={{ width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#8b5cf620' }}>
                  <Award size={18} color="#8b5cf6" />
                </View>
                <Text style={{ fontSize: 16, fontWeight: '700', color: theme.textPrimary }}>Certifications</Text>
              </View>
              {certifications.map((cert: any, i: number) => (
                <View key={i} style={{ backgroundColor: theme.cardBg, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: theme.cardBorder, marginBottom: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 }}>{cert.name || 'Certification'}</Text>
                  {cert.issuer ? <Text style={{ fontSize: 13, color: theme.textSecondary, marginBottom: 4 }}>{cert.issuer}</Text> : null}
                  {cert.date ? <Text style={{ fontSize: 12, color: theme.textMuted }}>{cert.date}</Text> : null}
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
