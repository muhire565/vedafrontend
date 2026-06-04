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
  X,
  Plus,
  Search,
  GraduationCap,
  ChevronRight,
  FileText,
  Video,
  Eye,
  Star,
} from 'lucide-react-native';
import { COLORS, SPACING, FONTS } from '../constants/Theme';
import { adminApi } from '../services/api';

const categoryColors: Record<string, string> = {
  fitness: '#3b82f6',
  nutrition: '#22c55e',
  'health-education': '#f59e0b',
  wellness: '#8b5cf6',
  'workout-guides': '#ef4444',
  'meal-planning': '#14b8a6',
  'mental-health': '#ec4899',
  'disease-prevention': '#6366f1',
};

const typeIcons: Record<string, any> = {
  article: FileText,
  video: Video,
};

const AdminResourcesScreen = ({ navigation }: any) => {
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingResource, setEditingResource] = useState<any>(null);

  const emptyForm = {
    title: '',
    description: '',
    type: 'article',
    category: 'fitness',
    content: '',
    thumbnail: '',
    videoUrl: '',
    duration: '',
    author: 'Medifit AI Team',
    tags: '',
    featured: false,
    published: true,
  };

  const [form, setForm] = useState(emptyForm);

  const fetchResources = async () => {
    try {
      const response = await adminApi.getResources();
      if (response.success && response.data) {
        setResources(response.data.resources);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to load resources');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchResources();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchResources();
  };

  const openCreate = () => {
    setEditingResource(null);
    setForm(emptyForm);
    setModalVisible(true);
  };

  const openEdit = (resource: any) => {
    setEditingResource(resource);
    setForm({
      title: resource.title || '',
      description: resource.description || '',
      type: resource.type || 'article',
      category: resource.category || 'fitness',
      content: resource.content || '',
      thumbnail: resource.thumbnail || '',
      videoUrl: resource.videoUrl || '',
      duration: String(resource.duration || ''),
      author: resource.author || 'Medifit AI Team',
      tags: Array.isArray(resource.tags) ? resource.tags.join(', ') : '',
      featured: resource.featured ?? false,
      published: resource.published ?? true,
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      Alert.alert('Validation', 'Title is required');
      return;
    }
    if (!form.description.trim()) {
      Alert.alert('Validation', 'Description is required');
      return;
    }

    const payload = {
      ...form,
      duration: parseInt(form.duration) || 0,
      tags: form.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
    };

    try {
      if (editingResource) {
        await adminApi.updateResource(editingResource.id, payload);
      } else {
        await adminApi.createResource(payload);
      }
      setModalVisible(false);
      fetchResources();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save resource');
    }
  };

  const handleDelete = (resource: any) => {
    Alert.alert('Delete Resource', `Delete "${resource.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminApi.deleteResource(resource.id);
            setResources((prev) => prev.filter((r) => r.id !== resource.id));
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to delete resource');
          }
        },
      },
    ]);
  };

  const filtered = resources.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase())
  );

  const renderItem = ({ item }: { item: any }) => {
    const TypeIcon = typeIcons[item.type] || FileText;
    const catColor = categoryColors[item.category] || COLORS.primary;
    return (
      <TouchableOpacity style={styles.card} onPress={() => openEdit(item)}>
        <View style={styles.cardTop}>
          <View style={styles.cardLeft}>
            <View style={[styles.iconWrap, { backgroundColor: catColor + '15' }]}>
              <TypeIcon size={18} color={catColor} />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <View style={styles.cardMeta}>
                <Text style={[styles.catBadge, { color: catColor, backgroundColor: catColor + '12' }]}>
                  {item.category.replace(/-/g, ' ')}
                </Text>
                <Text style={styles.metaText}>{item.type}</Text>
                {item.featured && <Star size={12} color={COLORS.warning} />}
                {!item.published && (
                  <View style={styles.draftBadge}>
                    <Text style={styles.draftText}>Draft</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
          <ChevronRight size={18} color={COLORS.textLight} />
        </View>
        <View style={styles.cardBottom}>
          <View style={styles.statRow}>
            <Eye size={12} color={COLORS.textLight} />
            <Text style={styles.statText}>{item.views || 0} views</Text>
          </View>
          <Text style={styles.authorText}>by {item.author}</Text>
          <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteBtn}>
            <Trash2 size={16} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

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
            placeholder="Search resources..."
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
            <GraduationCap size={48} color={COLORS.border} />
            <Text style={styles.emptyText}>No resources found</Text>
          </View>
        }
      />

      <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingResource ? 'Edit Resource' : 'New Resource'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={22} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formContent}>
              <Text style={styles.label}>Title</Text>
              <TextInput style={styles.input} value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} placeholder="Resource title" />

              <Text style={styles.label}>Description</Text>
              <TextInput style={[styles.input, styles.textArea]} value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} placeholder="Short description" multiline />

              <View style={styles.rowInputs}>
                <View style={styles.half}>
                  <Text style={styles.label}>Type</Text>
                  <View style={styles.typeRow}>
                    {(['article', 'video'] as const).map((t) => (
                      <TouchableOpacity
                        key={t}
                        style={[styles.typeChip, form.type === t && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
                        onPress={() => setForm({ ...form, type: t })}
                      >
                        <Text style={[styles.typeChipText, form.type === t && { color: COLORS.white }]}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={styles.half}>
                  <Text style={styles.label}>Category</Text>
                  <TextInput style={styles.input} value={form.category} onChangeText={(v) => setForm({ ...form, category: v })} placeholder="fitness" />
                </View>
              </View>

              <Text style={styles.label}>Content</Text>
              <TextInput style={[styles.input, styles.textArea]} value={form.content} onChangeText={(v) => setForm({ ...form, content: v })} placeholder="Full article content or video embed..." multiline />

              <Text style={styles.label}>Thumbnail URL</Text>
              <TextInput style={styles.input} value={form.thumbnail} onChangeText={(v) => setForm({ ...form, thumbnail: v })} placeholder="https://..." />

              {form.type === 'video' && (
                <>
                  <Text style={styles.label}>Video URL</Text>
                  <TextInput style={styles.input} value={form.videoUrl} onChangeText={(v) => setForm({ ...form, videoUrl: v })} placeholder="https://..." />
                </>
              )}

              <View style={styles.rowInputs}>
                <View style={styles.half}>
                  <Text style={styles.label}>Duration (min)</Text>
                  <TextInput style={styles.input} value={form.duration} onChangeText={(v) => setForm({ ...form, duration: v })} placeholder="5" keyboardType="numeric" />
                </View>
                <View style={styles.half}>
                  <Text style={styles.label}>Author</Text>
                  <TextInput style={styles.input} value={form.author} onChangeText={(v) => setForm({ ...form, author: v })} placeholder="Author name" />
                </View>
              </View>

              <Text style={styles.label}>Tags (comma separated)</Text>
              <TextInput style={styles.input} value={form.tags} onChangeText={(v) => setForm({ ...form, tags: v })} placeholder="beginner, cardio, ..." />

              <View style={styles.switchRow}>
                <Text style={styles.label}>Featured</Text>
                <Switch value={form.featured} onValueChange={(v) => setForm({ ...form, featured: v })} />
              </View>
              <View style={styles.switchRow}>
                <Text style={styles.label}>Published</Text>
                <Switch value={form.published} onValueChange={(v) => setForm({ ...form, published: v })} />
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>{editingResource ? 'Update Resource' : 'Create Resource'}</Text>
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
    borderRadius: 16,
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
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  catBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, fontSize: 10, fontWeight: '700', overflow: 'hidden' },
  metaText: { ...FONTS.body2, color: COLORS.textLight, fontSize: 11 },
  draftBadge: { backgroundColor: COLORS.textLight + '15', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  draftText: { fontSize: 10, fontWeight: '600', color: COLORS.textLight },
  cardBottom: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.md, gap: SPACING.sm },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { ...FONTS.body2, color: COLORS.textLight, fontSize: 11 },
  authorText: { ...FONTS.body2, color: COLORS.textLight, flex: 1, fontSize: 11 },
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
  typeRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: 4 },
  typeChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  typeChipText: { ...FONTS.body1, fontWeight: '600', color: COLORS.text, textTransform: 'capitalize' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.md },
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

export default AdminResourcesScreen;
