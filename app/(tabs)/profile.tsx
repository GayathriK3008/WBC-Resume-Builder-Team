import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, ActivityIndicator, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../../src/store/useAuthStore';
import { User, Mail, Shield, LogOut, ChevronRight, Camera, Edit2, X, Check, Building2, Briefcase, Phone, MapPin, Globe } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import KeyboardAvoidingWrapper from '@/components/KeyboardAvoidingWrapper';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function ProfileScreen() {
  const theme = useTheme();
  const { user, logout, updateProfile, uploadAvatar, deleteAvatar, loading } = useAuthStore();
  const { showAlert } = useAlert();
  const router = useRouter();

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [imageLoading, setImageLoading] = useState(false);

  const handleLogout = () => {
    showAlert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => {
        logout();
        router.replace('/(auth)/login');
      }},
    ]);
  };

  const handleSaveName = async () => {
    if (!editName.trim()) {
      showAlert('Validation', 'Name cannot be empty');
      return;
    }
    const result = await updateProfile({ name: editName.trim() });
    if (result.success) {
      showAlert('Success', 'Name updated successfully');
      setEditing(false);
    } else {
      showAlert('Error', result.error || 'Failed to update name');
    }
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Permission Required', 'Camera roll permission is needed to select a photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setImageLoading(true);
      const uploadResult = await uploadAvatar(result.assets[0].uri);
      setImageLoading(false);
      if (uploadResult.success) {
        showAlert('Success', 'Profile photo updated');
      } else {
        showAlert('Error', uploadResult.error || 'Failed to upload photo');
      }
    }
  };

  const handleDeleteImage = () => {
    showAlert('Remove Photo', 'Are you sure you want to remove your profile photo?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        setImageLoading(true);
        const result = await deleteAvatar();
        setImageLoading(false);
        if (result.success) {
          showAlert('Removed', 'Profile photo removed');
        }
      }},
    ]);
  };

  const avatarUri = user?.avatar 
    ? (user.avatar.startsWith('http') ? user.avatar : `http://192.168.1.8:5000${user.avatar}`)
    : null;

  const s = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    headerSection: {
      alignItems: 'center',
      paddingTop: 60,
      paddingBottom: 32,
      backgroundColor: theme.background,
    },
    avatarWrap: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.secondary + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
      overflow: 'hidden',
    },
    avatarImage: {
      width: 100,
      height: 100,
      borderRadius: 50,
    },
    avatarActions: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 8,
    },
    avatarBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.cardBg,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingHorizontal: 14,
      paddingVertical: 8,
      gap: 6,
    },
    avatarBtnText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    avatarBtnDanger: {
      borderColor: theme.error + '40',
    },
    avatarBtnDangerText: {
      color: theme.error,
    },
    userName: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.textPrimary,
      marginTop: 8,
    },
    userEmail: {
      fontSize: 14,
      color: theme.textMuted,
      marginTop: 2,
    },
    userRole: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.primary,
      backgroundColor: theme.primary + '20',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 8,
      marginTop: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    section: {
      paddingHorizontal: 24,
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textMuted,
      marginBottom: 12,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    menuCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      overflow: 'hidden',
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.cardBorder,
    },
    menuItemLast: {
      borderBottomWidth: 0,
    },
    menuIconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    menuLabel: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    menuValue: {
      fontSize: 13,
      color: theme.textMuted,
      marginRight: 8,
      flex: 1,
      textAlign: 'right',
    },
    editRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    editInput: {
      flex: 1,
      backgroundColor: theme.surfaceLight,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      color: theme.textPrimary,
      fontSize: 14,
      paddingHorizontal: 12,
      paddingVertical: 8,
      height: 38,
    },
    editActionBtn: {
      width: 34,
      height: 34,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    editActionBtnSave: {
      backgroundColor: theme.accent,
    },
    editActionBtnCancel: {
      backgroundColor: theme.error + '20',
    },
    editBtn: {
      padding: 6,
      borderRadius: 8,
      backgroundColor: theme.primary + '20',
    },
    dangerItem: {
      borderBottomWidth: 0,
    },
    dangerText: {
      color: theme.error,
    },
    loadingOverlay: {
      position: 'absolute',
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: 'rgba(0,0,0,0.4)',
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

  return (
    <KeyboardAvoidingWrapper style={s.container} contentContainerStyle={s.scrollContent}>
      {/* Avatar & Info */}
      <View style={s.headerSection}>
        <View style={s.avatarWrap}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={s.avatarImage} />
          ) : (
            <User size={40} color={theme.secondary} />
          )}
          {imageLoading && (
            <View style={s.loadingOverlay}>
              <ActivityIndicator color="#fff" size="small" />
            </View>
          )}
        </View>

        <View style={s.avatarActions}>
          <TouchableOpacity style={s.avatarBtn} onPress={handlePickImage} disabled={imageLoading || loading}>
            <Camera size={14} color={theme.accent} />
            <Text style={s.avatarBtnText}>{avatarUri ? 'Change' : 'Add Photo'}</Text>
          </TouchableOpacity>
          {avatarUri && (
            <TouchableOpacity style={[s.avatarBtn, s.avatarBtnDanger]} onPress={handleDeleteImage} disabled={imageLoading || loading}>
              <X size={14} color={theme.error} />
              <Text style={[s.avatarBtnText, s.avatarBtnDangerText]}>Remove</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={s.userName}>{user?.name || 'User'}</Text>
        <Text style={s.userEmail}>{user?.email || 'user@example.com'}</Text>
        <Text style={s.userRole}>{user?.role?.replace('_', ' ') || 'job seeker'}</Text>
      </View>

      {/* Account Info */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Account</Text>
        <View style={s.menuCard}>
          {/* Name - Editable */}
          <View style={s.menuItem}>
            <View style={[s.menuIconWrap, { backgroundColor: theme.primary + '20' }]}>
              <User size={18} color={theme.primary} />
            </View>
            {editing ? (
              <View style={s.editRow}>
                <TextInput
                  style={s.editInput}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Enter your name"
                  placeholderTextColor={theme.textMuted}
                  autoFocus
                />
                <TouchableOpacity style={[s.editActionBtn, s.editActionBtnSave]} onPress={handleSaveName} disabled={loading}>
                  <Check size={16} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={[s.editActionBtn, s.editActionBtnCancel]} onPress={() => { setEditing(false); setEditName(user?.name || ''); }}>
                  <X size={16} color={theme.error} />
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text style={s.menuLabel}>Name</Text>
                <Text style={s.menuValue} numberOfLines={1}>{user?.name || 'N/A'}</Text>
                <TouchableOpacity style={s.editBtn} onPress={() => { setEditName(user?.name || ''); setEditing(true); }}>
                  <Edit2 size={14} color={theme.primary} />
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Email - Read only */}
          <View style={s.menuItem}>
            <View style={[s.menuIconWrap, { backgroundColor: theme.accent + '20' }]}>
              <Mail size={18} color={theme.accent} />
            </View>
            <Text style={s.menuLabel}>Email</Text>
            <Text style={s.menuValue} numberOfLines={1}>{user?.email || 'N/A'}</Text>
          </View>

          {/* Role - Read only for now */}
          <View style={[s.menuItem, s.menuItemLast]}>
            <View style={[s.menuIconWrap, { backgroundColor: theme.secondary + '20' }]}>
              <Shield size={18} color={theme.secondary} />
            </View>
            <Text style={s.menuLabel}>Role</Text>
            <Text style={s.menuValue}>{user?.role?.replace('_', ' ') || 'job seeker'}</Text>
          </View>
        </View>
      </View>

      {/* Recruiter: Company Info */}
      {user?.role === 'recruiter' && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Company</Text>
          <View style={s.menuCard}>
            <View style={s.menuItem}>
              <View style={[s.menuIconWrap, { backgroundColor: theme.secondary + '20' }]}>
                <Building2 size={18} color={theme.secondary} />
              </View>
              <Text style={s.menuLabel}>Company</Text>
              <Text style={s.menuValue} numberOfLines={1}>
                {user?.recruiterProfile?.companyId?.name || 'Not set up'}
              </Text>
            </View>
            {user?.recruiterProfile?.companyId?.industry ? (
              <View style={s.menuItem}>
                <View style={[s.menuIconWrap, { backgroundColor: theme.primary + '20' }]}>
                  <Briefcase size={18} color={theme.primary} />
                </View>
                <Text style={s.menuLabel}>Industry</Text>
                <Text style={s.menuValue} numberOfLines={1}>{user.recruiterProfile.companyId.industry}</Text>
              </View>
            ) : null}
            {user?.recruiterProfile?.companyId?.address?.city ? (
              <View style={s.menuItem}>
                <View style={[s.menuIconWrap, { backgroundColor: theme.accent + '20' }]}>
                  <MapPin size={18} color={theme.accent} />
                </View>
                <Text style={s.menuLabel}>Location</Text>
                <Text style={s.menuValue} numberOfLines={1}>
                  {user.recruiterProfile.companyId.address.city}{user.recruiterProfile.companyId.address.country ? `, ${user.recruiterProfile.companyId.address.country}` : ''}
                </Text>
              </View>
            ) : null}
            {user?.recruiterProfile?.jobTitle ? (
              <View style={[s.menuItem, s.menuItemLast]}>
                <View style={[s.menuIconWrap, { backgroundColor: '#10b98120' }]}>
                  <User size={18} color="#10b981" />
                </View>
                <Text style={s.menuLabel}>Your Role</Text>
                <Text style={s.menuValue} numberOfLines={1}>{user.recruiterProfile.jobTitle}</Text>
              </View>
            ) : null}
            <TouchableOpacity style={[s.menuItem, s.menuItemLast]} onPress={() => router.push('/company/setup')}>
              <View style={[s.menuIconWrap, { backgroundColor: theme.secondary + '20' }]}>
                <Edit2 size={18} color={theme.secondary} />
              </View>
              <Text style={s.menuLabel}>Edit Company</Text>
              <ChevronRight size={16} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Job Seeker: Profile Info */}
      {user?.role === 'job_seeker' && user?.jobSeekerProfile && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Profile</Text>
          <View style={s.menuCard}>
            {user.jobSeekerProfile.headline ? (
              <View style={s.menuItem}>
                <View style={[s.menuIconWrap, { backgroundColor: theme.primary + '20' }]}>
                  <Briefcase size={18} color={theme.primary} />
                </View>
                <Text style={s.menuLabel}>Headline</Text>
                <Text style={s.menuValue} numberOfLines={1}>{user.jobSeekerProfile.headline}</Text>
              </View>
            ) : null}
            {user.jobSeekerProfile.location ? (
              <View style={s.menuItem}>
                <View style={[s.menuIconWrap, { backgroundColor: theme.accent + '20' }]}>
                  <MapPin size={18} color={theme.accent} />
                </View>
                <Text style={s.menuLabel}>Location</Text>
                <Text style={s.menuValue} numberOfLines={1}>{user.jobSeekerProfile.location}</Text>
              </View>
            ) : null}
            {user.jobSeekerProfile.phone ? (
              <View style={s.menuItem}>
                <View style={[s.menuIconWrap, { backgroundColor: '#10b98120' }]}>
                  <Phone size={18} color="#10b981" />
                </View>
                <Text style={s.menuLabel}>Phone</Text>
                <Text style={s.menuValue} numberOfLines={1}>{user.jobSeekerProfile.phone}</Text>
              </View>
            ) : null}
            {user.jobSeekerProfile.experience ? (
              <View style={[s.menuItem, s.menuItemLast]}>
                <View style={[s.menuIconWrap, { backgroundColor: '#f59e0b20' }]}>
                  <Briefcase size={18} color="#f59e0b" />
                </View>
                <Text style={s.menuLabel}>Experience</Text>
                <Text style={s.menuValue} numberOfLines={1}>{user.jobSeekerProfile.experience} years</Text>
              </View>
            ) : null}
          </View>
        </View>
      )}

      {/* Sign Out */}
      <View style={s.section}>
        <TouchableOpacity style={[s.menuCard, { backgroundColor: theme.error + '10', borderColor: theme.error + '30' }]} onPress={handleLogout}>
          <View style={[s.menuItem, s.dangerItem]}>
            <View style={[s.menuIconWrap, { backgroundColor: theme.error + '20' }]}>
              <LogOut size={18} color={theme.error} />
            </View>
            <Text style={[s.menuLabel, s.dangerText]}>Sign Out</Text>
            <ChevronRight size={16} color={theme.error} />
          </View>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingWrapper>
  );
}