import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { ChevronLeft, Clock, Flame, Utensils, Award } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { mealApi } from '../services/api';

const RecipeDetailScreen = ({ route, navigation }: any) => {
  const { recipe } = route.params;
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState('Breakfast');

  const handleAddMeal = async () => {
    setIsLoading(true);
    try {
      const response = await mealApi.addMealFromRecipe(
        recipe._id,
        selectedMealType.toLowerCase(),
        new Date().toISOString().split('T')[0]
      );
      if (response.success) {
        Alert.alert('Success', 'Meal added to your daily log!', [
          { text: 'View Meals', onPress: () => navigation.navigate('Meals') },
          { text: 'Keep Browsing', style: 'cancel' }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add meal');
    } finally {
      setIsLoading(false);
    }
  };

  const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.imageHeader}>
          <Image 
            source={{ uri: recipe.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800' }} 
            style={styles.recipeImage} 
          />
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.titleSection}>
            <Text style={styles.recipeName}>{recipe.name}</Text>
            <View style={styles.difficultyBadge}>
              <Award size={14} color={COLORS.primary} />
              <Text style={styles.difficultyText}>{recipe.difficulty}</Text>
            </View>
          </View>

          <Text style={styles.description}>{recipe.description}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Clock size={20} color={COLORS.primary} />
              <Text style={styles.statValue}>{recipe.prepTime}</Text>
              <Text style={styles.statLabel}>Ready in</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Flame size={20} color={COLORS.primary} />
              <Text style={styles.statValue}>{recipe.calories}</Text>
              <Text style={styles.statLabel}>kcal</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Utensils size={20} color={COLORS.primary} />
              <Text style={styles.statValue}>{recipe.servings || 1}</Text>
              <Text style={styles.statLabel}>Servings</Text>
            </View>
          </View>

          <View style={styles.macroRow}>
            <View style={[styles.macroChip, { backgroundColor: '#fee2e2' }]}>
              <Text style={[styles.macroText, { color: '#991b1b' }]}>{recipe.protein}g Protein</Text>
            </View>
            <View style={[styles.macroChip, { backgroundColor: '#fef3c7' }]}>
              <Text style={[styles.macroText, { color: '#92400e' }]}>{recipe.carbs}g Carbs</Text>
            </View>
            <View style={[styles.macroChip, { backgroundColor: '#d1fae5' }]}>
              <Text style={[styles.macroText, { color: '#065f46' }]}>{recipe.fats}g Fats</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            {recipe.ingredients?.map((item: string, index: number) => (
              <View key={index} style={styles.listItem}>
                <View style={styles.bullet} />
                <Text style={styles.listText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            {recipe.instructions?.map((item: string, index: number) => (
              <View key={index} style={styles.instructionItem}>
                <View style={styles.stepCircle}>
                  <Text style={styles.stepNumber}>{index + 1}</Text>
                </View>
                <Text style={styles.listText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actionSection}>
            <Text style={styles.sectionTitle}>Log this meal</Text>
            <View style={styles.mealTypeRow}>
              {mealTypes.map((type) => (
                <TouchableOpacity 
                  key={type} 
                  style={[styles.typeButton, selectedMealType === type && styles.activeTypeButton]}
                  onPress={() => setSelectedMealType(type)}
                >
                  <Text style={[styles.typeButtonText, selectedMealType === type && styles.activeTypeButtonText]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.addButton} onPress={handleAddMeal} disabled={isLoading}>
              {isLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.addButtonText}>Add to Daily Log</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  imageHeader: {
    width: '100%',
    height: 300,
  },
  recipeImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: SPACING.lg,
    left: SPACING.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    padding: SPACING.xl,
  },
  titleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  recipeName: {
    ...FONTS.h2,
    color: COLORS.text,
    flex: 1,
    marginRight: SPACING.md,
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  description: {
    ...FONTS.body2,
    color: COLORS.textLight,
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.xl,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    ...FONTS.body1,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textLight,
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: COLORS.border,
  },
  macroRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  macroChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  macroText: {
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    ...FONTS.h3,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  instructionItem: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumber: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  listText: {
    flex: 1,
    ...FONTS.body2,
    color: COLORS.text,
    lineHeight: 20,
  },
  actionSection: {
    marginTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  mealTypeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  activeTypeButton: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  typeButtonText: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  activeTypeButtonText: {
    color: COLORS.white,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    height: 55,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    ...FONTS.button,
    color: COLORS.white,
  },
});

export default RecipeDetailScreen;
