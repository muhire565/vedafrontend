import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
  SafeAreaView,
} from 'react-native';
import { Play, ChevronRight, CheckCircle2, Zap } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { workoutApi } from '../services/api';

const WorkoutPlansScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState('my-plan');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<any>(null);
  const [progress, setProgress] = useState<any>(null);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [allPlans, setAllPlans] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const [planRes, scheduleRes, allPlansRes, todayRes] = await Promise.all([
        workoutApi.getCurrentPlan(),
        workoutApi.getWeekSchedule(),
        workoutApi.getWorkoutPlans(),
        workoutApi.getTodayWorkout(),
      ]);

      if (planRes.success) {
        setCurrentPlan(planRes.data?.plan);
        setProgress(planRes.data?.progress);
      }
      if (scheduleRes.success) setSchedule(scheduleRes.data?.schedule || []);
      if (allPlansRes.success) setAllPlans(allPlansRes.data?.plans || []);
      if (todayRes.success) setTodayWorkout(todayRes.data?.workout);
    } catch (error) {
      console.error('Error fetching workout data:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const renderMyPlan = () => (
    <View style={styles.tabContent}>
      {currentPlan ? (
        <>
          <View style={styles.activePlanCard}>
            <Image 
              source={{ uri: currentPlan.image || 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800' }} 
              style={styles.planImage} 
            />
            <View style={styles.planOverlay}>
              <Text style={styles.planBadge}>{currentPlan.difficulty}</Text>
              <Text style={styles.planTitle}>{currentPlan.name}</Text>
              <Text style={styles.planMeta}>{currentPlan.totalWorkouts} Workouts • {currentPlan.duration} Weeks</Text>
            </View>
          </View>

          <View style={styles.progressSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Progress</Text>
              <Text style={styles.progressPercent}>{progress?.progressPercentage || 0}%</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${progress?.progressPercentage || 0}%` }]} />
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{progress?.workoutsCompleted || 0}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{progress?.totalWorkouts || 0}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{progress?.consistency || 0}%</Text>
                <Text style={styles.statLabel}>Consistency</Text>
              </View>
            </View>
          </View>

          {todayWorkout && (
            <View style={styles.todaySection}>
              <Text style={styles.sectionTitle}>Today's Workout</Text>
              <TouchableOpacity 
                style={styles.workoutCard}
                onPress={() => navigation.navigate('WorkoutPlayer', { workout: todayWorkout })}
              >
                <View style={styles.workoutIconContainer}>
                  <Play size={24} color={COLORS.white} fill={COLORS.white} />
                </View>
                <View style={styles.workoutInfo}>
                  <Text style={styles.workoutName}>{todayWorkout.workoutName}</Text>
                  <Text style={styles.workoutMeta}>
                    {todayWorkout.duration} mins • {todayWorkout.calories} kcal
                  </Text>
                </View>
                <ChevronRight size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
          )}
        </>
      ) : (
        <View style={styles.emptyContainer}>
          <Zap size={48} color={COLORS.border} />
          <Text style={styles.emptyTitle}>No Active Plan</Text>
          <Text style={styles.emptyText}>Find a plan that fits your goals and start your journey today!</Text>
          <TouchableOpacity 
            style={styles.exploreButton}
            onPress={() => setActiveTab('explore')}
          >
            <Text style={styles.exploreButtonText}>Explore Plans</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderSchedule = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Weekly Schedule</Text>
      {schedule.map((item, index) => (
        <View key={index} style={[styles.scheduleItem, item.active && styles.activeScheduleItem]}>
          <View style={styles.scheduleDay}>
            <Text style={[styles.dayText, item.active && styles.activeDayText]}>{item.day}</Text>
            {item.completed && <CheckCircle2 size={16} color={COLORS.success} />}
          </View>
          <View style={styles.scheduleInfo}>
            <Text style={[styles.scheduleName, item.active && styles.activeScheduleName]}>
              {item.workout}
            </Text>
            <Text style={styles.scheduleMeta}>{item.duration}</Text>
          </View>
          {item.active && !item.completed && (
            <TouchableOpacity 
              style={styles.scheduleStartButton}
              onPress={() => navigation.navigate('WorkoutPlayer', { workout: todayWorkout })}
            >
              <Play size={16} color={COLORS.white} fill={COLORS.white} />
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  );

  const renderExplore = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>All Workout Plans</Text>
      {allPlans.map((plan) => (
        <TouchableOpacity 
          key={plan._id} 
          style={styles.planListItem}
          onPress={() => {
            Alert.alert(
              'Activate Plan',
              `Would you like to start the ${plan.name} plan?`,
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Activate', 
                  onPress: async () => {
                    setIsLoading(true);
                    try {
                      await workoutApi.activatePlan(plan._id);
                      fetchData();
                      setActiveTab('my-plan');
                    } catch (error) {
                      Alert.alert('Error', 'Failed to activate plan');
                      setIsLoading(false);
                    }
                  } 
                }
              ]
            );
          }}
        >
          <Image source={{ uri: plan.image || 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800' }} style={styles.planThumbnail} />
          <View style={styles.planListInfo}>
            <Text style={styles.planListName}>{plan.name}</Text>
            <Text style={styles.planListMeta}>{plan.difficulty} • {plan.duration} weeks</Text>
            <Text style={styles.planListGoal} numberOfLines={1}>{plan.goal}</Text>
          </View>
          <ChevronRight size={20} color={COLORS.border} />
        </TouchableOpacity>
      ))}
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Workout Plans</Text>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'my-plan' && styles.activeTab]}
          onPress={() => setActiveTab('my-plan')}
        >
          <Text style={[styles.tabText, activeTab === 'my-plan' && styles.activeTabText]}>My Plan</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'schedule' && styles.activeTab]}
          onPress={() => setActiveTab('schedule')}
        >
          <Text style={[styles.tabText, activeTab === 'schedule' && styles.activeTabText]}>Schedule</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'explore' && styles.activeTab]}
          onPress={() => setActiveTab('explore')}
        >
          <Text style={[styles.tabText, activeTab === 'explore' && styles.activeTabText]}>Explore</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {activeTab === 'my-plan' && renderMyPlan()}
        {activeTab === 'schedule' && renderSchedule()}
        {activeTab === 'explore' && renderExplore()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  headerTitle: {
    ...FONTS.h2,
    color: COLORS.text,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    paddingVertical: SPACING.md,
    marginRight: SPACING.xl,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    ...FONTS.body2,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  activeTabText: {
    color: COLORS.primary,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: SPACING.lg,
  },
  activePlanCard: {
    height: 200,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
  },
  planImage: {
    width: '100%',
    height: '100%',
  },
  planOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: SPACING.lg,
    justifyContent: 'flex-end',
  },
  planBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  planTitle: {
    ...FONTS.h3,
    color: COLORS.white,
    marginBottom: 4,
  },
  planMeta: {
    ...FONTS.body2,
    color: 'rgba(255,255,255,0.8)',
  },
  progressSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  progressPercent: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '700',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    marginBottom: SPACING.lg,
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  statLabel: {
    ...FONTS.body2,
    fontSize: 12,
    color: COLORS.textLight,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
  todaySection: {
    marginBottom: SPACING.xl,
  },
  workoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  workoutIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    ...FONTS.body1,
    fontWeight: '600',
    color: COLORS.text,
  },
  workoutMeta: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeScheduleItem: {
    borderColor: COLORS.primary,
    backgroundColor: '#f0f7ff',
  },
  scheduleDay: {
    width: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dayText: {
    ...FONTS.body2,
    fontWeight: '700',
    color: COLORS.text,
  },
  activeDayText: {
    color: COLORS.primary,
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleName: {
    ...FONTS.body2,
    fontWeight: '600',
    color: COLORS.text,
  },
  activeScheduleName: {
    color: COLORS.primary,
  },
  scheduleMeta: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  scheduleStartButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  planListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  planThumbnail: {
    width: 60,
    height: 60,
    borderRadius: SIZES.radius,
    marginRight: SPACING.md,
  },
  planListInfo: {
    flex: 1,
  },
  planListName: {
    ...FONTS.body1,
    fontWeight: '600',
    color: COLORS.text,
  },
  planListMeta: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  planListGoal: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    ...FONTS.h3,
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptyText: {
    ...FONTS.body2,
    color: COLORS.textLight,
    textAlign: 'center',
    marginVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl,
  },
  exploreButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: SIZES.radius,
  },
  exploreButtonText: {
    ...FONTS.body1,
    color: COLORS.white,
    fontWeight: '700',
  },
});

export default WorkoutPlansScreen;
