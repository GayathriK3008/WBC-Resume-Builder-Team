import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Keyboard, Modal, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { RecruiterRoute } from '../../components/ProtectedRoute';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { ArrowLeft, Save, ChevronDown, Check } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function CreateJobScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { createJob, loading } = useRecruiterStore();
  const { can } = usePermissions();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    responsibilities: '',
    benefits: '',
    location: '',
    jobType: 'full-time',
    experienceLevel: 'mid',
    salaryMin: '',
    salaryMax: '',
    skills: '',
    industry: '',
    applicationDeadline: '',
  });

  const [showJobTypePicker, setShowJobTypePicker] = useState(false);
  const [showExperiencePicker, setShowExperiencePicker] = useState(false);

  const jobTypes = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
  const experienceLevels = ['entry', 'mid', 'senior', 'lead', 'executive'];

  const handleCreateJob = async () => {
    if (!formData.title || !formData.description || !formData.requirements || !formData.location) {
      showAlert('Validation Error', 'Please fill in all required fields');
      return;
    }

    const jobData = {
      ...formData,
      salaryRange: {
        min: parseInt(formData.salaryMin) || 0,
        max: parseInt(formData.salaryMax) || 0,
        currency: 'USD',
        period: 'yearly',
      },
      skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
    };

    const result = await createJob(jobData);
    if (result.success) {
      showAlert('Success', 'Job created successfully!');
      router.back();
    } else {
      showAlert('Error', result.error || 'Failed to create job');
    }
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
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 16,
      backgroundColor: theme.background,
    },
    backButton: {
      padding: 8,
      marginRight: 12,
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    headerTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    content: {
      paddingHorizontal: 24,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    inputGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 6,
    },
    input: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: theme.textPrimary,
      fontSize: 14,
    },
    textArea: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: theme.textPrimary,
      fontSize: 14,
      minHeight: 100,
      textAlignVertical: 'top',
    },
    pickerRow: {
      flexDirection: 'row',
      gap: 12,
    },
    picker: {
      flex: 1,
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 16,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    pickerText: {
      color: theme.textPrimary,
      fontSize: 14,
      flex: 1,
    },
    pickerLabel: {
      fontSize: 14,
      color: theme.textMuted,
      textTransform: 'capitalize',
    },
    footer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.background,
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderTopColor: theme.cardBorder,
    },
    saveButton: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
    },
    saveButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '60%',
      paddingBottom: 34,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    modalClose: {
      fontSize: 16,
      color: theme.secondary,
      fontWeight: '600',
    },
    modalItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    modalItemText: {
      fontSize: 16,
      color: theme.textPrimary,
      textTransform: 'capitalize',
    },
    modalItemCheck: {
      color: theme.secondary,
    },
  });

  return (
    <RecruiterRoute>
      <ScrollView 
        style={s.container} 
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity style={s.backButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Create Job Posting</Text>
        </View>

        {/* Content */}
        <View style={s.content}>
          {/* Basic Information */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Basic Information</Text>
            
            <View style={s.inputGroup}>
              <Text style={s.label}>Job Title *</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. Senior Software Engineer"
                placeholderTextColor={theme.textMuted}
                value={formData.title}
                onChangeText={(text) => setFormData({ ...formData, title: text })}
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Location *</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. San Francisco, CA / Remote"
                placeholderTextColor={theme.textMuted}
                value={formData.location}
                onChangeText={(text) => setFormData({ ...formData, location: text })}
                onSubmitEditing={Keyboard.dismiss}
              />
            </View>

            <View style={s.pickerRow}>
              <View style={[s.inputGroup, { flex: 1 }]}>
                <Text style={s.label}>Job Type</Text>
                <TouchableOpacity style={s.picker} onPress={() => setShowJobTypePicker(true)}>
                  <Text style={s.pickerLabel}>{formData.jobType}</Text>
                  <ChevronDown size={18} color={theme.textMuted} />
                </TouchableOpacity>
              </View>
              <View style={[s.inputGroup, { flex: 1 }]}>
                <Text style={s.label}>Experience Level</Text>
                <TouchableOpacity style={s.picker} onPress={() => setShowExperiencePicker(true)}>
                  <Text style={s.pickerLabel}>{formData.experienceLevel}</Text>
                  <ChevronDown size={18} color={theme.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Job Details */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Job Details</Text>
            
            <View style={s.inputGroup}>
              <Text style={s.label}>Description *</Text>
              <TextInput
                style={s.textArea}
                placeholder="Describe the role and your company..."
                placeholderTextColor={theme.textMuted}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                multiline
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Requirements *</Text>
              <TextInput
                style={s.textArea}
                placeholder="List the required qualifications..."
                placeholderTextColor={theme.textMuted}
                value={formData.requirements}
                onChangeText={(text) => setFormData({ ...formData, requirements: text })}
                multiline
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Responsibilities *</Text>
              <TextInput
                style={s.textArea}
                placeholder="Describe the key responsibilities..."
                placeholderTextColor={theme.textMuted}
                value={formData.responsibilities}
                onChangeText={(text) => setFormData({ ...formData, responsibilities: text })}
                multiline
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Benefits</Text>
              <TextInput
                style={s.textArea}
                placeholder="List the benefits and perks..."
                placeholderTextColor={theme.textMuted}
                value={formData.benefits}
                onChangeText={(text) => setFormData({ ...formData, benefits: text })}
                multiline
              />
            </View>
          </View>

          {/* Compensation */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Compensation</Text>
            
            <View style={s.pickerRow}>
              <View style={[s.inputGroup, { flex: 1 }]}>
                <Text style={s.label}>Min Salary</Text>
                <TextInput
                  style={s.input}
                  placeholder="0"
                  placeholderTextColor={theme.textMuted}
                  value={formData.salaryMin}
                  onChangeText={(text) => setFormData({ ...formData, salaryMin: text })}
                  keyboardType="numeric"
                />
              </View>
              <View style={[s.inputGroup, { flex: 1 }]}>
                <Text style={s.label}>Max Salary</Text>
                <TextInput
                  style={s.input}
                  placeholder="0"
                  placeholderTextColor={theme.textMuted}
                  value={formData.salaryMax}
                  onChangeText={(text) => setFormData({ ...formData, salaryMax: text })}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Additional Information */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Additional Information</Text>
            
            <View style={s.inputGroup}>
              <Text style={s.label}>Skills (comma-separated)</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. JavaScript, React, Node.js"
                placeholderTextColor={theme.textMuted}
                value={formData.skills}
                onChangeText={(text) => setFormData({ ...formData, skills: text })}
              />
            </View>

            <View style={s.inputGroup}>
              <Text style={s.label}>Industry</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. Technology, Healthcare"
                placeholderTextColor={theme.textMuted}
                value={formData.industry}
                onChangeText={(text) => setFormData({ ...formData, industry: text })}
              />
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={s.footer}>
          <TouchableOpacity style={s.saveButton} onPress={handleCreateJob} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Save size={20} color="#fff" />
                <Text style={s.saveButtonText}>Post Job</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Job Type Picker Modal */}
      <Modal
        visible={showJobTypePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowJobTypePicker(false)}
      >
        <TouchableOpacity 
          style={s.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowJobTypePicker(false)}
        >
          <View style={s.modalContent} onStartShouldSetResponder={() => true}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Select Job Type</Text>
              <TouchableOpacity onPress={() => setShowJobTypePicker(false)}>
                <Text style={s.modalClose}>Done</Text>
              </TouchableOpacity>
            </View>
            {jobTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={s.modalItem}
                onPress={() => {
                  setFormData({ ...formData, jobType: type });
                  setShowJobTypePicker(false);
                }}
              >
                <Text style={s.modalItemText}>{type}</Text>
                {formData.jobType === type && <Check size={20} color={theme.secondary} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Experience Level Picker Modal */}
      <Modal
        visible={showExperiencePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowExperiencePicker(false)}
      >
        <TouchableOpacity 
          style={s.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowExperiencePicker(false)}
        >
          <View style={s.modalContent} onStartShouldSetResponder={() => true}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Select Experience Level</Text>
              <TouchableOpacity onPress={() => setShowExperiencePicker(false)}>
                <Text style={s.modalClose}>Done</Text>
              </TouchableOpacity>
            </View>
            {experienceLevels.map((level) => (
              <TouchableOpacity
                key={level}
                style={s.modalItem}
                onPress={() => {
                  setFormData({ ...formData, experienceLevel: level });
                  setShowExperiencePicker(false);
                }}
              >
                <Text style={s.modalItemText}>{level}</Text>
                {formData.experienceLevel === level && <Check size={20} color={theme.secondary} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </RecruiterRoute>
  );
}
