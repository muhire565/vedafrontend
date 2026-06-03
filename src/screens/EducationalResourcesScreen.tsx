import React, { useState, useEffect, useLayoutEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Play, BookOpen, Clock, ChevronRight, Search } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { resourceApi } from '../services/api';

const EducationalResourcesScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState('articles');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [resources, setResources] = useState<any[]>([]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await resourceApi.getResources(activeTab === 'articles' ? 'article' : 'video');
      if (response.success) {
        const nextResources = Array.isArray(response.data)
          ? response.data
          : response.data?.resources || [];
        setResources(nextResources);
      }
    } catch (error) {
      console.error('Error fetching resources:', error);
      setResources([]);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity style={{ paddingRight: 16 }} onPress={() => {}} accessibilityLabel="Search resources">
          <Search size={22} color={COLORS.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'articles' && styles.activeTab]} 
          onPress={() => setActiveTab('articles')}
        >
          <BookOpen size={18} color={activeTab === 'articles' ? COLORS.primary : COLORS.textLight} />
          <Text style={[styles.tabText, activeTab === 'articles' && styles.activeTabText]}>Articles</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'videos' && styles.activeTab]} 
          onPress={() => setActiveTab('videos')}
        >
          <Play size={18} color={activeTab === 'videos' ? COLORS.primary : COLORS.textLight} />
          <Text style={[styles.tabText, activeTab === 'videos' && styles.activeTabText]}>Videos</Text>
        </TouchableOpacity>
      </View>

      {isLoading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {resources.map((item) => (
            <TouchableOpacity 
              key={item._id} 
              style={styles.resourceCard}
              onPress={() => navigation.navigate('ResourceDetail', { resource: item })}
            >
              <Image 
                source={{ uri: item.thumbnail || 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800' }} 
                style={styles.thumbnail} 
              />
              <View style={styles.cardContent}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{item.category || 'Fitness'}</Text>
                </View>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <View style={styles.meta}>
                  <Clock size={14} color={COLORS.textLight} />
                  <Text style={styles.metaText}>{item.readTime || item.duration || '5 min'}</Text>
                  <View style={styles.dot} />
                  <Text style={styles.metaText}>{activeTab === 'articles' ? 'Read' : 'Watch'}</Text>
                </View>
              </View>
              <ChevronRight size={20} color={COLORS.border} />
            </TouchableOpacity>
          ))}
          {resources.length === 0 && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No {activeTab} available yet.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.lg,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    ...FONTS.body1,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  activeTabText: {
    color: COLORS.primary,
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  resourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.lg,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: SIZES.radius - 4,
    backgroundColor: COLORS.border,
  },
  cardContent: {
    flex: 1,
    marginLeft: SPACING.md,
    justifyContent: 'center',
  },
  categoryBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  title: {
    ...FONTS.body1,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.textLight,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    ...FONTS.body1,
    color: COLORS.textLight,
    textAlign: 'center',
  },
});

export default EducationalResourcesScreen;
