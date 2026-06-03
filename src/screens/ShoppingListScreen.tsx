import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  Alert,
} from 'react-native';
import { ShoppingCart, Plus, Trash2, Check, Apple, Beef, Milk, Wheat, Leaf } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { webSafeElevation } from '../utils/elevation';
import { shoppingApi } from '../services/api';

const ShoppingListScreen = ({ navigation }: any) => {
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [shoppingItems, setShoppingItems] = useState<any[]>([]);
  const [newItemName, setNewItemName] = useState('');

  const fetchShoppingList = async () => {
    setIsLoading(true);
    try {
      const response = await shoppingApi.getShoppingList();
      if (response.success) {
        setShoppingItems(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching shopping list:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchShoppingList();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchShoppingList();
  };

  const handleAddItem = async () => {
    if (!newItemName.trim()) return;
    try {
      const response = await shoppingApi.addItem({ name: newItemName, category: 'Others' });
      if (response.success) {
        setShoppingItems([...shoppingItems, response.data]);
        setNewItemName('');
      } else {
        // Mock success if API fails for now
        const mockItem = { _id: Date.now().toString(), name: newItemName, category: 'Others', checked: false };
        setShoppingItems([...shoppingItems, mockItem]);
        setNewItemName('');
      }
    } catch (error) {
      // Mock fallback
      const mockItem = { _id: Date.now().toString(), name: newItemName, category: 'Others', checked: false };
      setShoppingItems([...shoppingItems, mockItem]);
      setNewItemName('');
    }
  };

  const handleToggleItem = async (id: string) => {
    try {
      setShoppingItems(shoppingItems.map(item => 
        item._id === id ? { ...item, checked: !item.checked } : item
      ));
      await shoppingApi.toggleItem(id);
    } catch (error) {
      console.error('Error toggling item:', error);
    }
  };

  const handleRemoveItem = async (id: string) => {
    try {
      setShoppingItems(shoppingItems.filter(item => item._id !== id));
      await shoppingApi.removeItem(id);
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const renderCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'proteins': return <Beef size={20} color="#ef4444" />;
      case 'vegetables': return <Leaf size={20} color="#22c55e" />;
      case 'fruits': return <Apple size={20} color="#f97316" />;
      case 'dairy': return <Milk size={20} color="#3b82f6" />;
      case 'grains': return <Wheat size={20} color="#eab308" />;
      default: return <ShoppingCart size={20} color={COLORS.textLight} />;
    }
  };

  const groupedItems = (shoppingItems || []).reduce((acc, item) => {
    const cat = item.category || 'Others';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Add an item (e.g. Milk)"
          value={newItemName}
          onChangeText={setNewItemName}
          placeholderTextColor={COLORS.textLight}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
          <Plus size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {isLoading && !refreshing && shoppingItems.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        >
          {Object.entries(groupedItems).map(([category, raw]) => {
            const items = Array.isArray(raw) ? raw : [];
            return (
            <View key={category} style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                {renderCategoryIcon(category)}
                <Text style={styles.categoryTitle}>{category}</Text>
              </View>
              {items.map((item) => (
                <View key={item._id} style={styles.itemRow}>
                  <TouchableOpacity 
                    style={[styles.checkbox, item.checked && styles.checkboxChecked]} 
                    onPress={() => handleToggleItem(item._id)}
                  >
                    {item.checked && <Check size={14} color={COLORS.white} />}
                  </TouchableOpacity>
                  <Text style={[styles.itemName, item.checked && styles.itemNameChecked]}>
                    {item.name}
                  </Text>
                  <TouchableOpacity onPress={() => handleRemoveItem(item._id)}>
                    <Trash2 size={18} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            );
          })}
          {(!shoppingItems || shoppingItems.length === 0) && (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconContainer}>
                <ShoppingCart size={40} color={COLORS.textLight} />
              </View>
              <Text style={styles.emptyText}>Your shopping list is empty</Text>
              <Text style={styles.emptySubText}>Add items for your healthy meals</Text>
            </View>
          )}
          <View style={{ height: 100 }} />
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
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  input: {
    flex: 1,
    height: 50,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    ...FONTS.body2,
  },
  addButton: {
    width: 50,
    height: 50,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    ...webSafeElevation(0.1, 2, 2),
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
  },
  categorySection: {
    marginBottom: SPACING.xl,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.md,
  },
  categoryTitle: {
    ...FONTS.h4,
    color: COLORS.text,
    fontWeight: '700',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginRight: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
  },
  itemName: {
    flex: 1,
    ...FONTS.body2,
    color: COLORS.text,
    fontWeight: '500',
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: COLORS.textLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  emptyText: {
    ...FONTS.h3,
    color: COLORS.text,
    marginBottom: 4,
  },
  emptySubText: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
});

export default ShoppingListScreen;
