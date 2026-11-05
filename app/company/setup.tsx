import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  ActivityIndicator,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/store/useAuthStore';
import {
  Building2,
  ChevronLeft,
  Globe,
  Mail,
  Phone,
  FileText,
  MapPin,
  Briefcase,
  Hash,
  Landmark,
  Shield,
  Calendar,
  Users,
  MapPinned,
} from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';
import api from '../../src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  return { isDark, colors: Colors[colorScheme] };
}

const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Manufacturing',
  'Retail',
  'Energy',
  'Media',
  'Real Estate',
  'Transportation',
  'Other',
];

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

export default function CompanySetupScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { user, setAuthData } = useAuthStore();
  const { isDark, colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const isEditing = !!(user?.recruiterProfile?.companyId);

  const [form, setForm] = useState({
    companyName: '',
    legalEntityName: '',
    registrationNumber: '',
    taxId: '',
    industry: '',
    companySize: '',
    foundedYear: '',
    website: '',
    companyEmail: '',
    companyPhone: '',
    description: '',
    street: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    jobTitle: '',
    department: '',
  });

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/(tabs)/profile');
  };

  useEffect(() => {
    if (isEditing) {
      loadExistingCompany();
    } else {
      setInitialLoading(false);
    }
  }, []);

  const loadExistingCompany = async () => {
    try {
      const response = await api.get('/api/company/my');
      const { company, profile } = response.data;
      if (company) {
        setForm({
          companyName: company.name || '',
          legalEntityName: company.legalEntityName || '',
          registrationNumber: company.registrationNumber || '',
          taxId: company.taxId || '',
          industry: company.industry || '',
          companySize: company.companySize || '',
          foundedYear: company.foundedYear ? String(company.foundedYear) : '',
          website: company.website || '',
          companyEmail: company.email || '',
          companyPhone: company.phone || '',
          description: company.description || '',
          street: company.address?.street || '',
          city: company.address?.city || '',
          state: company.address?.state || '',
          country: company.address?.country || '',
          zipCode: company.address?.zipCode || '',
          jobTitle: profile?.jobTitle || '',
          department: profile?.department || '',
        });
      }
    } catch (error) {
      console.error('Failed to load company:', error);
    } finally {
      setInitialLoading(false);
    }
  };

  const updateField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.companyName.trim()) {
      showAlert('Missing Information', 'Company name is required.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        companyName: form.companyName.trim(),
        legalEntityName: form.legalEntityName.trim() || undefined,
        registrationNumber: form.registrationNumber.trim() || undefined,
        taxId: form.taxId.trim() || undefined,
        industry: form.industry || undefined,
        companySize: form.companySize || undefined,
        foundedYear: form.foundedYear ? parseInt(form.foundedYear, 10) : undefined,
        website: form.website.trim() || undefined,
        email: form.companyEmail.trim() || undefined,
        phone: form.companyPhone.trim() || undefined,
        description: form.description.trim() || undefined,
        address: {
          street: form.street.trim() || undefined,
          city: form.city.trim() || undefined,
          state: form.state.trim() || undefined,
          country: form.country.trim() || undefined,
          zipCode: form.zipCode.trim() || undefined,
        },
        jobTitle: form.jobTitle.trim() || undefined,
        department: form.department.trim() || undefined,
        recruiterPhone: form.companyPhone.trim() || undefined,
      };

      const response = isEditing
        ? await api.put('/api/company/my', payload)
        : await api.post('/api/company/setup', payload);

      const { user: updatedUser } = response.data;
      if (updatedUser) {
        await setAuthData(useAuthStore.getState().token, updatedUser);
      }

      const message = isEditing
        ? 'Your company profile has been updated.'
        : 'Your company profile has been created. Your account is now pending admin approval.';

      showAlert('Success', message, [
        {
          text: 'OK',
          onPress: () => {
            if (isEditing) {
              handleBack();
            } else {
              router.replace('/recruiter-pending');
            }
          },
        },
      ]);
    } catch (error: any) {
      const errMsg = error.response?.data?.message || 'Failed to save company. Please try again.';
      showAlert('Error', errMsg);
    } finally {
      setLoading(false);
    }
  };

  const s = isDark ? darkStyles : lightStyles;

  if (initialLoading) {
    return (
      <View style={s.container}>
        <View style={s.headerBar}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={s.backBtn}
            onPress={handleBack}
          >
            <ChevronLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Company Setup</Text>
          <View style={s.backBtn} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingWrapper
      contentContainerStyle={s.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <View style={s.headerBar}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={s.backBtn}
          onPress={handleBack}
        >
          <ChevronLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>{isEditing ? 'Edit Company' : 'Company Setup'}</Text>
        <View style={s.backBtn} />
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {/* Intro Section */}
        <View style={s.introCard}>
          <View style={s.introIconWrap}>
            <Building2 size={28} color={colors.primary} />
          </View>
          <Text style={s.introTitle}>{isEditing ? 'Update Company Profile' : 'Complete Your Company Profile'}</Text>
          <Text style={s.introDesc}>
            {isEditing
              ? 'Update your company information. Changes will be reviewed by our team.'
              : 'Set up your company information to get started. This helps us verify your organization and connect you with the right candidates.'}
          </Text>
        </View>

        {/* Company Details */}
        <View style={s.sectionCard}>
          <Text style={s.sectionTitle}>Company Details</Text>

          <Text style={s.label}>Company Name *</Text>
          <View style={s.inputContainer}>
            <Building2 size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. Acme Corp"
              placeholderTextColor={s.placeholder.color}
              value={form.companyName}
              onChangeText={(v) => updateField('companyName', v)}
              returnKeyType="next"
            />
          </View>

          <Text style={s.label}>Legal Entity Name</Text>
          <View style={s.inputContainer}>
            <Landmark size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. Acme Corporation Inc."
              placeholderTextColor={s.placeholder.color}
              value={form.legalEntityName}
              onChangeText={(v) => updateField('legalEntityName', v)}
              returnKeyType="next"
            />
          </View>

          <Text style={s.label}>Registration Number</Text>
          <View style={s.inputContainer}>
            <Hash size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. REG-123456"
              placeholderTextColor={s.placeholder.color}
              value={form.registrationNumber}
              onChangeText={(v) => updateField('registrationNumber', v)}
              returnKeyType="next"
            />
          </View>

          <Text style={s.label}>Tax ID</Text>
          <View style={s.inputContainer}>
            <Shield size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. 12-3456789"
              placeholderTextColor={s.placeholder.color}
              value={form.taxId}
              onChangeText={(v) => updateField('taxId', v)}
              returnKeyType="next"
            />
          </View>
        </View>

        {/* Industry */}
        <View style={s.sectionCard}>
          <Text style={s.sectionTitle}>Industry</Text>
          <View style={s.chipContainer}>
            {INDUSTRIES.map((item) => (
              <TouchableOpacity
                key={item}
                style={[s.chip, form.industry === item && s.chipActive]}
                onPress={() => updateField('industry', form.industry === item ? '' : item)}
              >
                <Text style={[s.chipText, form.industry === item && s.chipTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Company Size */}
        <View style={s.sectionCard}>
          <Text style={s.sectionTitle}>Company Size</Text>
          <View style={s.chipContainer}>
            {COMPANY_SIZES.map((item) => (
              <TouchableOpacity
                key={item}
                style={[s.chip, form.companySize === item && s.chipActive]}
                onPress={() => updateField('companySize', form.companySize === item ? '' : item)}
              >
                <Users size={14} color={form.companySize === item ? colors.primary : colors.textSecondary} style={{ marginRight: 4 }} />
                <Text style={[s.chipText, form.companySize === item && s.chipTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Additional Info */}
        <View style={s.sectionCard}>
          <Text style={s.sectionTitle}>Additional Information</Text>

          <Text style={s.label}>Founded Year</Text>
          <View style={s.inputContainer}>
            <Calendar size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. 2020"
              placeholderTextColor={s.placeholder.color}
              value={form.foundedYear}
              onChangeText={(v) => updateField('foundedYear', v.replace(/[^0-9]/g, '').slice(0, 4))}
              keyboardType="number-pad"
              maxLength={4}
              returnKeyType="next"
            />
          </View>

          <Text style={s.label}>Website</Text>
          <View style={s.inputContainer}>
            <Globe size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. https://acme.com"
              placeholderTextColor={s.placeholder.color}
              value={form.website}
              onChangeText={(v) => updateField('website', v)}
              keyboardType="url"
              autoCapitalize="none"
              returnKeyType="next"
            />
          </View>

          <Text style={s.label}>Company Email</Text>
          <View style={s.inputContainer}>
            <Mail size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. info@acme.com"
              placeholderTextColor={s.placeholder.color}
              value={form.companyEmail}
              onChangeText={(v) => updateField('companyEmail', v)}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
            />
          </View>

          <Text style={s.label}>Company Phone</Text>
          <View style={s.inputContainer}>
            <Phone size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. +1 (555) 123-4567"
              placeholderTextColor={s.placeholder.color}
              value={form.companyPhone}
              onChangeText={(v) => updateField('companyPhone', v)}
              keyboardType="phone-pad"
              returnKeyType="next"
            />
          </View>

          <Text style={s.label}>Description</Text>
          <View style={s.inputContainerMultiline}>
            <FileText size={16} color={colors.primary} style={s.inputIconTop} />
            <TextInput
              style={s.inputMultiline}
              placeholder="Tell us about your company..."
              placeholderTextColor={s.placeholder.color}
              value={form.description}
              onChangeText={(v) => updateField('description', v)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              blurOnSubmit
              onSubmitEditing={Keyboard.dismiss}
            />
          </View>
        </View>

        {/* Address */}
        <View style={s.sectionCard}>
          <Text style={s.sectionTitle}>Company Address</Text>

          <Text style={s.label}>Street</Text>
          <View style={s.inputContainer}>
            <MapPin size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. 123 Main Street"
              placeholderTextColor={s.placeholder.color}
              value={form.street}
              onChangeText={(v) => updateField('street', v)}
              returnKeyType="next"
            />
          </View>

          <View style={s.row}>
            <View style={s.halfField}>
              <Text style={s.label}>City</Text>
              <View style={s.inputContainer}>
                <MapPinned size={16} color={colors.primary} style={s.inputIcon} />
                <TextInput
                  style={s.input}
                  placeholder="e.g. San Francisco"
                  placeholderTextColor={s.placeholder.color}
                  value={form.city}
                  onChangeText={(v) => updateField('city', v)}
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={s.halfField}>
              <Text style={s.label}>State</Text>
              <View style={s.inputContainer}>
                <TextInput
                  style={s.input}
                  placeholder="e.g. CA"
                  placeholderTextColor={s.placeholder.color}
                  value={form.state}
                  onChangeText={(v) => updateField('state', v)}
                  returnKeyType="next"
                />
              </View>
            </View>
          </View>

          <View style={s.row}>
            <View style={s.halfField}>
              <Text style={s.label}>Country</Text>
              <View style={s.inputContainer}>
                <TextInput
                  style={s.input}
                  placeholder="e.g. United States"
                  placeholderTextColor={s.placeholder.color}
                  value={form.country}
                  onChangeText={(v) => updateField('country', v)}
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={s.halfField}>
              <Text style={s.label}>Zip Code</Text>
              <View style={s.inputContainer}>
                <TextInput
                  style={s.input}
                  placeholder="e.g. 94102"
                  placeholderTextColor={s.placeholder.color}
                  value={form.zipCode}
                  onChangeText={(v) => updateField('zipCode', v)}
                  keyboardType="number-pad"
                  returnKeyType="next"
                />
              </View>
            </View>
          </View>
        </View>

        {/* Recruiter Info */}
        <View style={s.sectionCard}>
          <Text style={s.sectionTitle}>Your Role</Text>

          <Text style={s.label}>Your Job Title</Text>
          <View style={s.inputContainer}>
            <Briefcase size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. Head of Talent Acquisition"
              placeholderTextColor={s.placeholder.color}
              value={form.jobTitle}
              onChangeText={(v) => updateField('jobTitle', v)}
              returnKeyType="next"
            />
          </View>

          <Text style={s.label}>Department</Text>
          <View style={s.inputContainer}>
            <Briefcase size={16} color={colors.primary} style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="e.g. Human Resources"
              placeholderTextColor={s.placeholder.color}
              value={form.department}
              onChangeText={(v) => updateField('department', v)}
              returnKeyType="done"
            />
          </View>
        </View>
      </ScrollView>

      {/* Submit Button - Always visible at bottom */}
      <View style={s.bottomBar}>
        <TouchableOpacity
          style={[s.submitButton, loading && s.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={isDark ? '#000' : '#fff'} size="small" />
          ) : (
            <>
              <Building2 size={18} color={isDark ? '#000' : '#fff'} style={{ marginRight: 8 }} />
              <Text style={s.submitButtonText}>{isEditing ? 'Save Changes' : 'Complete Company Setup'}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingWrapper>
  );
}

// ─── Light Styles ──────────────────────────────────────────────────────────────
const lightStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f7',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0f172a',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  introCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  introIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(246, 188, 61, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  introTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
  },
  introDesc: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    marginBottom: 14,
    height: 46,
  },
  inputContainerMultiline: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingTop: 12,
    marginBottom: 14,
    minHeight: 100,
  },
  inputIcon: {
    marginRight: 10,
  },
  inputIconTop: {
    marginRight: 10,
    marginTop: 2,
  },
  input: {
    flex: 1,
    height: 44,
    color: '#0f172a',
    fontSize: 14,
    paddingHorizontal: 4,
  },
  inputMultiline: {
    flex: 1,
    color: '#0f172a',
    fontSize: 14,
    minHeight: 76,
    paddingHorizontal: 4,
  },
  placeholder: {
    color: '#94a3b8',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 4,
  },
  chipActive: {
    backgroundColor: 'rgba(246, 188, 61, 0.12)',
    borderColor: '#f6bc3d',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748b',
  },
  chipTextActive: {
    color: '#b48214',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfField: {
    flex: 1,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 32 : 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  submitButton: {
    backgroundColor: '#f6bc3d',
    borderRadius: 14,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#f6bc3d',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

// ─── Dark Styles ───────────────────────────────────────────────────────────────
const darkStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: 12,
    backgroundColor: '#1e293b',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  introCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  introIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(246, 188, 61, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  introTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 6,
  },
  introDesc: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  },
  sectionCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 12,
    marginBottom: 14,
    height: 46,
  },
  inputContainerMultiline: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 12,
    paddingTop: 12,
    marginBottom: 14,
    minHeight: 100,
  },
  inputIcon: {
    marginRight: 10,
  },
  inputIconTop: {
    marginRight: 10,
    marginTop: 2,
  },
  input: {
    flex: 1,
    height: 44,
    color: '#f8fafc',
    fontSize: 14,
    paddingHorizontal: 4,
  },
  inputMultiline: {
    flex: 1,
    color: '#f8fafc',
    fontSize: 14,
    minHeight: 76,
    paddingHorizontal: 4,
  },
  placeholder: {
    color: '#475569',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 4,
  },
  chipActive: {
    backgroundColor: 'rgba(246, 188, 61, 0.15)',
    borderColor: '#f6bc3d',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#94a3b8',
  },
  chipTextActive: {
    color: '#f6bc3d',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfField: {
    flex: 1,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 32 : 20,
    backgroundColor: '#1e293b',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  submitButton: {
    backgroundColor: '#f6bc3d',
    borderRadius: 14,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#f6bc3d',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
