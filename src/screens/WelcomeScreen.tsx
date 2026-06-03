import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {
  Activity,
  Dumbbell,
  Apple,
  Bot,
  Sparkles,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { webSafeElevation } from '../utils/elevation';

const WelcomeScreen = ({
  navigation,
}: {
  navigation: { navigate: (name: string) => void };
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.glowTop} />
          <View style={styles.glowBottom} />
          <View style={styles.logoWrap}>
            <Activity size={34} color={COLORS.primary} />
          </View>
          <View style={styles.badge}>
            <Sparkles size={14} color={COLORS.primary} />
            <Text style={styles.badgeText}>AI-POWERED HEALTH PLATFORM</Text>
          </View>
          <Text style={styles.brand}>Medifit AI</Text>
          <Text style={styles.tagline}>
            Personalized workouts, smart nutrition, and coaching designed around your lifestyle.
          </Text>
          <View style={styles.trustRow}>
            <ShieldCheck size={14} color="#16a34a" />
            <Text style={styles.trustText}>Private, secure, and built for daily consistency</Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>Everything you need in one app</Text>
          <View style={styles.featureRow}>
            <View style={[styles.featureIconWrap, { backgroundColor: '#dbeafe' }]}>
              <Dumbbell size={18} color="#2563eb" />
            </View>
            <Text style={styles.featureText}>Adaptive workout plans for every level</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={[styles.featureIconWrap, { backgroundColor: '#dcfce7' }]}>
              <Apple size={18} color="#16a34a" />
            </View>
            <Text style={styles.featureText}>Meal planning and nutrition tracking</Text>
          </View>
          <View style={styles.featureRow}>
            <View style={[styles.featureIconWrap, { backgroundColor: '#ede9fe' }]}>
              <Bot size={18} color="#7c3aed" />
            </View>
            <Text style={styles.featureText}>24/7 AI coach to guide your progress</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.9}
        >
          <Text style={styles.primaryBtnText}>Sign In</Text>
          <ArrowRight size={18} color={COLORS.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Signup')}
          activeOpacity={0.9}
        >
          <Text style={styles.secondaryBtnText}>Create Free Account</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fbff',
  },
  scroll: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#e5eefb',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
    alignItems: 'center',
    overflow: 'hidden',
    ...webSafeElevation(0.12, 10, 4),
  },
  glowTop: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#dbeafe',
  },
  glowBottom: {
    position: 'absolute',
    bottom: -80,
    left: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#eff6ff',
  },
  logoWrap: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#eef4ff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dbeafe',
    marginBottom: SPACING.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#dbeafe',
    marginBottom: SPACING.md,
  },
  badgeText: {
    fontSize: 10,
    letterSpacing: 0.6,
    fontWeight: '700',
    color: '#2563eb',
  },
  brand: {
    ...FONTS.h1,
    color: '#0f172a',
    marginBottom: SPACING.sm,
  },
  tagline: {
    ...FONTS.body1,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 23,
    paddingHorizontal: SPACING.sm,
  },
  trustRow: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trustText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#166534',
  },
  featureCard: {
    marginTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: SPACING.lg,
  },
  featureTitle: {
    ...FONTS.h4,
    color: '#0f172a',
    marginBottom: SPACING.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  featureIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  featureText: {
    ...FONTS.body2,
    color: '#334155',
    flex: 1,
    lineHeight: 20,
  },
  primaryBtn: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    ...webSafeElevation(0.16, 10, 5),
  },
  primaryBtnText: {
    ...FONTS.button,
    color: COLORS.white,
  },
  secondaryBtn: {
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  secondaryBtnText: {
    ...FONTS.button,
    color: COLORS.primary,
  },
});

export default WelcomeScreen;
