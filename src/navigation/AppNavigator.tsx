import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, Platform, View } from 'react-native';
import { Home, Utensils, Activity, User, Heart } from 'lucide-react-native';

import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/Theme';

// Screens
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import VerifyEmailScreen from '../screens/VerifyEmailScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import DashboardScreen from '../screens/DashboardScreen';
import HealthTrackerScreen from '../screens/HealthTrackerScreen';
import ProfileScreen from '../screens/ProfileScreen';
import WorkoutPlansScreen from '../screens/WorkoutPlansScreen';
import WorkoutPlayerScreen from '../screens/WorkoutPlayerScreen';
import MealPlansScreen from '../screens/MealPlansScreen';
import RecipeLibraryScreen from '../screens/RecipeLibraryScreen';
import RecipeDetailScreen from '../screens/RecipeDetailScreen';
import AIChatbotScreen from '../screens/AIChatbotScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import CommunityScreen from '../screens/CommunityScreen';
import EducationalResourcesScreen from '../screens/EducationalResourcesScreen';
import ResourceDetailScreen from '../screens/ResourceDetailScreen';
import WearablesScreen from '../screens/WearablesScreen';
import BMICalculatorScreen from '../screens/BMICalculatorScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProfileEditScreen from '../screens/ProfileEditScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AdminUsersScreen from '../screens/AdminUsersScreen';
import AdminRecipesScreen from '../screens/AdminRecipesScreen';
import AdminResourcesScreen from '../screens/AdminResourcesScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

/** Stack screens that use full-bleed UI with their own back control */
const STACK_HIDE_HEADER = new Set([
  'MainTabs',
  'WorkoutPlayer',
  'ResourceDetail',
  'RecipeDetail',
]);

const stackTitle = (name: string): string => {
  const titles: Record<string, string> = {
    RecipeLibrary: 'Recipes',
    AIChatbot: 'AI Coach',
    Analytics: 'Analytics',
    Community: 'Community',
    EducationalResources: 'Resources',
    Wearables: 'Wearables & devices',
    BMICalculator: 'BMI calculator',
    Settings: 'Settings',
    ProfileEdit: 'Edit profile',
    AdminDashboard: 'Admin Dashboard',
    AdminUsers: 'Manage Users',
    AdminRecipes: 'Manage Recipes',
    AdminResources: 'Manage Resources',
  };
  return titles[name] || name;
};

const AuthStack = () => (
  <Stack.Navigator
    id="auth"
    initialRouteName="Welcome"
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
    <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

const MainTabs = () => (
  <Tab.Navigator
    id="mainTabs"
    screenOptions={({ route }) => ({
      tabBarIcon: ({ color, size }) => {
        switch (route.name) {
          case 'Dashboard':
            return <Home color={color} size={size} />;
          case 'Tracker':
            return <Activity color={color} size={size} />;
          case 'Workouts':
            return <Heart color={color} size={size} />;
          case 'Meals':
            return <Utensils color={color} size={size} />;
          case 'Profile':
            return <User color={color} size={size} />;
          default:
            return null;
        }
      },
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textLight,
      headerShown: true,
      headerStyle: {
        backgroundColor: COLORS.background,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        ...(Platform.OS === 'web'
          ? { boxShadow: 'none' }
          : { elevation: 0, shadowOpacity: 0 }),
      },
      headerTitleStyle: {
        color: COLORS.text,
      },
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Tracker" component={HealthTrackerScreen} />
    <Tab.Screen name="Workouts" component={WorkoutPlansScreen} />
    <Tab.Screen name="Meals" component={MealPlansScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthStack />
      ) : user && !user.onboardingCompleted ? (
        <Stack.Navigator id="onboarding" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator
          id="root"
          screenOptions={({ route }) => ({
            headerShown: !STACK_HIDE_HEADER.has(route.name),
            title: stackTitle(route.name),
            headerBackTitleVisible: false,
            headerStyle: {
              backgroundColor: COLORS.background,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.border,
              ...(Platform.OS === 'web'
                ? { boxShadow: 'none' }
                : { elevation: 0, shadowOpacity: 0 }),
            },
            headerTitleStyle: {
              color: COLORS.text,
              fontWeight: '600',
            },
            headerTintColor: COLORS.primary,
          })}
        >
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="WorkoutPlayer" component={WorkoutPlayerScreen} options={{ headerShown: false }} />
          <Stack.Screen name="RecipeLibrary" component={RecipeLibraryScreen} />
          <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="AIChatbot" component={AIChatbotScreen} />
          <Stack.Screen name="Analytics" component={AnalyticsScreen} />
          <Stack.Screen name="Community" component={CommunityScreen} />
          <Stack.Screen name="EducationalResources" component={EducationalResourcesScreen} />
          <Stack.Screen name="ResourceDetail" component={ResourceDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Wearables" component={WearablesScreen} />
          <Stack.Screen name="BMICalculator" component={BMICalculatorScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
          <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
          <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
          <Stack.Screen name="AdminRecipes" component={AdminRecipesScreen} />
          <Stack.Screen name="AdminResources" component={AdminResourcesScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
};

export default AppNavigator;
