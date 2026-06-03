import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  SafeAreaView,
} from 'react-native';
import {
  Bell, Lock, User, Globe, Moon, Smartphone, Mail, 
  Shield, Download, Trash2, Eye, EyeOff, Database, 
  Share2, AlertCircle, Watch, RefreshCw, Check, 
  Activity, Heart, ChevronRight, LogOut
} from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { useAuth } from '../context/AuthContext';
import { userApi, NotificationPreferences } from '../services/api';

type TabKey = 'account' | 'notifications' | 'privacy' | 'preferences';

const defaultNotificationPrefs: NotificationPreferences = {
  workoutReminders: true,
  mealReminders: true,
  progressUpdates: true,
  weeklyReports: true,
  motivationalMessages: true,
  communityUpdates: false,
};

const SettingsScreen = ({ navigation }: any) => {
  const { logout, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('account');
  const [notifLoading, setNotifLoading] = useState(true);

  const [notifications, setNotifications] = useState<NotificationPreferences>(defaultNotificationPrefs);

  const [privacy, setPrivacy] = useState({
    showProfile: true,
    showWorkouts: true,
    showMeals: false,
    allowMessages: true,
    dataSharing: false,
    researchParticipation: false,
  });

  const [preferences, setPreferences] = useState({
    darkMode: false,
    metricUnits: true,
  });

  const loadNotificationPrefs = useCallback(async () => {
    setNotifLoading(true);
    try {
      const res = await userApi.getProfile();
      if (res.success && res.data?.user?.notificationPreferences) {
        setNotifications({ ...defaultNotificationPrefs, ...res.data.user.notificationPreferences });
      }
    } catch {
      // keep defaults
    } finally {
      setNotifLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotificationPrefs();
  }, [loadNotificationPrefs]);

  const persistNotification = async (key: keyof NotificationPreferences, value: boolean) => {
    const previous = notifications;
    const updated = { ...notifications, [key]: value };
    setNotifications(updated);
    try {
      const res = await userApi.updateProfile({ notificationPreferences: updated });
      if (res.success && res.data?.user) {
        updateUser(res.data.user);
      } else {
        setNotifications(previous);
        Alert.alert('Error', res.message || 'Could not update preferences');
      }
    } catch {
      setNotifications(previous);
      Alert.alert('Error', 'Could not update preferences');
    }
  };

  const togglePrivacy = (key: keyof typeof privacy) =>
    setPrivacy(prev => ({ ...prev, [key]: !prev[key] }));

  const togglePref = (key: keyof typeof preferences) =>
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  };

  const tabs: { key: TabKey; label: string; icon: any }[] = [
    { key: 'account', label: 'Account', icon: User },
    { key: 'notifications', label: 'Alerts', icon: Bell },
    { key: 'privacy', label: 'Privacy', icon: Lock },
    { key: 'preferences', label: 'Prefs', icon: Globe },
  ];

  const renderToggleRow = (label: string, sub: string, value: boolean, onToggle: () => void) => (
    <View style={styles.toggleRow} key={label}>
      <View style={styles.toggleInfo}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleSub}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.border, true: COLORS.primary + '80' }}
        thumbColor={value ? COLORS.primary : COLORS.textLight}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabBar}>
        {tabs.map(tab => {
          const TabIcon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, active && styles.activeTab]}
              onPress={() => setActiveTab(tab.key)}
            >
              <TabIcon size={16} color={active ? COLORS.primary : COLORS.textLight} />
              <Text style={[styles.tabLabel, active && styles.activeTabLabel]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Account Tab */}
        {activeTab === 'account' && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Account Actions</Text>
              <LinkRow icon={<User size={18} color={COLORS.primary} />} label="Edit Profile" onPress={() => navigation.navigate('ProfileEdit')} />
              <LinkRow icon={<Lock size={18} color={COLORS.primary} />} label="Change Password" onPress={() => Alert.alert('Change Password', 'Navigate to change password screen (not yet implemented).')} />
              <LinkRow icon={<Download size={18} color={COLORS.primary} />} label="Export My Data" onPress={() => Alert.alert('Export', 'Your data export will be sent to your email.')} />
            </View>

            <View style={[styles.card, styles.dangerCard]}>
              <Text style={[styles.cardTitle, { color: '#dc2626' }]}>Danger Zone</Text>
              <LinkRow
                icon={<Trash2 size={18} color="#dc2626" />}
                label="Delete Account"
                labelColor="#dc2626"
                onPress={() => Alert.alert('Delete Account', 'This action is irreversible. Are you sure?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive' },
                ])}
              />
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <LogOut size={20} color={COLORS.white} />
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Notifications Tab — same fields as web ProfileManagement */}
        {activeTab === 'notifications' && (
          <>
            {notifLoading ? (
              <View style={{ padding: SPACING.xl }}>
                <Text style={styles.toggleSub}>Loading preferences…</Text>
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Notification preferences</Text>
                {renderToggleRow(
                  'Workout reminders',
                  'Get notified about scheduled workouts',
                  notifications.workoutReminders,
                  () => persistNotification('workoutReminders', !notifications.workoutReminders)
                )}
                <View style={styles.divider} />
                {renderToggleRow(
                  'Meal reminders',
                  'Reminders for meal times and logging',
                  notifications.mealReminders,
                  () => persistNotification('mealReminders', !notifications.mealReminders)
                )}
                <View style={styles.divider} />
                {renderToggleRow(
                  'Progress updates',
                  'Weekly progress summaries',
                  notifications.progressUpdates,
                  () => persistNotification('progressUpdates', !notifications.progressUpdates)
                )}
                <View style={styles.divider} />
                {renderToggleRow(
                  'Weekly reports',
                  'Detailed weekly performance reports',
                  notifications.weeklyReports,
                  () => persistNotification('weeklyReports', !notifications.weeklyReports)
                )}
                <View style={styles.divider} />
                {renderToggleRow(
                  'Motivational messages',
                  'Daily motivation and tips',
                  notifications.motivationalMessages,
                  () => persistNotification('motivationalMessages', !notifications.motivationalMessages)
                )}
                <View style={styles.divider} />
                {renderToggleRow(
                  'Community updates',
                  'News from the Medifit community',
                  notifications.communityUpdates,
                  () => persistNotification('communityUpdates', !notifications.communityUpdates)
                )}
              </View>
            )}
          </>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <>
            <View style={styles.infoBox}>
              <AlertCircle size={18} color="#ca8a04" />
              <Text style={styles.infoText}>
                All data is stored securely and used only to enhance your experience.
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Profile Visibility</Text>
              {renderToggleRow('Show Profile in Community', 'Allow others to view your profile', privacy.showProfile, () => togglePrivacy('showProfile'))}
              <View style={styles.divider} />
              {renderToggleRow('Show Workout History', 'Display workouts on your profile', privacy.showWorkouts, () => togglePrivacy('showWorkouts'))}
              <View style={styles.divider} />
              {renderToggleRow('Show Meal Plans', 'Display meals on your profile', privacy.showMeals, () => togglePrivacy('showMeals'))}
              <View style={styles.divider} />
              {renderToggleRow('Allow Direct Messages', 'Let members message you', privacy.allowMessages, () => togglePrivacy('allowMessages'))}
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Data</Text>
              {renderToggleRow('Anonymous Data Sharing', 'Help improve the app', privacy.dataSharing, () => togglePrivacy('dataSharing'))}
              <View style={styles.divider} />
              {renderToggleRow('Research Participation', 'Opt-in to health studies', privacy.researchParticipation, () => togglePrivacy('researchParticipation'))}
            </View>
          </>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Appearance</Text>
              {renderToggleRow('Dark Mode', 'Toggle dark interface (coming soon)', preferences.darkMode, () => togglePref('darkMode'))}
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Units & Measurements</Text>
              {renderToggleRow('Metric Units', 'Use kg and cm instead of lbs and in', preferences.metricUnits, () => togglePref('metricUnits'))}
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Language</Text>
              <LinkRow icon={<Globe size={18} color={COLORS.primary} />} label="English" onPress={() => Alert.alert('Language', 'Language selection coming soon.')} />
            </View>
          </>
        )}
        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const LinkRow = ({ icon, label, onPress, labelColor }: any) => (
  <TouchableOpacity style={styles.linkRow} onPress={onPress}>
    <View style={styles.linkLeft}>
      {icon}
      <Text style={[styles.linkLabel, labelColor ? { color: labelColor } : {}]}>{label}</Text>
    </View>
    <ChevronRight size={18} color={COLORS.textLight} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 4,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: SIZES.radius - 2,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  activeTab: { backgroundColor: COLORS.background, elevation: 2 },
  tabLabel: { fontSize: 11, color: COLORS.textLight, fontWeight: '600' },
  activeTabLabel: { color: COLORS.primary },
  scrollContent: { paddingHorizontal: SPACING.lg },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dangerCard: { borderColor: '#fecaca' },
  cardTitle: { ...FONTS.h4, color: COLORS.text, marginBottom: SPACING.md },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  toggleInfo: { flex: 1, marginRight: 8 },
  toggleLabel: { ...FONTS.body2, color: COLORS.text, fontWeight: '600' },
  toggleSub: { fontSize: 11, color: COLORS.textLight, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SPACING.md },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  linkLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  linkLabel: { ...FONTS.body2, color: COLORS.text, fontWeight: '600' },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#fffbeb',
    borderRadius: SIZES.radius,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: '#fde68a',
    gap: 8,
    alignItems: 'flex-start',
  },
  infoText: { flex: 1, fontSize: 12, color: '#92400e', lineHeight: 18 },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#dc2626',
    borderRadius: SIZES.radius,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: SPACING.xl,
  },
  logoutText: { ...FONTS.button, color: COLORS.white },
});

export default SettingsScreen;
