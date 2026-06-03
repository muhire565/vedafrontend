import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { ChevronLeft, Mail, KeyRound, Lock, Sparkles } from 'lucide-react-native';
import Input from '../components/Input';
import Button from '../components/Button';
import { COLORS, SPACING, FONTS } from '../constants/Theme';
import { authApi } from '../services/api';
import { webSafeElevation } from '../utils/elevation';

const ForgotPasswordScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; code?: string; newPassword?: string }>({});

  const validateRequest = () => {
    const next: { email?: string } = {};
    if (!email) next.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) next.email = 'Email is invalid';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateReset = () => {
    const next: { code?: string; newPassword?: string } = {};
    if (!code) next.code = 'Reset code is required';
    else if (!/^\d{6}$/.test(code)) next.code = 'Code must be 6 digits';
    if (!newPassword) next.newPassword = 'New password is required';
    else if (newPassword.length < 8) next.newPassword = 'Password must be at least 8 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const sendCode = async () => {
    if (!validateRequest()) return;
    setIsLoading(true);
    try {
      await authApi.forgotPassword(email);
      Alert.alert('Check your email', 'A reset code has been sent if this account exists.');
      setStep('reset');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not send reset code');
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!validateReset()) return;
    setIsLoading(true);
    try {
      await authApi.resetPassword(email, code, newPassword);
      Alert.alert('Success', 'Password reset successful. Please sign in with your new password.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (error: any) {
      Alert.alert('Reset failed', error.message || 'Could not reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backRow} onPress={() => navigation.navigate('Login')}>
            <ChevronLeft size={22} color={COLORS.primary} />
            <Text style={styles.backText}>Back to login</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.badge}>
              <Sparkles size={14} color={COLORS.primary} />
              <Text style={styles.badgeText}>PASSWORD RECOVERY</Text>
            </View>
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              {step === 'request'
                ? 'Enter your email and we will send a secure reset code.'
                : 'Enter the 6-digit code from your email and set a new password.'}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.labelRow}>
              <Mail size={14} color={COLORS.textLight} />
              <Text style={styles.fieldLabel}>Email address</Text>
            </View>
            <Input
              label=""
              placeholder="veda@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              error={errors.email}
            />

            {step === 'reset' && (
              <>
                <View style={styles.labelRow}>
                  <KeyRound size={14} color={COLORS.textLight} />
                  <Text style={styles.fieldLabel}>Reset code</Text>
                </View>
                <Input
                  label=""
                  placeholder="123456"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  error={errors.code}
                />

                <View style={styles.labelRow}>
                  <Lock size={14} color={COLORS.textLight} />
                  <Text style={styles.fieldLabel}>New password</Text>
                </View>
                <Input
                  label=""
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  error={errors.newPassword}
                />
              </>
            )}

            {step === 'request' ? (
              <Button title="Send Reset Code" onPress={sendCode} loading={isLoading} style={styles.button} />
            ) : (
              <>
                <Button title="Reset Password" onPress={resetPassword} loading={isLoading} style={styles.button} />
                <TouchableOpacity
                  style={styles.secondaryAction}
                  onPress={sendCode}
                  disabled={isLoading}
                >
                  <Text style={styles.secondaryActionText}>Resend code</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fbff' },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: SPACING.lg },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: SPACING.lg,
  },
  backText: { ...FONTS.body2, color: COLORS.primary, fontWeight: '600' },
  header: { marginBottom: SPACING.lg },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: SPACING.sm,
  },
  badgeText: {
    fontSize: 10,
    letterSpacing: 0.6,
    color: COLORS.primary,
    fontWeight: '700',
  },
  title: { ...FONTS.h1, color: '#0f172a', marginBottom: SPACING.xs },
  subtitle: { ...FONTS.body1, color: '#475569' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...webSafeElevation(0.1, 8, 3),
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  button: { marginTop: SPACING.md },
  secondaryAction: { alignItems: 'center', marginTop: SPACING.md },
  secondaryActionText: { ...FONTS.body2, color: COLORS.primary, fontWeight: '700' },
});

export default ForgotPasswordScreen;
