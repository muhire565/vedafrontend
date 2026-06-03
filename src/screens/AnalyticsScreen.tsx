import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { TrendingUp, Award } from 'lucide-react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { COLORS, SPACING, FONTS, SIZES } from '../constants/Theme';
import { analyticsApi } from '../services/api';

const screenWidth = Dimensions.get('window').width;

const AnalyticsScreen = ({ navigation }: any) => {
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [period, setPeriod] = useState('1week');

  const fetchData = async () => {
    try {
      const response = await analyticsApi.getAnalytics(period);
      if (response.success) {
        setAnalyticsData(response.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const chartConfig = {
    backgroundGradientFrom: COLORS.surface,
    backgroundGradientTo: COLORS.surface,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: COLORS.primary,
    },
  };

  if (isLoading && !analyticsData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const weightData = {
    labels: analyticsData?.bodyCompositionTrends?.map((t: any) => t.week) || [],
    datasets: [
      {
        data: analyticsData?.bodyCompositionTrends?.map((t: any) => t.weight || 0) || [],
      },
    ],
  };

  const calorieData = {
    labels: analyticsData?.calorieBalance?.map((t: any) => t.week) || [],
    datasets: [
      {
        data: analyticsData?.calorieBalance?.map((t: any) => t.intake) || [],
        color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`, // Intake
      },
      {
        data: analyticsData?.calorieBalance?.map((t: any) => t.expenditure) || [],
        color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`, // Expenditure
      },
    ],
    legend: ['Intake', 'Burned'],
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.periodTabs}>
        {['1week', '1month', '3months'].map((p) => (
          <TouchableOpacity 
            key={p} 
            style={[styles.periodTab, period === p && styles.activePeriodTab]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.periodTabText, period === p && styles.activePeriodTabText]}>
              {p === '1week' ? '1W' : p === '1month' ? '1M' : '3M'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.scoreCard}>
          <View style={styles.scoreHeader}>
            <Text style={styles.scoreLabel}>Health Score</Text>
            <TrendingUp size={20} color={COLORS.success} />
          </View>
          <Text style={styles.scoreValue}>{analyticsData?.overallHealthScore || 0}</Text>
          <Text style={styles.scoreStatus}>
            {analyticsData?.riskFactors?.status || 'Good'} • {analyticsData?.riskFactors?.level} Risk
          </Text>
        </View>

        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>Weight Trend (kg)</Text>
          {weightData.labels.length > 0 ? (
            <LineChart
              data={weightData}
              width={screenWidth - SPACING.xl * 2}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
              yAxisLabel=""
              yAxisSuffix="kg"
            />
          ) : (
            <View style={styles.emptyChart}><Text>Insufficient data</Text></View>
          )}
        </View>

        <View style={styles.chartSection}>
          <Text style={styles.sectionTitle}>Calorie Balance (kcal)</Text>
          {calorieData.labels.length > 0 ? (
            <BarChart
              data={calorieData}
              width={screenWidth - SPACING.xl * 2}
              height={220}
              chartConfig={chartConfig}
              style={styles.chart}
              verticalLabelRotation={30}
              yAxisLabel=""
              yAxisSuffix="k"
            />
          ) : (
            <View style={styles.emptyChart}><Text>Insufficient data</Text></View>
          )}
        </View>

        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>Goals Progress</Text>
          <View style={styles.goalProgressCard}>
            <View style={styles.goalProgressHeader}>
              <Award size={24} color={COLORS.warning} />
              <Text style={styles.goalPercent}>{analyticsData?.goalsAchieved?.percentage || 0}% Complete</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${analyticsData?.goalsAchieved?.percentage || 0}%` }]} />
            </View>
            <Text style={styles.goalCount}>
              {analyticsData?.goalsAchieved?.achieved} of {analyticsData?.goalsAchieved?.total} goals met
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  periodTabs: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    gap: SPACING.md,
  },
  periodTab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activePeriodTab: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  periodTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  activePeriodTabText: {
    color: COLORS.white,
  },
  scrollContent: {
    padding: SPACING.xl,
  },
  scoreCard: {
    backgroundColor: COLORS.primary,
    padding: SPACING.xl,
    borderRadius: SIZES.radius,
    marginBottom: SPACING.xl,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreLabel: {
    ...FONTS.body1,
    color: 'rgba(255,255,255,0.8)',
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.white,
    marginVertical: SPACING.xs,
  },
  scoreStatus: {
    ...FONTS.body2,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  chartSection: {
    marginBottom: SPACING.xxl,
  },
  sectionTitle: {
    ...FONTS.h4,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  chart: {
    marginVertical: SPACING.sm,
    borderRadius: SIZES.radius,
  },
  emptyChart: {
    height: 220,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  goalsSection: {
    marginBottom: SPACING.xxl,
  },
  goalProgressCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  goalProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  goalPercent: {
    ...FONTS.h4,
    color: COLORS.text,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    marginBottom: SPACING.sm,
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 4,
  },
  goalCount: {
    ...FONTS.body2,
    color: COLORS.textLight,
  },
});

export default AnalyticsScreen;
