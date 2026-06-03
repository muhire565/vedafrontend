import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Search, Filter, Star, Clock, Flame } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { recipeApi } from '../services/api';

const RecipeLibraryScreen = ({ route, navigation }: any) => {
  const [isLoading, setIsLoading] = useState(true);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  
  const filterType = route.params?.type; // e.g. 'breakfast'

  const fetchRecipes = async () => {
    setIsLoading(true);
    try {
      const response = await recipeApi.getRecipes(searchQuery, selectedDifficulty || undefined);
      if (response.success && response.data) {
        let filtered = response.data.recipes;
        if (filterType) {
          filtered = filtered.filter((r: any) => 
            r.tags?.some((t: string) => t.toLowerCase().includes(filterType.toLowerCase())) ||
            r.description?.toLowerCase().includes(filterType.toLowerCase())
          );
        }
        setRecipes(filtered);
      }
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, [searchQuery, selectedDifficulty]);

  const difficulties = ['Easy', 'Medium', 'Hard'];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color={COLORS.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search recipes..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <TouchableOpacity 
            style={[styles.filterChip, !selectedDifficulty && styles.activeChip]}
            onPress={() => setSelectedDifficulty(null)}
          >
            <Text style={[styles.filterText, !selectedDifficulty && styles.activeFilterText]}>All</Text>
          </TouchableOpacity>
          {difficulties.map((diff) => (
            <TouchableOpacity 
              key={diff} 
              style={[styles.filterChip, selectedDifficulty === diff && styles.activeChip]}
              onPress={() => setSelectedDifficulty(diff)}
            >
              <Text style={[styles.filterText, selectedDifficulty === diff && styles.activeFilterText]}>{diff}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.recipeGrid}>
          {recipes.map((recipe) => (
            <TouchableOpacity 
              key={recipe._id} 
              style={styles.recipeCard}
              onPress={() => navigation.navigate('RecipeDetail', { recipe })}
            >
              <Image 
                source={{ uri: recipe.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800' }} 
                style={styles.recipeImage} 
              />
              <View style={styles.recipeInfo}>
                <Text style={styles.recipeName} numberOfLines={1}>{recipe.name}</Text>
                <View style={styles.recipeMeta}>
                  <View style={styles.metaItem}>
                    <Clock size={12} color={COLORS.textLight} />
                    <Text style={styles.metaText}>{recipe.prepTime}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Flame size={12} color={COLORS.textLight} />
                    <Text style={styles.metaText}>{recipe.calories} kcal</Text>
                  </View>
                </View>
                <View style={styles.difficultyBadge}>
                  <Text style={styles.difficultyText}>{recipe.difficulty}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
          {recipes.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No recipes found.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    height: 45,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: SPACING.sm,
    ...FONTS.body2,
    color: COLORS.text,
  },
  filterSection: {
    marginBottom: SPACING.md,
  },
  filterScroll: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
  activeFilterText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  recipeGrid: {
    padding: SPACING.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  recipeCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recipeImage: {
    width: '100%',
    height: 120,
  },
  recipeInfo: {
    padding: SPACING.sm,
  },
  recipeName: {
    ...FONTS.body2,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  recipeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  metaText: {
    fontSize: 10,
    color: COLORS.textLight,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyText: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
});

export default RecipeLibraryScreen;
