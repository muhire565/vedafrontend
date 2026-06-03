import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { webSafeElevation } from '../utils/elevation';
import {
  User,
  Settings,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  Bot,
  BarChart2,
  Users,
  BookOpen,
  Watch,
  LayoutDashboard,
} from 'lucide-react-native';

const MenuItem = ({ icon: Icon, title, onPress, color = COLORS.text }: any) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.menuLeft}>
      <Icon size={22} color={color} />
      <Text style={[styles.menuTitle, { color }]}>{title}</Text>
    </View>
    <ChevronRight size={20} color={COLORS.textLight} />
  </TouchableOpacity>
);

const ProfileScreen = ({ navigation }: any) => {
  const { user, logout, isAdmin } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            {user?.fullName ? (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user.fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                </Text>
              </View>
            ) : (
              <View style={styles.avatar}>
                <User size={40} color={COLORS.white} />
              </View>
            )}
            <TouchableOpacity style={styles.editBadge} onPress={() => navigation.navigate('ProfileEdit')}>
                <Settings size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.userName}>{user?.fullName || 'User Name'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'email@example.com'}</Text>
        </View>

        {isAdmin && (
          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>Administration</Text>
            <MenuItem icon={LayoutDashboard} title="Admin Dashboard" onPress={() => navigation.navigate('AdminDashboard')} />
          </View>
        )}

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Account</Text>
          <MenuItem icon={User} title="Edit profile" onPress={() => navigation.navigate('ProfileEdit')} />
          <MenuItem icon={Settings} title="Settings" onPress={() => navigation.navigate('Settings')} />
          <MenuItem icon={Bell} title="Notifications" onPress={() => navigation.navigate('Settings')} />
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>App</Text>
          <MenuItem icon={Bot} title="AI Coach" onPress={() => navigation.navigate('AIChatbot')} />
          <MenuItem icon={BarChart2} title="Analytics" onPress={() => navigation.navigate('Analytics')} />
          <MenuItem icon={Users} title="Community" onPress={() => navigation.navigate('Community')} />
          <MenuItem icon={BookOpen} title="Educational resources" onPress={() => navigation.navigate('EducationalResources')} />
          <MenuItem icon={Watch} title="Wearables" onPress={() => navigation.navigate('Wearables')} />
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Health tools</Text>
          <MenuItem icon={HelpCircle} title="BMI calculator" onPress={() => navigation.navigate('BMICalculator')} />
        </View>

        <View style={styles.menuSection}>
          <MenuItem 
            icon={LogOut} 
            title="Log Out" 
            onPress={logout} 
            color={COLORS.danger} 
          />
        </View>

        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...{
      shadowColor: COLORS.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 6,
    },
  },
  avatarText: {
    ...FONTS.h1,
    color: COLORS.white,
    fontSize: 36,
  },
  editBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.secondary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  userName: {
    ...FONTS.h2,
    color: COLORS.text,
    fontSize: 22,
  },
  userEmail: {
    ...FONTS.body2,
    color: COLORS.textLight,
    marginTop: 4,
  },
  menuSection: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: SPACING.sm,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.03,
      shadowRadius: 8,
      elevation: 1,
    },
  },
  sectionTitle: {
    ...FONTS.body2,
    fontWeight: '700',
    color: COLORS.textLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 11,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(226,232,240,0.5)',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuTitle: {
    ...FONTS.body1,
    marginLeft: SPACING.md,
    fontWeight: '500',
  },
  versionText: {
    ...FONTS.body2,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
});

export default ProfileScreen;
