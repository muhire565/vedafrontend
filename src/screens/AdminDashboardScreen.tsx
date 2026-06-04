import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  Users,
  Shield,
  Utensils,
  BookOpen,
  GraduationCap,
  Dumbbell,
  ChevronRight,
  TrendingUp,
  Activity,
} from 'lucide-react-native';
import { COLORS, SPACING, FONTS } from '../constants/Theme';
import { adminApi } from '../services/api';

const StatPill = ({ icon: Icon, label, value, color }: any) => (
  <View style={styles.statPill}>
    <View style={[styles.statIconBg, { backgroundColor: color + '12' }]}>
      <Icon size={18} color={color} />
    </View>
    <View style={styles.statTextWrap}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  </View>
);

const ManagementCard = ({ icon: Icon, title, subtitle, color, onPress }: any) => (
  <TouchableOpacity style={styles.mgmtCard} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.mgmtIconBg, { backgroundColor: color + '12' }]}>
      <Icon size={24} color={color} />
    </View>
    <View style={styles.mgmtTextWrap}>
      <Text style={styles.mgmtTitle}>{title}</Text>
      <Text style={styles.mgmtSubtitle}>{subtitle}</Text>
    </View>
    <ChevronRight size={20} color={COLORS.textLight} />
  </TouchableOpacity>
);

const AdminDashboardScreen = ({ navigation }: any) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const response = await adminApi.getStats();
      if (response.success && response.data) {
        setStats(response.data.stats);
      }
    } catch (error: any) {
      console.error('Admin stats error:', error);
      Alert.alert('Error', error.message || 'Failed to load admin dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchStats();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.greeting}>System Control Center</Text>
      <Text style={styles.subGreeting}>Monitor and manage your platform</Text>

      <View style={styles.statsRow}>
        <StatPill icon={Users} label="Users" value={stats?.totalUsers || 0} color={COLORS.primary} />
        <StatPill icon={Shield} label="Admins" value={stats?.totalAdmins || 0} color={COLORS.warning} />
        <StatPill icon={TrendingUp} label="Verified" value={stats?.verifiedUsers || 0} color={COLORS.success} />
      </View>
      <View style={styles.statsRow}>
        <StatPill icon={Utensils} label="Recipes" value={stats?.totalRecipes || 0} color={COLORS.secondary} />
        <StatPill icon={BookOpen} label="Resources" value={stats?.totalResources || 0} color={COLORS.info} />
        <StatPill icon={Activity} label="Workouts" value={stats?.totalWorkoutPlans || 0} color={COLORS.danger} />
      </View>

      <Text style={styles.sectionLabel}>MANAGEMENT</Text>

      <ManagementCard
        icon={Users}
        title="User Management"
        subtitle="View, edit roles, and remove accounts"
        color={COLORS.primary}
        onPress={() => navigation.navigate('AdminUsers')}
      />
      <ManagementCard
        icon={Utensils}
        title="Recipe Library"
        subtitle="Create, edit, and publish recipes"
        color={COLORS.success}
        onPress={() => navigation.navigate('AdminRecipes')}
      />
      <ManagementCard
        icon={GraduationCap}
        title="Educational Resources"
        subtitle="Manage articles, videos, and guides"
        color={COLORS.info}
        onPress={() => navigation.navigate('AdminResources')}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  greeting: {
    ...FONTS.h2,
    color: COLORS.text,
    fontSize: 26,
    fontWeight: '700',
  },
  subGreeting: {
    ...FONTS.body2,
    color: COLORS.textLight,
    marginTop: 4,
    marginBottom: SPACING.xl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  statPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.03,
      shadowRadius: 4,
      elevation: 1,
    },
  },
  statIconBg: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  statTextWrap: {
    flex: 1,
  },
  statValue: {
    ...FONTS.h3,
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
    fontSize: 11,
    marginTop: 2,
  },
  sectionLabel: {
    ...FONTS.body2,
    fontWeight: '700',
    color: COLORS.textLight,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
    letterSpacing: 0.8,
    fontSize: 11,
  },
  mgmtCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
  },
  mgmtIconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  mgmtTextWrap: {
    flex: 1,
  },
  mgmtTitle: {
    ...FONTS.body1,
    fontWeight: '600',
    color: COLORS.text,
    fontSize: 16,
  },
  mgmtSubtitle: {
    ...FONTS.body2,
    color: COLORS.textLight,
    marginTop: 2,
  },
});

export default AdminDashboardScreen;
