import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { onboardingApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';

const OnboardingScreen = ({ navigation }: any) => {
  const { updateUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<any>({
    age: '',
    gender: '',
    height: '',
    weight: '',
    activityLevel: '',
    goal: '',
    medicalConditions: [],
    dietaryRestrictions: [],
    sleepHours: '',
    stressLevel: '',
    waterIntake: '',
  });

  const steps = [
    { id: 1, title: 'Basic Info' },
    { id: 2, title: 'Goals' },
    { id: 3, title: 'Health' },
    { id: 4, title: 'Wellness' },
  ];

  const handleNext = () => {
    // Validation for current step
    if (currentStep === 1) {
      if (!formData.age || !formData.gender || !formData.height || !formData.weight) {
        Alert.alert('Missing Info', 'Please fill in all basic information.');
        return;
      }
    } else if (currentStep === 2) {
      if (!formData.activityLevel || !formData.goal) {
        Alert.alert('Missing Info', 'Please select your activity level and fitness goal.');
        return;
      }
    }

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // Convert numeric strings to numbers
      const finalData = {
        ...formData,
        age: parseInt(formData.age) || 0,
        height: parseFloat(formData.height) || 0,
        weight: parseFloat(formData.weight) || 0,
        sleepHours: parseFloat(formData.sleepHours) || 0,
        waterIntake: parseFloat(formData.waterIntake) || 0,
      };

      const response = await onboardingApi.saveOnboardingData(finalData);
      if (response.success && response.data) {
        updateUser({ onboardingCompleted: true, onboardingData: finalData });
        // navigation.replace('Main') will be handled by AuthNavigator state change
      } else {
        throw new Error(response.message || 'Failed to save profile');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Input
        label="Age"
        placeholder="e.g. 25"
        keyboardType="number-pad"
        value={formData.age.toString()}
        onChangeText={(text) => setFormData({ ...formData, age: text })}
      />
      <Text style={styles.label}>Gender</Text>
      <View style={styles.optionsGrid}>
        {['Male', 'Female', 'Other'].map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.optionButton, formData.gender === option && styles.selectedOption]}
            onPress={() => setFormData({ ...formData, gender: option })}
          >
            <Text style={[styles.optionText, formData.gender === option && styles.selectedOptionText]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Input
        label="Height (cm)"
        placeholder="e.g. 175"
        keyboardType="number-pad"
        value={formData.height.toString()}
        onChangeText={(text) => setFormData({ ...formData, height: text })}
      />
      <Input
        label="Weight (kg)"
        placeholder="e.g. 70"
        keyboardType="number-pad"
        value={formData.weight.toString()}
        onChangeText={(text) => setFormData({ ...formData, weight: text })}
      />
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.label}>Activity Level</Text>
      <View style={styles.selectColumn}>
        {['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extra Active'].map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.selectButton, formData.activityLevel === option && styles.selectedSelect]}
            onPress={() => setFormData({ ...formData, activityLevel: option })}
          >
            <Text style={[styles.selectText, formData.activityLevel === option && styles.selectedSelectText]}>
              {option}
            </Text>
            {formData.activityLevel === option && <Check size={20} color={COLORS.white} />}
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { marginTop: SPACING.lg }]}>Fitness Goal</Text>
      <View style={styles.selectColumn}>
        {['Weight Loss', 'Stay Healthy', 'Build Muscle', 'Increase Flexibility', 'Improve Stamina'].map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.selectButton, formData.goal === option && styles.selectedSelect]}
            onPress={() => setFormData({ ...formData, goal: option })}
          >
            <Text style={[styles.selectText, formData.goal === option && styles.selectedSelectText]}>
              {option}
            </Text>
            {formData.goal === option && <Check size={20} color={COLORS.white} />}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.label}>Medical Conditions (Comma separated)</Text>
      <Input
        placeholder="e.g. Asthma, Hypertension"
        value={formData.medicalConditions.join(', ')}
        onChangeText={(text) => setFormData({ ...formData, medicalConditions: text.split(',').map((s: string) => s.trim()) })}
      />

      <Text style={[styles.label, { marginTop: SPACING.lg }]}>Dietary Restrictions</Text>
      <View style={styles.optionsGrid}>
        {['Vegan', 'Vegetarian', 'Gluten-Free', 'Keto', 'Paleo', 'None'].map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.optionButton, formData.dietaryRestrictions.includes(option) && styles.selectedOption]}
            onPress={() => {
              const current = formData.dietaryRestrictions;
              if (current.includes(option)) {
                setFormData({ ...formData, dietaryRestrictions: current.filter((i: string) => i !== option) });
              } else {
                setFormData({ ...formData, dietaryRestrictions: [...current, option] });
              }
            }}
          >
            <Text style={[styles.optionText, formData.dietaryRestrictions.includes(option) && styles.selectedOptionText]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Input
        label="Typical Sleep (hours/night)"
        placeholder="e.g. 7"
        keyboardType="number-pad"
        value={formData.sleepHours.toString()}
        onChangeText={(text) => setFormData({ ...formData, sleepHours: text })}
      />
      <Text style={styles.label}>Stress Level</Text>
      <View style={styles.optionsGrid}>
        {['Low', 'Moderate', 'High'].map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.optionButton, formData.stressLevel === option && styles.selectedOption]}
            onPress={() => setFormData({ ...formData, stressLevel: option })}
          >
            <Text style={[styles.optionText, formData.stressLevel === option && styles.selectedOptionText]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Input
        label="Daily Water Target (glasses)"
        placeholder="e.g. 8"
        keyboardType="number-pad"
        value={formData.waterIntake.toString()}
        onChangeText={(text) => setFormData({ ...formData, waterIntake: text })}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Let's get to know you</Text>
            <Text style={styles.subtitle}>Help us personalize your experience</Text>
            
            <View style={styles.progressBar}>
              {steps.map((step) => (
                <View
                  key={step.id}
                  style={[
                    styles.progressStep,
                    step.id <= currentStep && styles.activeProgressStep,
                  ]}
                />
              ))}
            </View>
          </View>

          <Text style={styles.stepTitle}>{steps[currentStep - 1].title}</Text>

          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}

          <View style={styles.footer}>
            {currentStep > 1 ? (
              <TouchableOpacity style={styles.backButton} onPress={handleBack}>
                <ChevronLeft color={COLORS.primary} size={24} />
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            ) : <View />}
            
            <TouchableOpacity 
              style={styles.nextButton} 
              onPress={handleNext}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.nextButtonText}>
                    {currentStep === 4 ? 'Complete' : 'Next'}
                  </Text>
                  <ChevronRight color={COLORS.white} size={24} />
                </>
              )}
            </TouchableOpacity>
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
  scrollContent: {
    flexGrow: 1,
    padding: SPACING.xl,
  },
  header: {
    marginTop: Platform.OS === 'ios' ? 20 : 0,
    marginBottom: SPACING.xl,
  },
  title: {
    ...FONTS.h2,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...FONTS.body1,
    color: COLORS.textLight,
    marginBottom: SPACING.lg,
  },
  progressBar: {
    flexDirection: 'row',
    height: 4,
    gap: SPACING.sm,
  },
  progressStep: {
    flex: 1,
    backgroundColor: COLORS.border,
    borderRadius: 2,
  },
  activeProgressStep: {
    backgroundColor: COLORS.primary,
  },
  stepTitle: {
    ...FONTS.h3,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  stepContainer: {
    flex: 1,
  },
  label: {
    ...FONTS.body2,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  optionButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  selectedOption: {
    borderColor: COLORS.primary,
    backgroundColor: '#eff6ff',
  },
  optionText: {
    ...FONTS.body2,
    color: COLORS.text,
  },
  selectedOptionText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  selectColumn: {
    gap: SPACING.sm,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  selectedSelect: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  selectText: {
    ...FONTS.body1,
    color: COLORS.text,
  },
  selectedSelectText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xxl,
    alignItems: 'center',
    paddingBottom: SPACING.xxl,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  backButtonText: {
    ...FONTS.body1,
    color: COLORS.primary,
    fontWeight: '600',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: SIZES.radius,
    gap: SPACING.xs,
    minWidth: 140,
    justifyContent: 'center',
  },
  nextButtonText: {
    ...FONTS.body1,
    color: COLORS.white,
    fontWeight: '600',
  },
});

export default OnboardingScreen;
