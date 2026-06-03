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
  Alert,
  SafeAreaView,
} from 'react-native';
import { MessageSquare, Heart, Share2, Award, Trophy, Users, Plus } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { webSafeElevation } from '../utils/elevation';
import { communityApi, challengeApi } from '../services/api';

const CommunityScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState('feed');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ marginRight: 16 }}>
          <Users size={22} color={COLORS.primary} />
        </View>
      ),
    });
  }, [navigation]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'feed') {
        const response = await communityApi.getPosts();
        if (response.success) setPosts(response.data || []);
      } else {
        const response = await challengeApi.getChallenges();
        if (response.success) setChallenges(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching community data:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleLike = async (id: string) => {
    try {
      const response = await communityApi.likePost(id);
      if (response.success) {
        setPosts(posts.map(p => p._id === id ? { ...p, likes: response.data.likes } : p));
      }
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const renderFeed = () => (
    <ScrollView 
      style={styles.tabContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {posts.map((post) => (
        <View key={post._id} style={styles.postCard}>
          <View style={styles.postHeader}>
            <Image 
              source={{ uri: post.author?.profilePicture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400' }} 
              style={styles.authorAvatar} 
            />
            <View>
              <Text style={styles.authorName}>{post.author?.name || 'User'}</Text>
              <Text style={styles.postTime}>{new Date(post.createdAt).toLocaleDateString()}</Text>
            </View>
          </View>
          <Text style={styles.postText}>{post.content}</Text>
          {post.image && <Image source={{ uri: post.image }} style={styles.postImage} />}
          <View style={styles.postActions}>
            <TouchableOpacity style={styles.actionButton} onPress={() => handleLike(post._id)}>
              <Heart size={20} color={post.isLiked ? COLORS.danger : COLORS.textLight} fill={post.isLiked ? COLORS.danger : 'transparent'} />
              <Text style={styles.actionText}>{post.likes?.length || 0}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <MessageSquare size={20} color={COLORS.textLight} />
              <Text style={styles.actionText}>{post.comments?.length || 0}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Share2 size={20} color={COLORS.textLight} />
            </TouchableOpacity>
          </View>
        </View>
      ))}
      {posts.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No posts yet. Be the first to share!</Text>
        </View>
      )}
      <View style={{ height: 100 }} />
    </ScrollView>
  );

  const renderChallenges = () => (
    <ScrollView 
      style={styles.tabContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {challenges.map((challenge) => (
        <TouchableOpacity key={challenge._id} style={styles.challengeCard}>
          <View style={styles.challengeHeader}>
            <View style={styles.challengeIcon}>
              <Trophy size={24} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.challengeTitle}>{challenge.title}</Text>
              <Text style={styles.challengeMeta}>{challenge.participants?.length || 0} participants • {challenge.daysLeft} days left</Text>
            </View>
            <Award size={24} color={COLORS.warning} />
          </View>
          <Text style={styles.challengeDesc}>{challenge.description}</Text>
          <TouchableOpacity 
            style={styles.joinButton}
            onPress={() => Alert.alert('Join Challenge', `Are you ready for the ${challenge.title}?`)}
          >
            <Text style={styles.joinButtonText}>Join Challenge</Text>
          </TouchableOpacity>
        </TouchableOpacity>
      ))}
      {challenges.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No active challenges at the moment.</Text>
        </View>
      )}
      <View style={{ height: 100 }} />
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'feed' && styles.activeTab]} 
          onPress={() => setActiveTab('feed')}
        >
          <Text style={[styles.tabText, activeTab === 'feed' && styles.activeTabText]}>Social Feed</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'challenges' && styles.activeTab]} 
          onPress={() => setActiveTab('challenges')}
        >
          <Text style={[styles.tabText, activeTab === 'challenges' && styles.activeTabText]}>Challenges</Text>
        </TouchableOpacity>
      </View>

      {isLoading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : activeTab === 'feed' ? renderFeed() : renderChallenges()}

      {activeTab === 'feed' && (
        <TouchableOpacity style={styles.fab} onPress={() => Alert.alert('Create Post', 'Feature coming soon!')}>
          <Plus size={30} color={COLORS.white} />
        </TouchableOpacity>
      )}
    </SafeAreaView>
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
  tabContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  postCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  postHeader: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.border,
  },
  authorName: {
    ...FONTS.body1,
    fontWeight: '700',
    color: COLORS.text,
  },
  postTime: {
    fontSize: 10,
    color: COLORS.textLight,
  },
  postText: {
    ...FONTS.body2,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
  },
  postActions: {
    flexDirection: 'row',
    gap: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  challengeCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  challengeHeader: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  challengeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeTitle: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  challengeMeta: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  challengeDesc: {
    ...FONTS.body2,
    color: COLORS.textLight,
    lineHeight: 20,
    marginBottom: SPACING.lg,
  },
  joinButton: {
    backgroundColor: COLORS.primary,
    height: 45,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
  },
  joinButtonText: {
    ...FONTS.button,
    color: COLORS.white,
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
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...webSafeElevation(0.3, 4.65, 4),
  },
});

export default CommunityScreen;
