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
  UserRound,
  Mail,
  Phone,
  Lock,
  ShieldCheck,
} from 'lucide-react-native';
import { webSafeElevation } from '../utils/elevation';

const SignupScreen = ({ navigation }: any) => {
  const { signup } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
  }>({});

  const validate = () => {
    const newErrors: any = {};
    if (!fullName) newErrors.fullName = 'Full Name is required';
    if (!email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
    if (!phone) newErrors.phone = 'Phone number is required';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Must be at least 6 characters';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;

    setIsLoading(true);
    try {
      await signup(fullName, email, phone, password);
      Alert.alert(
        'Success',
        'Account created! Please verify your email.',
        [{ text: 'OK', onPress: () => navigation.navigate('VerifyEmail', { email }) }]
      );
    } catch (error: any) {
      Alert.alert('Signup Failed', error.message || 'An error occurred');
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
              <Text style={styles.badgeText}>CREATE YOUR ACCOUNT</Text>
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Join Medifit AI and start your personalized health journey.
            </Text>
          </View>

          <View style={styles.formCard}>
            <View style={styles.inlineTitle}>
              <Text style={styles.formTitle}>Your details</Text>
              <View style={styles.secureRow}>
                <ShieldCheck size={12} color="#16a34a" />
                <Text style={styles.secureText}>Secure</Text>
              </View>
            </View>

            <View style={styles.inputLabelRow}>
              <UserRound size={14} color={COLORS.textLight} />
              <Text style={styles.fieldTitle}>Full name</Text>
            </View>
            <Input
              label=""
              placeholder="Veda"
              value={fullName}
              onChangeText={setFullName}
              error={errors.fullName}
            />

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
              <Phone size={14} color={COLORS.textLight} />
              <Text style={styles.fieldTitle}>Phone number</Text>
            </View>
            <Input
              label=""
              placeholder="+250 788 000 000"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              error={errors.phone}
            />

            <View style={styles.inputLabelRow}>
              <Lock size={14} color={COLORS.textLight} />
              <Text style={styles.fieldTitle}>Password</Text>
            </View>
            <Input
              label=""
              placeholder="At least 6 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              error={errors.password}
            />

            <Button
              title="Create Account"
              onPress={handleSignup}
              loading={isLoading}
              style={styles.button}
            />
            <Text style={styles.helperText}>
              By creating an account, you agree to our Terms and Privacy Policy.
            </Text>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.linkText}>Sign In</Text>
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
    backgroundColor: '#f8fbff',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  backText: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '600',
  },
  header: {
    marginTop: SPACING.lg,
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
    marginBottom: 6,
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
  button: {
    marginTop: SPACING.lg,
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
    marginBottom: SPACING.md,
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

export default SignupScreen;
