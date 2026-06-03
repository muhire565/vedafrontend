import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { Check } from 'lucide-react-native';
import { userApi, User } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';

const GOAL_OPTIONS = [
  { value: 'lose-weight', label: 'Lose Weight' },
  { value: 'gain-weight', label: 'Gain Weight' },
  { value: 'build-muscle', label: 'Build Muscle' },
  { value: 'maintain-weight', label: 'Maintain Weight' },
  { value: 'improve-health', label: 'Improve Overall Health' },
];

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary' },
  { value: 'light', label: 'Light' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'active', label: 'Active' },
  { value: 'very-active', label: 'Very Active' },
];

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
];

type PickerField = 'gender' | 'goal' | 'activityLevel' | null;

const ProfileEditScreen = ({ navigation }: any) => {
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerField, setPickerField] = useState<PickerField>(null);
  const [profileUser, setProfileUser] = useState<User | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState('lose-weight');
  const [activityLevel, setActivityLevel] = useState('moderate');

  const load = async () => {
    setLoading(true);
    try {
      const res = await userApi.getProfile();
      if (res.success && res.data?.user) {
        const u = res.data.user;
        setProfileUser(u);
        setFullName(u.fullName || '');
        setPhone(u.phone || '');
        setAge(u.onboardingData?.age != null ? String(u.onboardingData.age) : '');
        setGender((u.onboardingData?.gender as string) || 'male');
        setHeight(u.onboardingData?.height != null ? String(u.onboardingData.height) : '');
        setWeight(u.onboardingData?.weight != null ? String(u.onboardingData.weight) : '');
        setGoal(u.onboardingData?.goal || 'lose-weight');
        setActivityLevel(u.onboardingData?.activityLevel || 'moderate');
        updateUser(u);
      } else {
        Alert.alert('Error', res.message || 'Failed to load profile');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const bmi = (() => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (h > 0 && w > 0) {
      const hm = h / 100;
      return (w / (hm * hm)).toFixed(1);
    }
    return null;
  })();

  const handleSave = async () => {
    setSaving(true);
    try {
      const updateData = {
        fullName,
        phone,
        onboardingData: {
          age: age ? parseInt(age, 10) : undefined,
          gender,
          height: height ? parseFloat(height) : undefined,
          weight: weight ? parseFloat(weight) : undefined,
          goal,
          activityLevel,
        },
      };
      const res = await userApi.updateProfile(updateData);
      if (res.success && res.data?.user) {
        setProfileUser(res.data.user);
        updateUser(res.data.user);
        Alert.alert('Saved', 'Your profile was updated.');
        navigation.goBack();
      } else {
        Alert.alert('Error', res.message || 'Update failed');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const renderPickerModal = () => {
    let options: { value: string; label: string }[] = [];
    let current = '';
    let onSelect = (_: string) => {};

    if (pickerField === 'gender') {
      options = GENDER_OPTIONS;
      current = gender;
      onSelect = (v) => setGender(v);
    } else if (pickerField === 'goal') {
      options = GOAL_OPTIONS;
      current = goal;
      onSelect = (v) => setGoal(v);
    } else if (pickerField === 'activityLevel') {
      options = ACTIVITY_OPTIONS;
      current = activityLevel;
      onSelect = (v) => setActivityLevel(v);
    } else {
      return null;
    }

    return (
      <Modal visible transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setPickerField(null)}
        >
          <View style={styles.modalSheet}>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalRow}
                  onPress={() => {
                    onSelect(item.value);
                    setPickerField(null);
                  }}
                >
                  <Text style={styles.modalRowText}>{item.label}</Text>
                  {item.value === current ? (
                    <Check size={20} color={COLORS.primary} />
                  ) : null}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (!profileUser) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.muted}>Could not load profile.</Text>
        <TouchableOpacity onPress={load}>
          <Text style={styles.link}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const labelFor = (
    list: { value: string; label: string }[],
    value: string
  ) => list.find((x) => x.value === value)?.label || value;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionLabel}>Personal</Text>
        <View style={styles.card}>
          <Text style={styles.inputLabel}>Full name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Your name"
            placeholderTextColor={COLORS.textLight}
          />
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={[styles.input, styles.inputDisabled]}
            value={profileUser.email}
            editable={false}
          />
          <Text style={styles.inputLabel}>Phone</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="Phone"
            placeholderTextColor={COLORS.textLight}
          />
          <Text style={styles.inputLabel}>Age</Text>
          <TextInput
            style={styles.input}
            value={age}
            onChangeText={setAge}
            keyboardType="number-pad"
            placeholder="Years"
            placeholderTextColor={COLORS.textLight}
          />
          <Text style={styles.inputLabel}>Gender</Text>
          <TouchableOpacity
            style={styles.selectBtn}
            onPress={() => setPickerField('gender')}
          >
            <Text style={styles.selectBtnText}>{labelFor(GENDER_OPTIONS, gender)}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>Body metrics</Text>
        <View style={styles.card}>
          <Text style={styles.inputLabel}>Height (cm)</Text>
          <TextInput
            style={styles.input}
            value={height}
            onChangeText={setHeight}
            keyboardType="decimal-pad"
          />
          <Text style={styles.inputLabel}>Weight (kg)</Text>
          <TextInput
            style={styles.input}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
          />
          {bmi ? (
            <Text style={styles.bmiHint}>BMI (estimate): {bmi}</Text>
          ) : null}
        </View>

        <Text style={styles.sectionLabel}>Goals</Text>
        <View style={styles.card}>
          <Text style={styles.inputLabel}>Primary goal</Text>
          <TouchableOpacity style={styles.selectBtn} onPress={() => setPickerField('goal')}>
            <Text style={styles.selectBtnText}>{labelFor(GOAL_OPTIONS, goal)}</Text>
          </TouchableOpacity>
          <Text style={styles.inputLabel}>Activity level</Text>
          <TouchableOpacity
            style={styles.selectBtn}
            onPress={() => setPickerField('activityLevel')}
          >
            <Text style={styles.selectBtnText}>{labelFor(ACTIVITY_OPTIONS, activityLevel)}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.saveBtnText}>Save changes</Text>
          )}
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
      {renderPickerModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  scroll: { padding: SPACING.lg },
  sectionLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
    fontWeight: '700',
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputLabel: { ...FONTS.body2, color: COLORS.textLight, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    ...FONTS.body1,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  inputDisabled: { backgroundColor: '#f1f5f9', color: COLORS.textLight },
  selectBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    marginBottom: SPACING.md,
  },
  selectBtnText: { ...FONTS.body1, color: COLORS.text },
  bmiHint: { ...FONTS.body2, color: COLORS.primary, marginBottom: SPACING.sm },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: { ...FONTS.button, color: COLORS.white },
  muted: { ...FONTS.body2, color: COLORS.textLight },
  link: { ...FONTS.body2, color: COLORS.primary, marginTop: SPACING.sm },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '50%',
    paddingBottom: SPACING.lg,
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalRowText: { ...FONTS.body1, color: COLORS.text },
});

export default ProfileEditScreen;
