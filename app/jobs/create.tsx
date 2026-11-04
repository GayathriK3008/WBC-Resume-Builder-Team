import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Keyboard, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { RecruiterRoute } from '../../components/ProtectedRoute';
import { useRecruiterStore } from '../../src/store/useRecruiterStore';
import { ArrowLeft, Save, ChevronDown, Check } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import { parseJobSkills, validateJobPosting } from '../../src/utils/jobPosting';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function CreateJobScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { createJob, loading } = useRecruiterStore();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requirements: '',
    responsibilities: '',
    benefits: '',
    location: '',
    jobType: 'full-time',
    experienceLevel: 'mid',
    status: 'draft',
    salaryMin: '',
    salaryMax: '',
    skills: '',
    industry: '',
    applicationDeadline: '',
  });

  const [showJobTypePicker, setShowJobTypePicker] = useState(false);
  const [showExperiencePicker, setShowExperiencePicker] = useState(false);
  const [showStatusPicker, setShowStatusPicker] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [salaryCurrency, setSalaryCurrency] = useState('USD');
  const [salaryPeriod, setSalaryPeriod] = useState('yearly');

  const jobTypes = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
  const experienceLevels = ['entry', 'mid', 'senior', 'lead', 'executive'];
  const statusOptions = ['draft', 'active'];

  const handleCreateJob = () => {
    Keyboard.dismiss();
    const validationError = validateJobPosting(formData);
    if (validationError) {
      showAlert('Check job details', validationError);
      return;
    }

    setShowPreview(true);
  };

  const confirmCreateJob = async () => {
    const salaryMin = Number(formData.salaryMin) || 0;
    const salaryMax = Number(formData.salaryMax) || 0;

    const jobData = {
      ...formData,
      applicationDeadline: formData.applicationDeadline || undefined,
      status: formData.status === 'active' ? 'active' : 'draft',
      salaryRange: {
        min: salaryMin,
        max: salaryMax,
        currency: salaryCurrency,
        period: salaryPeriod,
      },
      skills: parseJobSkills(formData.skills),
    };

    const result = await createJob(jobData);
    if (result.success) {
      setShowPreview(false);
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
      paddingBottom: 24,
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
    helperText: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 5,
    },
    counterText: {
      fontSize: 11,
      color: theme.textMuted,
      textAlign: 'right',
      marginTop: 4,
    },
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 10,
    },
    choiceChip: {
      borderRadius: 18,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.cardBg,
      paddingHorizontal: 13,
      paddingVertical: 8,
    },
    choiceChipActive: {
      borderColor: theme.secondary,
      backgroundColor: theme.secondary + '15',
    },
    choiceChipText: {
      color: theme.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    previewSection: {
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    previewLabel: {
      color: theme.textMuted,
      fontSize: 12,
      fontWeight: '700',
      marginBottom: 5,
      textTransform: 'uppercase',
    },
    previewValue: {
      color: theme.textPrimary,
      fontSize: 14,
      lineHeight: 20,
    },
    previewTitle: {
      color: theme.textPrimary,
      fontSize: 20,
      fontWeight: '800',
      marginBottom: 6,
    },
    previewMeta: {
      color: theme.textSecondary,
      fontSize: 13,
      lineHeight: 19,
    },
    previewActions: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 18,
    },
    previewAction: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 46,
      borderRadius: 12,
      backgroundColor: theme.secondary,
    },
    previewSecondaryAction: {
      backgroundColor: theme.surfaceLight,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    previewActionText: {
      color: '#fff',
      fontWeight: '700',
      fontSize: 13,
    },
    previewSecondaryText: {
      color: theme.textSecondary,
    },
    footer: {
      backgroundColor: theme.background,
      paddingHorizontal: 24,
      paddingTop: 8,
      paddingBottom: 16,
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

            <View style={s.inputGroup}>
              <Text style={s.label}>Publishing Status</Text>
              <TouchableOpacity style={s.picker} onPress={() => setShowStatusPicker(true)}>
                <Text style={s.pickerLabel}>{formData.status === 'active' ? 'Publish Now' : 'Save as Draft'}</Text>
                <ChevronDown size={18} color={theme.textMuted} />
              </TouchableOpacity>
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
                maxLength={5000}
              />
              <Text style={s.counterText}>{formData.description.length}/5000</Text>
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
                maxLength={3000}
              />
              <Text style={s.counterText}>{formData.requirements.length}/3000</Text>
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
                maxLength={3000}
              />
              <Text style={s.counterText}>{formData.responsibilities.length}/3000</Text>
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
            <Text style={s.label}>Currency</Text>
            <View style={s.chipRow}>
              {['USD', 'INR', 'EUR', 'GBP'].map((currency) => (
                <TouchableOpacity
                  key={currency}
                  style={[s.choiceChip, salaryCurrency === currency && s.choiceChipActive]}
                  onPress={() => setSalaryCurrency(currency)}
                >
                  <Text style={s.choiceChipText}>{currency}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={s.label}>Pay period</Text>
            <View style={s.chipRow}>
              {['hourly', 'monthly', 'yearly'].map((period) => (
                <TouchableOpacity
                  key={period}
                  style={[s.choiceChip, salaryPeriod === period && s.choiceChipActive]}
                  onPress={() => setSalaryPeriod(period)}
                >
                  <Text style={s.choiceChipText}>{period}</Text>
                </TouchableOpacity>
              ))}
            </View>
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
            <Text style={s.helperText}>Leave both amounts blank to hide salary from the job post.</Text>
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
            <View style={s.inputGroup}>
              <Text style={s.label}>Application Deadline</Text>
              <TextInput
                style={s.input}
                placeholder="YYYY-MM-DD (optional)"
                placeholderTextColor={theme.textMuted}
                value={formData.applicationDeadline}
                onChangeText={(text) => setFormData({ ...formData, applicationDeadline: text })}
                autoCapitalize="none"
                maxLength={10}
              />
              <Text style={s.helperText}>Use YYYY-MM-DD. Applicants will not be able to apply after this date.</Text>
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
                <Text style={s.saveButtonText}>{formData.status === 'active' ? 'Review & Publish' : 'Review Draft'}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={showPreview}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPreview(false)}
      >
        <TouchableOpacity style={s.modalOverlay} activeOpacity={1} onPress={() => setShowPreview(false)}>
          <View style={[s.modalContent, { maxHeight: '90%' }]} onStartShouldSetResponder={() => true}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Review Job Posting</Text>
              <TouchableOpacity onPress={() => setShowPreview(false)}>
                <Text style={s.modalClose}>Edit</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              <View style={s.previewSection}>
                <Text style={s.previewTitle}>{formData.title.trim() || 'Untitled position'}</Text>
                <Text style={s.previewMeta}>
                  {formData.location.trim()} • {formData.jobType} • {formData.experienceLevel}
                </Text>
                <Text style={s.previewMeta}>
                  {formData.salaryMin || formData.salaryMax
                    ? `${salaryCurrency} ${formData.salaryMin || '—'}–${formData.salaryMax || '—'} / ${salaryPeriod}`
                    : 'Salary not disclosed'}
                  {' • '}{formData.status === 'active' ? 'Publishes immediately' : 'Saved as draft'}
                </Text>
              </View>
              {[
                ['Description', formData.description],
                ['Requirements', formData.requirements],
                ['Responsibilities', formData.responsibilities],
                ['Benefits', formData.benefits],
                ['Skills', parseJobSkills(formData.skills).join(', ')],
                ['Industry', formData.industry],
                ['Application deadline', formData.applicationDeadline],
              ].filter(([, value]) => String(value || '').trim()).map(([label, value]) => (
                <View key={label} style={s.previewSection}>
                  <Text style={s.previewLabel}>{label}</Text>
                  <Text style={s.previewValue}>{value}</Text>
                </View>
              ))}
            </ScrollView>
            <View style={s.previewActions}>
              <TouchableOpacity
                style={[s.previewAction, s.previewSecondaryAction]}
                onPress={() => setShowPreview(false)}
                disabled={loading}
              >
                <Text style={[s.previewActionText, s.previewSecondaryText]}>Continue Editing</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.previewAction} onPress={() => void confirmCreateJob()} disabled={loading}>
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={s.previewActionText}>
                    {formData.status === 'active' ? 'Publish Job' : 'Save Draft'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal
        visible={showStatusPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStatusPicker(false)}
      >
        <TouchableOpacity style={s.modalOverlay} activeOpacity={1} onPress={() => setShowStatusPicker(false)}>
          <View style={s.modalContent} onStartShouldSetResponder={() => true}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Publishing Status</Text>
              <TouchableOpacity onPress={() => setShowStatusPicker(false)}>
                <Text style={s.modalClose}>Done</Text>
              </TouchableOpacity>
            </View>
            {statusOptions.map((status) => (
              <TouchableOpacity
                key={status}
                style={s.modalItem}
                onPress={() => {
                  setFormData({ ...formData, status });
                  setShowStatusPicker(false);
                }}
              >
                <Text style={s.modalItemText}>{status === 'active' ? 'Publish Now' : 'Save as Draft'}</Text>
                {formData.status === status && <Check size={18} color={theme.secondary} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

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
