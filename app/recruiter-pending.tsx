import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/useAuthStore';
import { Clock, Mail, LogOut, User, RefreshCw, CheckCircle } from 'lucide-react-native';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAlert } from '@/src/hooks/useAlert';
import api from '../src/services/api';

function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme];
}

export default function RecruiterPendingScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { showAlert } = useAlert();
  const { user, logout, setAuthData } = useAuthStore();
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (user && user.role === 'recruiter' && (!user.recruiterProfile || !user.recruiterProfile.companyId)) {
      router.replace('/company/setup');
    }
  }, [user]);

  const checkApprovalStatus = useCallback(async () => {
    if (!user?.id || user.isRecruiterApproved) return;
    setChecking(true);
    try {
      const response = await api.get('/api/auth/me');
      const updatedUser = response.data.user;
      if (updatedUser.isRecruiterApproved) {
        await setAuthData(
          useAuthStore.getState().token,
          updatedUser
        );
        showAlert('Approved!', 'Your recruiter account has been approved. You can now post jobs.', [
          { text: 'Go to Dashboard', onPress: () => router.replace('/(tabs)/recruiter-jobs') },
        ]);
      }
    } catch (error) {
      console.error('Failed to check approval status:', error);
    } finally {
      setChecking(false);
    }
  }, [user, setAuthData, showAlert, router]);

  // Poll every 10 seconds
  useEffect(() => {
    checkApprovalStatus();
    const interval = setInterval(checkApprovalStatus, 10000);
    return () => clearInterval(interval);
  }, [checkApprovalStatus]);

  const handleLogout = () => {
    showAlert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => {
        logout();
        router.replace('/(auth)/login');
      }},
    ]);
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
      paddingHorizontal: 24,
      paddingTop: 60,
      paddingBottom: 32,
      backgroundColor: theme.background,
      alignItems: 'center',
    },
    iconContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.warning + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.textPrimary,
      marginBottom: 8,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
      marginBottom: 24,
    },
    content: {
      paddingHorizontal: 24,
    },
    infoCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    infoCardTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
      marginBottom: 12,
    },
    infoItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    infoIcon: {
      marginRight: 12,
    },
    infoLabel: {
      fontSize: 12,
      color: theme.textMuted,
      width: 80,
    },
    infoValue: {
      fontSize: 14,
      color: theme.textSecondary,
      flex: 1,
    },
    stepsCard: {
      backgroundColor: theme.cardBg,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    stepItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 16,
    },
    stepNumber: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.secondary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    stepNumberText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#fff',
    },
    stepContent: {
      flex: 1,
    },
    stepTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    stepDescription: {
      fontSize: 12,
      color: theme.textMuted,
      lineHeight: 16,
    },
    actionButton: {
      backgroundColor: theme.cardBg,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
      marginBottom: 12,
    },
    actionButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.error,
    },
    checkButton: {
      backgroundColor: theme.secondary,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginBottom: 12,
    },
    checkButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#fff',
    },
    contactCard: {
      backgroundColor: theme.primary + '10',
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.primary + '30',
    },
    contactTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.primary,
      marginBottom: 8,
    },
    contactText: {
      fontSize: 12,
      color: theme.textSecondary,
      lineHeight: 18,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.warning,
      marginRight: 8,
      marginTop: 2,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    statusText: {
      fontSize: 14,
      color: theme.warning,
      fontWeight: '600',
    },
  });

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scrollContent}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.iconContainer}>
          <Clock size={36} color={theme.warning} />
        </View>
        <Text style={s.title}>Account Pending Approval</Text>
        <Text style={s.subtitle}>Your recruiter account is under review</Text>
        <View style={s.statusRow}>
          <View style={s.statusDot} />
          <Text style={s.statusText}>Waiting for admin approval</Text>
        </View>
      </View>

      {/* Content */}
      <View style={s.content}>
        {/* Account Information */}
        <View style={s.infoCard}>
          <Text style={s.infoCardTitle}>Account Information</Text>
          
          <View style={s.infoItem}>
            <User size={16} color={theme.textSecondary} style={s.infoIcon} />
            <Text style={s.infoLabel}>Name:</Text>
            <Text style={s.infoValue}>{user?.name || 'N/A'}</Text>
          </View>
          
          <View style={s.infoItem}>
            <Mail size={16} color={theme.textSecondary} style={s.infoIcon} />
            <Text style={s.infoLabel}>Email:</Text>
            <Text style={s.infoValue}>{user?.email || 'N/A'}</Text>
          </View>
          
          <View style={s.infoItem}>
            <User size={16} color={theme.textSecondary} style={s.infoIcon} />
            <Text style={s.infoLabel}>Company:</Text>
            <Text style={s.infoValue}>{user?.recruiterProfile?.companyId?.name || user?.recruiterProfile?.companyId || 'N/A'}</Text>
          </View>
        </View>

        {/* Approval Process */}
        <View style={s.stepsCard}>
          <Text style={s.infoCardTitle}>Approval Process</Text>
          
          <View style={s.stepItem}>
            <View style={s.stepNumber}>
              <Text style={s.stepNumberText}>1</Text>
            </View>
            <View style={s.stepContent}>
              <Text style={s.stepTitle}>Account Review</Text>
              <Text style={s.stepDescription}>Our team reviews your company information and verifies legitimacy</Text>
            </View>
          </View>
          
          <View style={s.stepItem}>
            <View style={s.stepNumber}>
              <Text style={s.stepNumberText}>2</Text>
            </View>
            <View style={s.stepContent}>
              <Text style={s.stepTitle}>Verification</Text>
              <Text style={s.stepDescription}>We may contact you to verify additional information</Text>
            </View>
          </View>
          
          <View style={s.stepItem}>
            <View style={s.stepNumber}>
              <Text style={s.stepNumberText}>3</Text>
            </View>
            <View style={s.stepContent}>
              <Text style={s.stepTitle}>Approval</Text>
              <Text style={s.stepDescription}>Once approved, you'll be able to post jobs and manage applications</Text>
            </View>
          </View>
        </View>

        {/* Check Status Button */}
        <TouchableOpacity
          style={s.checkButton}
          onPress={checkApprovalStatus}
          disabled={checking}
        >
          <RefreshCw size={18} color="#fff" style={{ marginRight: 8 }} />
          <Text style={s.checkButtonText}>
            {checking ? 'Checking...' : 'Check Approval Status'}
          </Text>
        </TouchableOpacity>

        {/* Contact Information */}
        <View style={s.contactCard}>
          <Text style={s.contactTitle}>Need Help?</Text>
          <Text style={s.contactText}>
            If you have questions about your application status or need to update your information, 
            please contact our support team.
          </Text>
        </View>

        {/* Actions */}
        <TouchableOpacity style={s.actionButton} onPress={handleLogout}>
          <Text style={s.actionButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
