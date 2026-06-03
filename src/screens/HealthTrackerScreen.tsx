import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { healthTrackerApi } from '../services/api';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { webSafeElevation } from '../utils/elevation';
import { 
  Footprints, 
  Droplets, 
  Moon, 
  Weight,
  Plus,
  Minus,
  Save
} from 'lucide-react-native';
import Button from '../components/Button';

const TrackerItem = ({ title, value, unit, icon: Icon, color, onIncrement, onDecrement }: any) => (
  <View style={styles.trackerCard}>
    <View style={styles.trackerHeader}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
        <Icon size={24} color={color} />
      </View>
      <Text style={styles.trackerTitle}>{title}</Text>
    </View>
    
    <View style={styles.controls}>
      <TouchableOpacity 
        style={styles.controlButton} 
        onPress={onDecrement}
      >
        <Minus size={20} color={COLORS.primary} />
      </TouchableOpacity>
      
      <View style={styles.valueContainer}>
        <Text style={styles.valueText}>{value}</Text>
        <Text style={styles.unitText}>{unit}</Text>
      </View>
      
      <TouchableOpacity 
        style={styles.controlButton} 
        onPress={onIncrement}
      >
        <Plus size={20} color={COLORS.primary} />
      </TouchableOpacity>
    </View>
  </View>
);

const HealthTrackerScreen = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({
    steps: 0,
    water: 0,
    sleep: 0,
    weight: 0,
  });

  const fetchStats = async () => {
    try {
      const response = await healthTrackerApi.getHealthTracker();
      if (response.success && response.data?.tracker) {
        const { steps, water, sleep, weight } = response.data.tracker;
        setStats({ steps, water, sleep, weight: weight || 0 });
      }
    } catch (error) {
      console.error('Error fetching tracker data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const response = await healthTrackerApi.updateHealthTracker(stats);
      if (response.success) {
        Alert.alert('Success', 'Health metrics updated successfully');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update metrics');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.subtitle}>Track your daily metrics and stay on top of your goals.</Text>

        <TrackerItem
          title="Steps"
          value={stats.steps}
          unit="steps"
          icon={Footprints}
          color="#3b82f6"
          onIncrement={() => setStats({ ...stats, steps: stats.steps + 500 })}
          onDecrement={() => setStats({ ...stats, steps: Math.max(0, stats.steps - 500) })}
        />

        <TrackerItem
          title="Water Intake"
          value={stats.water}
          unit="cups"
          icon={Droplets}
          color="#06b6d4"
          onIncrement={() => setStats({ ...stats, water: stats.water + 1 })}
          onDecrement={() => setStats({ ...stats, water: Math.max(0, stats.water - 1) })}
        />

        <TrackerItem
          title="Sleep Duration"
          value={stats.sleep}
          unit="hours"
          icon={Moon}
          color="#8b5cf6"
          onIncrement={() => setStats({ ...stats, sleep: stats.sleep + 0.5 })}
          onDecrement={() => setStats({ ...stats, sleep: Math.max(0, stats.sleep - 0.5) })}
        />

        <View style={styles.weightCard}>
            <View style={styles.trackerHeader}>
                <View style={[styles.iconContainer, { backgroundColor: '#f43f5e15' }]}>
                    <Weight size={24} color="#f43f5e" />
                </View>
                <Text style={styles.trackerTitle}>Body Weight</Text>
            </View>
            <View style={styles.weightInputContainer}>
                <TouchableOpacity onPress={() => setStats({...stats, weight: stats.weight - 0.1})}>
                    <Minus size={24} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.weightValue}>{stats.weight.toFixed(1)} <Text style={styles.unitText}>kg</Text></Text>
                <TouchableOpacity onPress={() => setStats({...stats, weight: stats.weight + 0.1})}>
                    <Plus size={24} color={COLORS.primary} />
                </TouchableOpacity>
            </View>
        </View>

        <Button
          title="Save Metrics"
          onPress={handleUpdate}
          loading={saving}
          style={styles.saveButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: SPACING.md,
  },
  subtitle: {
    ...FONTS.body2,
    color: COLORS.textLight,
    marginBottom: SPACING.lg,
  },
  trackerCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...webSafeElevation(0.1, 4, 2),
  },
  trackerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  iconContainer: {
    padding: SPACING.sm,
    borderRadius: SIZES.radius,
    marginRight: SPACING.md,
  },
  trackerTitle: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.sm,
  },
  controlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueContainer: {
    alignItems: 'center',
  },
  valueText: {
    ...FONTS.h2,
    color: COLORS.text,
  },
  unitText: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  weightCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
    elevation: 2,
  },
  weightInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: SPACING.sm,
  },
  weightValue: {
    ...FONTS.h1,
    color: COLORS.text,
  },
  saveButton: {
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
  },
});

export default HealthTrackerScreen;
