import React, { useState, useEffect, useCallback } from 'react';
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
  TrendingUp,
  Activity,
  Utensils,
  ChevronRight,
  UserCheck,
  Mail,
  BookOpen,
} from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { adminApi } from '../services/api';

const StatCard = ({ icon: Icon, label, value, color }: any) => (
  <View style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
    <View style={styles.statIconWrap}>
      <Icon size={20} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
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
      <Text style={styles.header}>System Overview</Text>

      <View style={styles.statsGrid}>
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} color={COLORS.primary} />
        <StatCard icon={Shield} label="Admins" value={stats?.totalAdmins || 0} color={COLORS.warning} />
        <StatCard icon={UserCheck} label="Verified" value={stats?.verifiedUsers || 0} color={COLORS.success} />
        <StatCard icon={TrendingUp} label="Onboarded" value={stats?.onboardedUsers || 0} color={COLORS.info} />
        <StatCard icon={Activity} label="Workout Plans" value={stats?.totalWorkoutPlans || 0} color={COLORS.danger} />
        <StatCard icon={Utensils} label="Meals Logged" value={stats?.totalMeals || 0} color={COLORS.secondary} />
      </View>

      <Text style={styles.sectionTitle}>Management</Text>

      <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate('AdminUsers')}>
        <View style={styles.menuLeft}>
          <View style={[styles.menuIcon, { backgroundColor: COLORS.primary + '15' }]}>
            <Users size={22} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.menuTitle}>Manage Users</Text>
            <Text style={styles.menuSubtitle}>View, edit, and delete user accounts</Text>
          </View>
        </View>
        <ChevronRight size={20} color={COLORS.textLight} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate('AdminRecipes')}>
        <View style={styles.menuLeft}>
          <View style={[styles.menuIcon, { backgroundColor: COLORS.success + '15' }]}>
            <BookOpen size={22} color={COLORS.success} />
          </View>
          <View>
            <Text style={styles.menuTitle}>Manage Recipes</Text>
            <Text style={styles.menuSubtitle}>Create, edit, and remove recipes</Text>
          </View>
        </View>
        <ChevronRight size={20} color={COLORS.textLight} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate('AdminUsers')}>
        <View style={styles.menuLeft}>
          <View style={[styles.menuIcon, { backgroundColor: COLORS.success + '15' }]}>
            <Mail size={22} color={COLORS.success} />
          </View>
          <View>
            <Text style={styles.menuTitle}>Email Verification</Text>
            <Text style={styles.menuSubtitle}>Monitor user verification status</Text>
          </View>
        </View>
        <ChevronRight size={20} color={COLORS.textLight} />
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  header: {
    ...FONTS.h2,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
  },
  statIconWrap: {
    marginBottom: SPACING.sm,
  },
  statValue: {
    ...FONTS.h2,
    color: COLORS.text,
    fontSize: 24,
  },
  statLabel: {
    ...FONTS.body2,
    color: COLORS.textLight,
    marginTop: 2,
  },
  sectionTitle: {
    ...FONTS.h3,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  menuCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  menuTitle: {
    ...FONTS.body1,
    fontWeight: '600',
    color: COLORS.text,
  },
  menuSubtitle: {
    ...FONTS.body2,
    color: COLORS.textLight,
    marginTop: 2,
  },
});

export default AdminDashboardScreen;
