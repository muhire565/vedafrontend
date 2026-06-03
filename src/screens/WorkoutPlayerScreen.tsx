import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { X, Play, Pause, ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { workoutApi } from '../services/api';

const WorkoutPlayerScreen = ({ route, navigation }: any) => {
  const { workout } = route.params;
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef<any>(null);

  const currentExercise = workout.exercises[currentExerciseIndex];

  useEffect(() => {
    // Initialize timer for current exercise
    if (currentExercise.duration) {
      const duration = parseInt(currentExercise.duration.replace('s', '')) || 30;
      setSecondsLeft(duration);
    } else {
      setSecondsLeft(0);
    }
  }, [currentExerciseIndex]);

  useEffect(() => {
    if (isActive && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isActive) {
      setIsActive(false);
      handleNext();
    }
    return () => clearInterval(timerRef.current);
  }, [isActive, secondsLeft]);

  const toggleTimer = () => setIsActive(!isActive);

  const handleNext = () => {
    if (currentExerciseIndex < workout.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setIsActive(false);
    } else {
      setIsCompleted(true);
      setIsActive(false);
    }
  };

  const handleBack = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(currentExerciseIndex - 1);
      setIsActive(false);
    }
  };

  const handleFinish = async () => {
    setIsLoading(true);
    try {
      await workoutApi.completeWorkout(workout._id);
      Alert.alert('Workout Complete!', 'Great job! You finished your workout.', [
        { text: 'Awesome!', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save workout progress');
    } finally {
      setIsLoading(false);
    }
  };

  if (isCompleted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.completedContent}>
          <CheckCircle2 size={80} color={COLORS.success} />
          <Text style={styles.completedTitle}>Workout Complete!</Text>
          <Text style={styles.completedSubtitle}>You smashed your goals today.</Text>
          
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Duration</Text>
              <Text style={styles.summaryValue}>{workout.duration}m</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Calories</Text>
              <Text style={styles.summaryValue}>{workout.calories}kcal</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.finishButton} onPress={handleFinish} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.finishButtonText}>Return to Plans</Text>}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <X size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{workout.workoutName}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1541534741688-6078c64b52fe?w=800' }} 
            style={styles.exerciseImage} 
          />
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.exerciseName}>{currentExercise.name}</Text>
          <Text style={styles.exerciseDetails}>
            {currentExercise.sets ? `${currentExercise.sets} Sets • ` : ''}
            {currentExercise.reps ? `${currentExercise.reps} Reps` : currentExercise.duration}
          </Text>
          
          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>
              {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </Text>
          </View>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity onPress={handleBack} disabled={currentExerciseIndex === 0}>
            <ChevronLeft size={40} color={currentExerciseIndex === 0 ? COLORS.border : COLORS.text} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.playButton} onPress={toggleTimer}>
            {isActive ? <Pause size={32} color={COLORS.white} fill={COLORS.white} /> : <Play size={32} color={COLORS.white} fill={COLORS.white} />}
          </TouchableOpacity>

          <TouchableOpacity onPress={handleNext}>
            <ChevronRight size={40} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.nextUpContainer}>
          <Text style={styles.nextUpLabel}>Next Up:</Text>
          <Text style={styles.nextUpName}>
            {currentExerciseIndex < workout.exercises.length - 1 
              ? workout.exercises[currentExerciseIndex + 1].name
              : 'Finish Workout'}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerTitle: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  imageContainer: {
    width: '100%',
    height: 250,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
    backgroundColor: COLORS.surface,
  },
  exerciseImage: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    alignItems: 'center',
    flex: 1,
  },
  exerciseName: {
    ...FONTS.h2,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  exerciseDetails: {
    ...FONTS.body1,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: SPACING.xxl,
  },
  timerContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 4,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  timerText: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.text,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxl,
    marginBottom: SPACING.xl,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextUpContainer: {
    width: '100%',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.xl,
  },
  nextUpLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  nextUpName: {
    ...FONTS.body1,
    fontWeight: '600',
    color: COLORS.text,
  },
  completedContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  completedTitle: {
    ...FONTS.h1,
    color: COLORS.text,
    marginTop: SPACING.xl,
  },
  completedSubtitle: {
    ...FONTS.body1,
    color: COLORS.textLight,
    marginBottom: SPACING.xxl,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    borderRadius: SIZES.radius,
    width: '100%',
    marginBottom: SPACING.xxl,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  summaryValue: {
    ...FONTS.h3,
    color: COLORS.primary,
  },
  summaryDivider: {
    width: 1,
    height: '100%',
    backgroundColor: COLORS.border,
  },
  finishButton: {
    backgroundColor: COLORS.primary,
    width: '100%',
    height: 55,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
  },
  finishButtonText: {
    ...FONTS.button,
    color: COLORS.white,
  },
});

export default WorkoutPlayerScreen;
