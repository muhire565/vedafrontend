import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { dashboardApi, workoutApi, healthTrackerApi } from '../services/api';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { webSafeElevation } from '../utils/elevation';
import {
  Footprints,
  Droplets,
  Moon,
  Trophy,
  ChevronRight,
  Plus,
  Bot,
  Users,
  BarChart2,
  Watch,
  Calculator,
  Flame,
  BookOpen,
  Dumbbell,
} from 'lucide-react-native';

const StatCard = ({ title, value, unit, goal, icon: Icon, color }: any) => {
  const progress = goal ? Math.min(value / goal, 1) : 0;
  
  return (
    <View style={styles.statCard}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
        <Icon size={24} color={color} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statLabel}>{title}</Text>
        <Text style={styles.statValue}>
          {value}
          <Text style={styles.statUnit}> {unit}</Text>
        </Text>
        {goal && (
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: color }]} />
          </View>
        )}
      </View>
    </View>
  );
};

const DashboardScreen = ({ navigation }: any) => {
  const [data, setData] = useState<any>(null);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [dashRes, workoutRes] = await Promise.all([
        dashboardApi.getDashboard(),
        workoutApi.getTodayWorkout(),
      ]);
      if (dashRes.success) {
        setData(dashRes.data);
      }
      if (workoutRes.success && workoutRes.data) {
        setTodayWorkout(workoutRes.data.workout);
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [fetchDashboardData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const { dailyStats, weeklyProgress, todayMeals } = data || {
    dailyStats: {
      steps: 0,
      stepsGoal: 10000,
      calories: 0,
      caloriesGoal: 2000,
      water: 0,
      waterGoal: 8,
      sleep: 0,
      sleepGoal: 8,
    },
    weeklyProgress: { workoutsCompleted: 0, workoutsGoal: 5 },
    todayMeals: [],
  };

  const workoutGoal = Math.max(weeklyProgress?.workoutsGoal ?? 5, 1);
  const workoutPct = Math.min(
    ((weeklyProgress?.workoutsCompleted ?? 0) / workoutGoal) * 100,
    100
  );

  const addSteps = async (n: number) => {
    try {
      await healthTrackerApi.addSteps(n);
      await fetchDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  const addWater = async (g: number) => {
    try {
      await healthTrackerApi.addWater(g);
      await fetchDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {data?.user?.fullName?.split(' ')[0] || 'User'}!</Text>
          <Text style={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>Daily Progress</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Tracker')}>
              <Text style={styles.seeDetail}>See all</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.quickLogRow}>
            <Text style={styles.quickLogLabel}>Log steps</Text>
            <View style={styles.quickLogBtns}>
              <TouchableOpacity style={styles.chip} onPress={() => addSteps(100)}>
                <Text style={styles.chipText}>+100</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.chip} onPress={() => addSteps(500)}>
                <Text style={styles.chipText}>+500</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.chip} onPress={() => addSteps(1000)}>
                <Text style={styles.chipText}>+1000</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.quickLogRow}>
            <Text style={styles.quickLogLabel}>Water</Text>
            <TouchableOpacity style={styles.chip} onPress={() => addWater(1)}>
              <Text style={styles.chipText}>+1 cup</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.statsGrid}>
            <StatCard
              title="Steps"
              value={dailyStats.steps}
              unit="steps"
              goal={dailyStats.stepsGoal}
              icon={Footprints}
              color="#3b82f6"
            />
            <StatCard
              title="Calories"
              value={dailyStats.calories ?? 0}
              unit="kcal"
              goal={dailyStats.caloriesGoal}
              icon={Flame}
              color="#f97316"
            />
            <StatCard
              title="Water"
              value={dailyStats.water}
              unit="cups"
              goal={dailyStats.waterGoal}
              icon={Droplets}
              color="#06b6d4"
            />
            <StatCard
              title="Sleep"
              value={dailyStats.sleep}
              unit="hrs"
              goal={dailyStats.sleepGoal}
              icon={Moon}
              color="#8b5cf6"
            />
          </View>
        </View>

        <View style={styles.quickActionsWrap}>
          <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('AIChatbot')}>
            <View style={[styles.actionIcon, { backgroundColor: '#eff6ff' }]}>
              <Bot size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.actionLabel}>Coach</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('Community')}>
            <View style={[styles.actionIcon, { backgroundColor: '#f0fdf4' }]}>
              <Users size={22} color="#10b981" />
            </View>
            <Text style={styles.actionLabel}>Group</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('Analytics')}>
            <View style={[styles.actionIcon, { backgroundColor: '#fff7ed' }]}>
              <BarChart2 size={22} color="#f59e0b" />
            </View>
            <Text style={styles.actionLabel}>Stats</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('EducationalResources')}>
            <View style={[styles.actionIcon, { backgroundColor: '#eff6ff' }]}>
              <BookOpen size={22} color="#2563eb" />
            </View>
            <Text style={styles.actionLabel}>Learn</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('Wearables')}>
            <View style={[styles.actionIcon, { backgroundColor: '#f5f3ff' }]}>
              <Watch size={22} color="#8b5cf6" />
            </View>
            <Text style={styles.actionLabel}>Devices</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('BMICalculator')}>
            <View style={[styles.actionIcon, { backgroundColor: '#fef2f2' }]}>
              <Calculator size={22} color="#ef4444" />
            </View>
            <Text style={styles.actionLabel}>BMI</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{"Today's workout"}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Workouts')}>
              <Text style={styles.seeDetail}>View all</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.workoutCard}>
            {todayWorkout &&
            Array.isArray(todayWorkout.exercises) &&
            todayWorkout.exercises.length > 0 ? (
              <>
                <View style={styles.workoutRow}>
                  <Dumbbell size={28} color={COLORS.primary} />
                  <View style={styles.workoutText}>
                    <Text style={styles.workoutName}>
                      {todayWorkout.workoutName || todayWorkout.name || 'Workout'}
                    </Text>
                    <Text style={styles.workoutMeta}>
                      {todayWorkout.duration != null && todayWorkout.duration > 0
                        ? `${todayWorkout.duration} min`
                        : 'Scheduled today'}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.startBtn}
                  onPress={() =>
                    navigation.navigate('WorkoutPlayer', { workout: todayWorkout })
                  }
                >
                  <Text style={styles.startBtnText}>Start</Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.emptyText}>
                No workout scheduled for today. Open Workouts to choose a plan.
              </Text>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Weekly Activity</Text>
          </View>
          <View style={styles.activityCard}>
            <View style={styles.activityInfo}>
              <Trophy size={40} color={COLORS.warning} />
              <View style={styles.activityText}>
                <Text style={styles.activityMain}>
                  {weeklyProgress.workoutsCompleted} of {weeklyProgress.workoutsGoal}
                </Text>
                <Text style={styles.activitySub}>Workouts completed this week</Text>
              </View>
            </View>
            <View style={styles.activityProgress}>
              <View style={[styles.activityFill, { width: `${workoutPct}%` }]} />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Meals</Text>
            <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('Meals')}>
                <Plus size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          
          {todayMeals.length > 0 ? (
            todayMeals.map((meal: any, index: number) => (
              <View key={index} style={styles.mealItem}>
                <View style={styles.mealInfo}>
                  <Text style={styles.mealName}>{meal.name}</Text>
                  <Text style={styles.mealTime}>{meal.time}</Text>
                </View>
                <View style={styles.mealCalories}>
                  <Text style={styles.caloriesValue}>{meal.calories}</Text>
                  <Text style={styles.caloriesUnit}>kcal</Text>
                  <ChevronRight size={20} color={COLORS.textLight} />
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No meals logged today</Text>
            </View>
          )}
        </View>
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
  header: {
    marginBottom: SPACING.lg,
  },
  greeting: {
    ...FONTS.h2,
    color: COLORS.text,
  },
  date: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  quickActionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  quickAction: {
    alignItems: 'center',
    gap: 8,
    width: '31%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
      elevation: 2,
    },
  },
  quickLogRow: {
    marginBottom: SPACING.sm,
  },
  quickLogLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
    marginBottom: 6,
  },
  quickLogBtns: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  workoutCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
  },
  workoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  workoutText: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  workoutName: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  workoutMeta: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  startBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    ...{
      shadowColor: COLORS.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 4,
    },
  },
  startBtnText: {
    ...FONTS.button,
    color: COLORS.white,
    fontWeight: '700',
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.04,
      shadowRadius: 10,
      elevation: 3,
    },
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  summaryTitle: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  seeDetail: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '600',
  },
  statsGrid: {
    gap: SPACING.md,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    padding: SPACING.sm,
    borderRadius: SIZES.radius,
    marginRight: SPACING.md,
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  statValue: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  statUnit: {
    ...FONTS.body2,
    fontWeight: '400',
  },
  progressBg: {
    height: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    marginTop: SPACING.xs,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    padding: 6,
    borderRadius: 20,
  },
  activityCard: {
    backgroundColor: COLORS.white,
    padding: SPACING.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
  },
  activityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  activityText: {
    marginLeft: SPACING.md,
  },
  activityMain: {
    ...FONTS.h2,
    color: COLORS.text,
  },
  activitySub: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  activityProgress: {
    height: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 4,
  },
  activityFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  mealItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: 16,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 4,
      elevation: 1,
    },
  },
  mealInfo: {
    flex: 1,
  },
  mealName: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  mealTime: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  mealCalories: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caloriesValue: {
    ...FONTS.h4,
    color: COLORS.primary,
    marginRight: 4,
  },
  caloriesUnit: {
    ...FONTS.body2,
    color: COLORS.textLight,
    marginRight: SPACING.sm,
  },
  emptyState: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
});

export default DashboardScreen;
