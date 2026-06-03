import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  SafeAreaView,
} from 'react-native';
import { Plus, Utensils, Droplets, Trash2 } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { webSafeElevation } from '../utils/elevation';
import { mealApi } from '../services/api';

const MealPlansScreen = ({ navigation }: any) => {
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [meals, setMeals] = useState<any[]>([]);
  const [totals, setTotals] = useState<any>({ calories: 0, protein: 0, carbs: 0, fats: 0 });
  const [goals, setGoals] = useState<any>({ calories: 2000, protein: 150, carbs: 250, fats: 70 });

  const fetchData = async () => {
    try {
      const response = await mealApi.getMeals();
      if (response.success && response.data) {
        setMeals(response.data.meals || []);
        setTotals(response.data.totals || { calories: 0, protein: 0, carbs: 0, fats: 0 });
      }
    } catch (error) {
      console.error('Error fetching meals:', error);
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

  const handleDeleteMeal = async (id: string) => {
    Alert.alert('Delete Meal', 'Are you sure you want to remove this meal?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: async () => {
          try {
            await mealApi.deleteMeal(id);
            fetchData();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete meal');
          }
        } 
      }
    ]);
  };

  const renderNutritionSummary = () => (
    <View style={styles.summaryCard}>
      <View style={styles.calorieCircle}>
        <Text style={styles.calorieValue}>{totals.calories}</Text>
        <Text style={styles.calorieLabel}>kcal consumed</Text>
      </View>
      <View style={styles.macroContainer}>
        <View style={styles.macroItem}>
          <Text style={styles.macroName}>Protein</Text>
          <View style={styles.macroBarContainer}>
            <View style={[styles.macroBar, { backgroundColor: '#f87171', width: `${Math.min((totals.protein / goals.protein) * 100, 100)}%` }]} />
          </View>
          <Text style={styles.macroValue}>{totals.protein}g / {goals.protein}g</Text>
        </View>
        <View style={styles.macroItem}>
          <Text style={styles.macroName}>Carbs</Text>
          <View style={styles.macroBarContainer}>
            <View style={[styles.macroBar, { backgroundColor: '#fbbf24', width: `${Math.min((totals.carbs / goals.carbs) * 100, 100)}%` }]} />
          </View>
          <Text style={styles.macroValue}>{totals.carbs}g / {goals.carbs}g</Text>
        </View>
        <View style={styles.macroItem}>
          <Text style={styles.macroName}>Fats</Text>
          <View style={styles.macroBarContainer}>
            <View style={[styles.macroBar, { backgroundColor: '#34d399', width: `${Math.min((totals.fats / goals.fats) * 100, 100)}%` }]} />
          </View>
          <Text style={styles.macroValue}>{totals.fats}g / {goals.fats}g</Text>
        </View>
      </View>
    </View>
  );

  const mealTypes = [
    { id: 'breakfast', title: 'Breakfast', icon: <Utensils size={20} color="#3b82f6" /> },
    { id: 'lunch', title: 'Lunch', icon: <Utensils size={20} color="#10b981" /> },
    { id: 'dinner', title: 'Dinner', icon: <Utensils size={20} color="#8b5cf6" /> },
    { id: 'snack', title: 'Snacks', icon: <Droplets size={20} color="#f59e0b" /> },
  ];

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
        <Text style={styles.headerTitle}>Nutrition</Text>
        <TouchableOpacity style={styles.recipeButton} onPress={() => navigation.navigate('RecipeLibrary')}>
          <Text style={styles.recipeButtonText}>Browse Recipes</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {renderNutritionSummary()}

        {mealTypes.map((type) => {
          const typeMeals = meals.filter(m => m.type.toLowerCase().includes(type.id));
          return (
            <View key={type.id} style={styles.mealSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  {type.icon}
                  <Text style={styles.sectionTitle}>{type.title}</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('RecipeLibrary', { type: type.id })}>
                  <Plus size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>

              {typeMeals.length > 0 ? (
                typeMeals.map((meal) => (
                  <View key={meal._id} style={styles.mealCard}>
                    <View style={styles.mealInfo}>
                      <Text style={styles.mealName}>{meal.name}</Text>
                      <Text style={styles.mealMeta}>{meal.calories} kcal • {meal.protein}g P • {meal.carbs}g C • {meal.fats}g F</Text>
                    </View>
                    <TouchableOpacity onPress={() => handleDeleteMeal(meal._id)}>
                      <Trash2 size={18} color={COLORS.danger} />
                    </TouchableOpacity>
                  </View>
                ))
              ) : (
                <View style={styles.emptyMeal}>
                  <Text style={styles.emptyMealText}>No {type.title.toLowerCase()} logged yet.</Text>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('RecipeLibrary')}
      >
        <Plus color={COLORS.white} size={30} />
      </TouchableOpacity>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  headerTitle: {
    ...FONTS.h2,
    color: COLORS.text,
  },
  recipeButton: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  recipeButtonText: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.xxl,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  calorieCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 6,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.xl,
  },
  calorieValue: {
    ...FONTS.h3,
    color: COLORS.text,
  },
  calorieLabel: {
    fontSize: 10,
    color: COLORS.textLight,
  },
  macroContainer: {
    flex: 1,
    gap: SPACING.sm,
  },
  macroItem: {
    width: '100%',
  },
  macroName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  macroBarContainer: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    marginBottom: 2,
  },
  macroBar: {
    height: '100%',
    borderRadius: 2,
  },
  macroValue: {
    fontSize: 10,
    color: COLORS.textLight,
    textAlign: 'right',
  },
  mealSection: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  mealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  mealInfo: {
    flex: 1,
  },
  mealName: {
    ...FONTS.body1,
    fontWeight: '600',
    color: COLORS.text,
  },
  mealMeta: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  emptyMeal: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  emptyMealText: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xxl,
    right: SPACING.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...webSafeElevation(0.25, 3.84, 2),
  },
});

export default MealPlansScreen;
