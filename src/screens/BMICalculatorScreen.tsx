import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
} from 'react-native';
import { Calculator, Activity, TrendingUp, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';

interface BMICategory {
  category: string;
  color: string;
  bg: string;
  description: string;
  icon: any;
}

const getBMICategory = (bmi: number): BMICategory => {
  if (bmi < 18.5) return {
    category: 'Underweight',
    color: '#3b82f6',
    bg: '#eff6ff',
    description: 'Consider a nutrient-rich diet and consult a healthcare provider.',
    icon: TrendingDown,
  };
  if (bmi < 25) return {
    category: 'Healthy Weight',
    color: '#16a34a',
    bg: '#f0fdf4',
    description: 'Great! You are in a healthy weight range. Keep it up!',
    icon: CheckCircle,
  };
  if (bmi < 30) return {
    category: 'Overweight',
    color: '#ca8a04',
    bg: '#fefce8',
    description: 'Consider working on weight management through diet and exercise.',
    icon: AlertCircle,
  };
  return {
    category: 'Obese',
    color: '#dc2626',
    bg: '#fef2f2',
    description: "Consult with a healthcare provider for personalized guidance.",
    icon: TrendingUp,
  };
};

const BMICalculatorScreen = () => {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [bmi, setBMI] = useState<number | null>(null);

  const calculateBMI = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (!w || !h || w <= 0 || h <= 0) return;

    let bmiValue: number;
    if (unit === 'metric') {
      bmiValue = w / Math.pow(h / 100, 2);
    } else {
      bmiValue = (w / Math.pow(h, 2)) * 703;
    }
    setBMI(parseFloat(bmiValue.toFixed(1)));
  };

  const bmiCategory = bmi ? getBMICategory(bmi) : null;
  const Icon = bmiCategory?.icon;

  const bmiGaugeRanges = [
    { label: 'Under', max: 18.5, color: '#3b82f6' },
    { label: 'Healthy', max: 25, color: '#16a34a' },
    { label: 'Over', max: 30, color: '#ca8a04' },
    { label: 'Obese', max: 40, color: '#dc2626' },
  ];

  const getBMIPositionPercent = (bmi: number) => {
    const clamped = Math.max(10, Math.min(40, bmi));
    return ((clamped - 10) / 30) * 100;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Unit Toggle */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Unit System</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, unit === 'metric' && styles.toggleBtnActive]}
              onPress={() => setUnit('metric')}
            >
              <Text style={[styles.toggleText, unit === 'metric' && styles.toggleTextActive]}>Metric (kg, cm)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, unit === 'imperial' && styles.toggleBtnActive]}
              onPress={() => setUnit('imperial')}
            >
              <Text style={[styles.toggleText, unit === 'imperial' && styles.toggleTextActive]}>Imperial (lbs, in)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Inputs */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Your Measurements</Text>
          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Weight ({unit === 'metric' ? 'kg' : 'lbs'})</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={weight}
                onChangeText={setWeight}
                placeholder={unit === 'metric' ? '70' : '154'}
                placeholderTextColor={COLORS.textLight}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Height ({unit === 'metric' ? 'cm' : 'in'})</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={height}
                onChangeText={setHeight}
                placeholder={unit === 'metric' ? '170' : '67'}
                placeholderTextColor={COLORS.textLight}
              />
            </View>
          </View>
          <TouchableOpacity style={styles.calcButton} onPress={calculateBMI}>
            <Calculator size={20} color={COLORS.white} />
            <Text style={styles.calcButtonText}>Calculate BMI</Text>
          </TouchableOpacity>
        </View>

        {/* Result Card */}
        {bmi && bmiCategory && Icon && (
          <View style={[styles.card, { borderWidth: 2, borderColor: bmiCategory.color }]}>
            <Text style={styles.sectionTitle}>Your BMI Result</Text>
            <View style={[styles.bmiCircle, { backgroundColor: bmiCategory.bg }]}>
              <Text style={[styles.bmiValue, { color: bmiCategory.color }]}>{bmi}</Text>
              <Text style={[styles.bmiLabel, { color: bmiCategory.color }]}>BMI</Text>
            </View>
            <View style={styles.categoryRow}>
              <Icon size={22} color={bmiCategory.color} />
              <Text style={[styles.categoryText, { color: bmiCategory.color }]}>{bmiCategory.category}</Text>
            </View>
            <View style={[styles.descBox, { backgroundColor: bmiCategory.bg }]}>
              <Text style={[styles.descText, { color: bmiCategory.color }]}>{bmiCategory.description}</Text>
            </View>

            {/* Gauge */}
            <View style={styles.gaugeSection}>
              <Text style={styles.gaugeSectionTitle}>BMI Scale</Text>
              <View style={styles.gaugeBar}>
                {bmiGaugeRanges.map((r, i) => (
                  <View key={i} style={[styles.gaugeSegment, { backgroundColor: r.color }]} />
                ))}
                <View style={[styles.gaugeCursor, { left: `${getBMIPositionPercent(bmi)}%` as any }]} />
              </View>
              <View style={styles.gaugeLabels}>
                <Text style={styles.gaugeLabel}>10</Text>
                <Text style={styles.gaugeLabel}>18.5</Text>
                <Text style={styles.gaugeLabel}>25</Text>
                <Text style={styles.gaugeLabel}>30</Text>
                <Text style={styles.gaugeLabel}>40</Text>
              </View>
            </View>
          </View>
        )}

        {/* Info Card */}
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Activity size={20} color={COLORS.primary} />
            <Text style={styles.infoTitle}>Understanding BMI</Text>
          </View>
          <Text style={styles.infoText}>
            Body Mass Index (BMI) is a measure of body fat based on height and weight. It is a useful screening tool, but doesn't directly measure body fat percentage.
          </Text>
          <Text style={[styles.infoText, { marginTop: 8 }]}>
            <Text style={{ fontWeight: '700', color: COLORS.text }}>Limitations: </Text>
            BMI doesn't account for muscle mass, bone density, or body composition. Athletes may have a high BMI due to muscle, not excess fat.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: SPACING.lg },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: { ...FONTS.h4, color: COLORS.text, marginBottom: SPACING.md },
  toggleRow: { flexDirection: 'row', gap: SPACING.sm },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  toggleBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  toggleText: { ...FONTS.body2, color: COLORS.textLight },
  toggleTextActive: { color: COLORS.white, fontWeight: '700' },
  inputRow: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
  inputGroup: { flex: 1 },
  inputLabel: { fontSize: 12, color: COLORS.textLight, marginBottom: 4 },
  input: {
    height: 50,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    ...FONTS.body2,
  },
  calcButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  calcButtonText: { ...FONTS.button, color: COLORS.white },
  bmiCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  bmiValue: { fontSize: 40, fontWeight: '800' },
  bmiLabel: { fontSize: 14, fontWeight: '600' },
  categoryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: SPACING.md },
  categoryText: { ...FONTS.h3, fontWeight: '700' },
  descBox: { borderRadius: 8, padding: SPACING.md, marginBottom: SPACING.lg },
  descText: { textAlign: 'center', ...FONTS.body2, fontWeight: '500' },
  gaugeSection: { marginTop: 4 },
  gaugeSectionTitle: { fontSize: 12, color: COLORS.textLight, marginBottom: 4 },
  gaugeBar: { height: 16, flexDirection: 'row', borderRadius: 8, overflow: 'hidden', position: 'relative' },
  gaugeSegment: { flex: 1 },
  gaugeCursor: {
    position: 'absolute',
    top: 0,
    width: 4,
    height: '100%',
    backgroundColor: '#1e293b',
    marginLeft: -2,
  },
  gaugeLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  gaugeLabel: { fontSize: 10, color: COLORS.textLight },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: SPACING.sm },
  infoTitle: { ...FONTS.h4, color: COLORS.text },
  infoText: { ...FONTS.body2, color: COLORS.textLight, lineHeight: 20 },
});

export default BMICalculatorScreen;
