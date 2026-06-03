import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Switch,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  Trash2,
  Edit3,
  X,
  Plus,
  Search,
  Utensils,
  ChevronRight,
  Flame,
  Clock,
} from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { adminApi } from '../services/api';

const difficultyColors: Record<string, string> = {
  Easy: '#22c55e',
  Medium: '#f59e0b',
  Hard: '#ef4444',
};

const AdminRecipesScreen = ({ navigation }: any) => {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<any>(null);

  const emptyForm = {
    name: '',
    description: '',
    image: '',
    prepTime: '',
    calories: '',
    protein: '',
    carbs: '',
    fats: '',
    difficulty: 'Easy',
    tags: '',
    ingredients: '',
    instructions: '',
    servings: '1',
    isPublic: true,
  };

  const [form, setForm] = useState(emptyForm);

  const fetchRecipes = async () => {
    try {
      const response = await adminApi.getRecipes();
      if (response.success && response.data) {
        setRecipes(response.data.recipes);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load recipes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchRecipes();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchRecipes();
  };

  const openCreate = () => {
    setEditingRecipe(null);
    setForm(emptyForm);
    setModalVisible(true);
  };

  const openEdit = (recipe: any) => {
    setEditingRecipe(recipe);
    setForm({
      name: recipe.name || '',
      description: recipe.description || '',
      image: recipe.image || '',
      prepTime: recipe.prepTime || '',
      calories: String(recipe.calories ?? ''),
      protein: String(recipe.protein ?? ''),
      carbs: String(recipe.carbs ?? ''),
      fats: String(recipe.fats ?? ''),
      difficulty: recipe.difficulty || 'Easy',
      tags: Array.isArray(recipe.tags) ? recipe.tags.join(', ') : '',
      ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients.join('\n') : '',
      instructions: Array.isArray(recipe.instructions) ? recipe.instructions.join('\n') : '',
      servings: String(recipe.servings ?? '1'),
      isPublic: recipe.isPublic ?? true,
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('Validation', 'Recipe name is required');
      return;
    }

    const payload = {
      ...form,
      calories: parseFloat(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fats: parseFloat(form.fats) || 0,
      servings: parseInt(form.servings) || 1,
      tags: form.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
      ingredients: form.ingredients.split('\n').map((t: string) => t.trim()).filter(Boolean),
      instructions: form.instructions.split('\n').map((t: string) => t.trim()).filter(Boolean),
    };

    try {
      if (editingRecipe) {
        await adminApi.updateRecipe(editingRecipe.id, payload);
      } else {
        await adminApi.createRecipe(payload);
      }
      setModalVisible(false);
      fetchRecipes();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save recipe');
    }
  };

  const handleDelete = (recipe: any) => {
    Alert.alert('Delete Recipe', `Delete "${recipe.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.deleteRecipe(recipe.id);
            setRecipes((prev) => prev.filter((r) => r.id !== recipe.id));
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to delete recipe');
          }
        },
      },
    ]);
  };

  const filtered = recipes.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.tags && r.tags.some((t: string) => t.toLowerCase().includes(search.toLowerCase())))
  );

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.card} onPress={() => openEdit(item)}>
      <View style={styles.cardTop}>
        <View style={styles.cardLeft}>
          <View style={[styles.iconWrap, { backgroundColor: (difficultyColors[item.difficulty] || COLORS.primary) + '15' }]}>
            <Utensils size={18} color={difficultyColors[item.difficulty] || COLORS.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <View style={styles.cardMeta}>
              <Flame size={12} color={COLORS.textLight} />
              <Text style={styles.metaText}>{item.calories} kcal</Text>
              <Clock size={12} color={COLORS.textLight} />
              <Text style={styles.metaText}>{item.prepTime || '—'}</Text>
            </View>
          </View>
        </View>
        <View style={styles.cardRight}>
          {!item.isPublic && (
            <View style={styles.privateBadge}>
              <Text style={styles.privateText}>Private</Text>
            </View>
          )}
          <ChevronRight size={18} color={COLORS.textLight} />
        </View>
      </View>
      <View style={styles.cardBottom}>
        <View style={[styles.diffBadge, { backgroundColor: (difficultyColors[item.difficulty] || COLORS.primary) + '15' }]}>
          <Text style={[styles.diffText, { color: difficultyColors[item.difficulty] || COLORS.primary }]}>
            {item.difficulty}
          </Text>
        </View>
        {item.createdBy && (
          <Text style={styles.authorText}>by {item.createdBy.fullName}</Text>
        )}
        <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteBtn}>
          <Trash2 size={16} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.searchWrap}>
          <Search size={18} color={COLORS.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search recipes..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor={COLORS.textLight}
          />
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Plus size={22} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Utensils size={48} color={COLORS.border} />
            <Text style={styles.emptyText}>No recipes found</Text>
          </View>
        }
      />

      <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingRecipe ? 'Edit Recipe' : 'New Recipe'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={22} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formContent}>
              <Text style={styles.label}>Name</Text>
              <TextInput style={styles.input} value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} placeholder="Recipe name" />

              <Text style={styles.label}>Description</Text>
              <TextInput style={[styles.input, styles.textArea]} value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} placeholder="Short description" multiline />

              <Text style={styles.label}>Image URL</Text>
              <TextInput style={styles.input} value={form.image} onChangeText={(v) => setForm({ ...form, image: v })} placeholder="https://..." />

              <View style={styles.rowInputs}>
                <View style={styles.half}>
                  <Text style={styles.label}>Prep Time</Text>
                  <TextInput style={styles.input} value={form.prepTime} onChangeText={(v) => setForm({ ...form, prepTime: v })} placeholder="20 min" />
                </View>
                <View style={styles.half}>
                  <Text style={styles.label}>Servings</Text>
                  <TextInput style={styles.input} value={form.servings} onChangeText={(v) => setForm({ ...form, servings: v })} placeholder="2" keyboardType="numeric" />
                </View>
              </View>

              <View style={styles.rowInputs}>
                <View style={styles.quarter}>
                  <Text style={styles.label}>Calories</Text>
                  <TextInput style={styles.input} value={form.calories} onChangeText={(v) => setForm({ ...form, calories: v })} placeholder="0" keyboardType="numeric" />
                </View>
                <View style={styles.quarter}>
                  <Text style={styles.label}>Protein</Text>
                  <TextInput style={styles.input} value={form.protein} onChangeText={(v) => setForm({ ...form, protein: v })} placeholder="0" keyboardType="numeric" />
                </View>
                <View style={styles.quarter}>
                  <Text style={styles.label}>Carbs</Text>
                  <TextInput style={styles.input} value={form.carbs} onChangeText={(v) => setForm({ ...form, carbs: v })} placeholder="0" keyboardType="numeric" />
                </View>
                <View style={styles.quarter}>
                  <Text style={styles.label}>Fats</Text>
                  <TextInput style={styles.input} value={form.fats} onChangeText={(v) => setForm({ ...form, fats: v })} placeholder="0" keyboardType="numeric" />
                </View>
              </View>

              <Text style={styles.label}>Difficulty</Text>
              <View style={styles.diffRow}>
                {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={[styles.diffChip, form.difficulty === d && { backgroundColor: difficultyColors[d], borderColor: difficultyColors[d] }]}
                    onPress={() => setForm({ ...form, difficulty: d })}
                  >
                    <Text style={[styles.diffChipText, form.difficulty === d && { color: COLORS.white }]}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Tags (comma separated)</Text>
              <TextInput style={styles.input} value={form.tags} onChangeText={(v) => setForm({ ...form, tags: v })} placeholder="vegan, high-protein, ..." />

              <Text style={styles.label}>Ingredients (one per line)</Text>
              <TextInput style={[styles.input, styles.textArea]} value={form.ingredients} onChangeText={(v) => setForm({ ...form, ingredients: v })} placeholder="1 cup oats&#10;2 eggs&#10;..." multiline />

              <Text style={styles.label}>Instructions (one per line)</Text>
              <TextInput style={[styles.input, styles.textArea]} value={form.instructions} onChangeText={(v) => setForm({ ...form, instructions: v })} placeholder="Step 1...&#10;Step 2..." multiline />

              <View style={styles.publicRow}>
                <Text style={styles.label}>Public</Text>
                <Switch value={form.isPublic} onValueChange={(v) => setForm({ ...form, isPublic: v })} />
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>{editingRecipe ? 'Update Recipe' : 'Create Recipe'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  headerRow: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: { flex: 1, paddingVertical: 10, marginLeft: SPACING.sm, ...FONTS.body1, color: COLORS.text },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...{ shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 4 },
  },
  listContent: { padding: SPACING.md, paddingBottom: SPACING.xxl },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconWrap: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: SPACING.md },
  cardInfo: { flex: 1 },
  cardTitle: { ...FONTS.body1, fontWeight: '600', color: COLORS.text },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  metaText: { ...FONTS.body2, color: COLORS.textLight },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  privateBadge: { backgroundColor: COLORS.textLight + '15', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  privateText: { fontSize: 10, fontWeight: '600', color: COLORS.textLight },
  cardBottom: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.md, gap: SPACING.sm },
  diffBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  diffText: { fontSize: 11, fontWeight: '700' },
  authorText: { ...FONTS.body2, color: COLORS.textLight, flex: 1 },
  deleteBtn: { padding: 6 },
  empty: { alignItems: 'center', marginTop: SPACING.xxl },
  emptyText: { ...FONTS.body1, color: COLORS.textLight, marginTop: SPACING.md },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: COLORS.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  modalTitle: { ...FONTS.h3, color: COLORS.text },
  formContent: { paddingBottom: SPACING.xxl },
  label: { ...FONTS.body2, fontWeight: '600', color: COLORS.text, marginTop: SPACING.md, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    ...FONTS.body1,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top', paddingTop: 10 },
  rowInputs: { flexDirection: 'row', gap: SPACING.md },
  half: { flex: 1 },
  quarter: { flex: 1 },
  diffRow: { flexDirection: 'row', gap: SPACING.md, marginTop: 4 },
  diffChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  diffChipText: { ...FONTS.body1, fontWeight: '600', color: COLORS.text },
  publicRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.md },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: SPACING.lg,
    ...{ shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4 },
  },
  saveBtnText: { ...FONTS.button, color: COLORS.white, fontWeight: '700' },
});

export default AdminRecipesScreen;
