import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Switch,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';
import { Watch, Smartphone, RefreshCw, CheckCircle2, ChevronRight, Info, Plus } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { wearableApi } from '../services/api';

const WearablesScreen = ({ navigation }: any) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [devices, setDevices] = useState([
    {
      id: 'apple_health',
      name: 'Apple Health',
      connected: true,
      lastSync: '2 minutes ago',
      icon: <Smartphone size={24} color="#ff3b30" />,
      type: 'Source',
    },
    {
      id: 'google_fit',
      name: 'Google Fit',
      connected: false,
      lastSync: 'N/A',
      icon: <Smartphone size={24} color="#4285f4" />,
      type: 'Source',
    },
    {
      id: 'garmin',
      name: 'Garmin Connect',
      connected: false,
      lastSync: 'N/A',
      icon: <Watch size={24} color="#000" />,
      type: 'Device',
    },
  ]);

  const handleToggleConnection = (id: string) => {
    setDevices(devices.map(d => {
      if (d.id === id) {
        if (!d.connected) {
          Alert.alert('Connect Device', `Allow MedifitAI to access data from ${d.name}?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Allow', onPress: () => connectDevice(id) }
          ]);
        } else {
          Alert.alert('Disconnect', `Stop syncing data from ${d.name}?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Disconnect', style: 'destructive', onPress: () => disconnectDevice(id) }
          ]);
        }
      }
      return d;
    }));
  };

  const connectDevice = (id: string) => {
    setDevices(devices.map(d => d.id === id ? { ...d, connected: true, lastSync: 'Just now' } : d));
  };

  const disconnectDevice = (id: string) => {
    setDevices(devices.map(d => d.id === id ? { ...d, connected: false, lastSync: 'N/A' } : d));
  };

  const syncAll = async () => {
    setIsSyncing(true);
    // Simulate API call
    setTimeout(() => {
      setIsSyncing(false);
      setDevices(devices.map(d => d.connected ? { ...d, lastSync: 'Just now' } : d));
      Alert.alert('Sync Complete', 'Your health data has been updated.');
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.statusCard}>
          <View style={styles.statusInfo}>
            <Text style={styles.statusLabel}>Sync Status</Text>
            <Text style={styles.statusValue}>Healthy</Text>
          </View>
          <TouchableOpacity 
            style={styles.syncButton} 
            onPress={syncAll}
            disabled={isSyncing}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <>
                <RefreshCw size={18} color={COLORS.primary} />
                <Text style={styles.syncText}>Sync Now</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connected Sources</Text>
          <Text style={styles.sectionSubtitle}>Data from these apps will be used to track your progress automatically.</Text>
          
          {devices.map((device) => (
            <View key={device.id} style={styles.deviceCard}>
              <View style={styles.deviceIconContainer}>
                {device.icon}
              </View>
              <View style={styles.deviceInfo}>
                <Text style={styles.deviceName}>{device.name}</Text>
                <Text style={styles.deviceMeta}>
                  {device.connected ? `Last synced: ${device.lastSync}` : 'Not connected'}
                </Text>
              </View>
              <Switch 
                value={device.connected}
                onValueChange={() => handleToggleConnection(device.id)}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
              />
            </View>
          ))}
        </View>

        <View style={styles.infoBox}>
          <Info size={20} color={COLORS.primary} />
          <Text style={styles.infoText}>
            We use your wearable data to provide more accurate health insights and personalized workout recommendations.
          </Text>
        </View>

        <TouchableOpacity style={styles.addDeviceButton}>
          <Plus size={20} color={COLORS.text} />
          <Text style={styles.addDeviceText}>Add New Device</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  statusCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.xxl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusInfo: {
    gap: 4,
  },
  statusLabel: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  statusValue: {
    ...FONTS.h3,
    color: COLORS.success,
    fontWeight: '700',
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#eff6ff',
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  syncText: {
    ...FONTS.body2,
    color: COLORS.primary,
    fontWeight: '700',
  },
  section: {
    marginBottom: SPACING.xxl,
  },
  sectionTitle: {
    ...FONTS.h3,
    color: COLORS.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: SPACING.xl,
  },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  deviceIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    ...FONTS.body1,
    fontWeight: '700',
    color: COLORS.text,
  },
  deviceMeta: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#f0f9ff',
    padding: SPACING.lg,
    borderRadius: SIZES.radius,
    gap: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#0369a1',
    lineHeight: 18,
  },
  addDeviceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 55,
    borderRadius: SIZES.radius,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  addDeviceText: {
    ...FONTS.button,
    color: COLORS.text,
  },
});

export default WearablesScreen;
