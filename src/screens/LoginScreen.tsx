import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { COLORS, SPACING, FONTS } from '../constants/Theme';
import {
  ChevronLeft,
  Sparkles,
  Mail,
  Lock,
  HeartPulse,
  ShieldCheck,
} from 'lucide-react-native';
import { webSafeElevation } from '../utils/elevation';

const LoginScreen = ({ navigation }: any) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
    
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      await login(email, password);
      // AuthContext will handle state update and navigation if wrapped correctly
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Please check your credentials');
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
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => navigation.navigate('Welcome')}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <ChevronLeft size={22} color={COLORS.primary} />
            <Text style={styles.backText}>Home</Text>
          </TouchableOpacity>
          <View style={styles.header}>
            <View style={styles.badge}>
              <Sparkles size={14} color={COLORS.primary} />
              <Text style={styles.badgeText}>WELCOME BACK</Text>
            </View>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Sign in to continue your personalized health journey with Medifit AI.
            </Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.inlineTitle}>
              <View style={styles.inlineTitleLeft}>
                <HeartPulse size={14} color={COLORS.primary} />
                <Text style={styles.formTitle}>Sign in securely</Text>
              </View>
              <View style={styles.secureRow}>
                <ShieldCheck size={12} color="#16a34a" />
                <Text style={styles.secureText}>Encrypted</Text>
              </View>
            </View>

            <View style={styles.inputLabelRow}>
              <Mail size={14} color={COLORS.textLight} />
              <Text style={styles.fieldTitle}>Email address</Text>
            </View>
            <Input
              label=""
              placeholder="veda@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              error={errors.email}
            />

            <View style={styles.inputLabelRow}>
              <Lock size={14} color={COLORS.textLight} />
              <Text style={styles.fieldTitle}>Password</Text>
            </View>
            <Input
              label=""
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              error={errors.password}
            />

            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={() => navigation.navigate('ForgotPassword')}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <Button
              title="Sign In"
              onPress={handleLogin}
              loading={isLoading}
              style={styles.button}
            />
            <Text style={styles.helperText}>
              New here? Create your account in less than a minute.
            </Text>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                <Text style={styles.linkText}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
    backgroundColor: '#f8fbff',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: SPACING.lg,
  },
  backText: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '600',
  },
  header: {
    marginBottom: SPACING.lg,
  },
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
  title: {
    ...FONTS.h1,
    color: '#0f172a',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...FONTS.body1,
    color: '#475569',
  },
  formCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    ...webSafeElevation(0.1, 8, 3),
  },
  inlineTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  inlineTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  formTitle: {
    ...FONTS.h4,
    color: '#0f172a',
  },
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  secureText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803d',
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.xs,
    marginBottom: 2,
  },
  fieldTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: SPACING.lg,
  },
  forgotPasswordText: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '600',
  },
  button: {
    marginTop: SPACING.sm,
  },
  helperText: {
    ...FONTS.body2,
    color: '#64748b',
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  footerText: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  linkText: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '600',
  },
});

export default LoginScreen;
