import axios from 'axios';
import { API_BASE_URL } from '../constants/Config';
import { getStoredToken, removeStoredToken, setStoredToken } from './tokenStorage';

// Types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

export type OnboardingData = {
  age?: number;
  gender?: string;
  height?: number;
  weight?: number;
  activityLevel?: string;
  goal?: string;
  medicalConditions?: string[];
  dietaryRestrictions?: string[];
  sleepHours?: number;
  stressLevel?: string;
  waterIntake?: number;
  notes?: string;
};

export type NotificationPreferences = {
  workoutReminders: boolean;
  mealReminders: boolean;
  progressUpdates: boolean;
  weeklyReports: boolean;
  motivationalMessages: boolean;
  communityUpdates: boolean;
};

export type User = {
  id: string;
  _id?: string;
  fullName: string;
  email: string;
  phone: string;
  isEmailVerified?: boolean;
  onboardingCompleted: boolean;
  onboardingData?: OnboardingData;
  notificationPreferences?: NotificationPreferences;
  role?: 'user' | 'admin';
};

export interface AuthResponse {
  token: string;
  user: User;
}

export interface SignupData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  async (config) => {
    const token = await getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  signup: (data: SignupData): Promise<ApiResponse<AuthResponse>> => 
    api.post('/auth/signup', data),
  login: (data: LoginData): Promise<ApiResponse<AuthResponse>> => 
    api.post('/auth/login', data),
  forgotPassword: (email: string): Promise<ApiResponse<{}>> =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (email: string, code: string, newPassword: string): Promise<ApiResponse<{}>> =>
    api.post('/auth/reset-password', { email, code, newPassword }),
  getCurrentUser: (): Promise<ApiResponse<{ user: User }>> => 
    api.get('/auth/me'),
};

export const otpApi = {
  sendOTP: (email: string): Promise<ApiResponse<{}>> => 
    api.post('/auth/verify-email/send', { email }),
  verifyOTP: (email: string, code: string): Promise<ApiResponse<{}>> => 
    api.post('/auth/verify-email/verify', { email, code }),
  resendOTP: (email: string): Promise<ApiResponse<{}>> => 
    api.post('/auth/verify-email/resend', { email }),
};

export const dashboardApi = {
  getDashboard: (): Promise<ApiResponse<any>> => 
    api.get('/dashboard'),
};

export const healthTrackerApi = {
  getHealthTracker: (date?: string): Promise<ApiResponse<any>> =>
    api.get(`/health-tracker${date ? `?date=${date}` : ''}`),
  updateHealthTracker: (data: any): Promise<ApiResponse<any>> =>
    api.put('/health-tracker', data),
  addSteps: (steps: number): Promise<ApiResponse<{ tracker: any }>> =>
    api.post('/health-tracker/add-steps', { steps }),
  addWater: (glasses: number): Promise<ApiResponse<{ tracker: any }>> =>
    api.post('/health-tracker/add-water', { glasses }),
  addSleep: (hours: number): Promise<ApiResponse<{ tracker: any }>> =>
    api.post('/health-tracker/add-sleep', { hours }),
  setWeight: (weight: number): Promise<ApiResponse<{ tracker: any }>> =>
    api.post('/health-tracker/set-weight', { weight }),
};

export const aiApi = {
  chat: (message: string, conversationHistory: any[] = []): Promise<ApiResponse<{ message: string }>> => 
    api.post('/ai/chat', { message, conversationHistory }),
};

export const userApi = {
  getProfile: (): Promise<ApiResponse<{ user: User }>> => 
    api.get('/user/profile'),
  updateProfile: (profileData: any): Promise<ApiResponse<{ user: User }>> => 
    api.put('/user/profile', profileData),
  updateSettings: (data: any): Promise<ApiResponse<any>> => 
    api.put('/user/settings', data),
};

export const onboardingApi = {
  saveOnboardingData: (data: OnboardingData): Promise<ApiResponse<{ user: User }>> => 
    api.put('/onboarding', data),
  getOnboardingData: (): Promise<ApiResponse<{ onboardingCompleted: boolean; onboardingData: OnboardingData }>> => 
    api.get('/onboarding'),
};

export const workoutApi = {
  getWorkoutPlans: (): Promise<ApiResponse<{ plans: any[] }>> => 
    api.get('/workouts/plans'),
  getWorkoutPlanById: (id: string): Promise<ApiResponse<{ plan: any }>> => 
    api.get(`/workouts/plans/${id}`),
  getCurrentPlan: (): Promise<ApiResponse<{ plan: any | null; progress: any | null }>> => 
    api.get('/workouts/current'),
  getTodayWorkout: (): Promise<ApiResponse<{ workout: any | null }>> => 
    api.get('/workouts/today'),
  getWeekSchedule: (): Promise<ApiResponse<{ schedule: any[]; currentWeek: number }>> => 
    api.get('/workouts/week'),
  activatePlan: (id: string): Promise<ApiResponse<{ plan: any }>> => 
    api.post(`/workouts/plans/${id}/activate`),
  startWorkout: (sessionId: string): Promise<ApiResponse<{ session: any }>> => 
    api.post(`/workouts/sessions/${sessionId}/start`),
  completeWorkout: (sessionId: string, data?: any): Promise<ApiResponse<{ session: any }>> => 
    api.post(`/workouts/sessions/${sessionId}/complete`, data),
  updateWorkoutSession: (sessionId: string, updates: any): Promise<ApiResponse<{ session: any }>> => 
    api.put(`/workouts/sessions/${sessionId}`, updates),
};

export const mealApi = {
  getMeals: (date?: string): Promise<ApiResponse<any>> => 
    api.get(`/meals${date ? `?date=${date}` : ''}`),
  addMeal: (mealData: any): Promise<ApiResponse<{ meal: any }>> => 
    api.post('/meals', mealData),
  updateMeal: (id: string, updates: any): Promise<ApiResponse<{ meal: any }>> => 
    api.put(`/meals/${id}`, updates),
  deleteMeal: (id: string): Promise<ApiResponse<{}>> => 
    api.delete(`/meals/${id}`),
  addMealFromRecipe: (recipeId: string, type: string, date?: string, time?: string): Promise<ApiResponse<{ meal: any }>> => 
    api.post('/meals/from-recipe', { recipeId, type, date, time }),
};

export const recipeApi = {
  getRecipes: (search?: string, difficulty?: string, tags?: string[]): Promise<ApiResponse<{ recipes: any[] }>> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (difficulty) params.append('difficulty', difficulty);
    if (tags && tags.length > 0) params.append('tags', tags.join(','));
    return api.get(`/recipes?${params.toString()}`);
  },
  getRecipeById: (id: string): Promise<ApiResponse<{ recipe: any }>> => 
    api.get(`/recipes/${id}`),
};

export const analyticsApi = {
  getAnalytics: (period?: string): Promise<ApiResponse<any>> => 
    api.get(`/analytics${period ? `?period=${period}` : ''}`),
};

export const communityApi = {
  getPosts: (): Promise<ApiResponse<any[]>> => 
    api.get('/community/posts'),
  createPost: (data: any): Promise<ApiResponse<any>> => 
    api.post('/community/posts', data),
  likePost: (id: string): Promise<ApiResponse<any>> => 
    api.post(`/community/posts/${id}/like`),
};

export const challengeApi = {
  getChallenges: (): Promise<ApiResponse<any[]>> => 
    api.get('/challenges'),
  joinChallenge: (id: string): Promise<ApiResponse<any>> => 
    api.post(`/challenges/${id}/join`),
  getLeaderboard: (id: string): Promise<ApiResponse<any>> => 
    api.get(`/challenges/${id}/leaderboard`),
};

export const resourceApi = {
  getResources: (
    type?: string,
    category?: string
  ): Promise<ApiResponse<{ resources: any[]; pagination?: any }>> => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (category) params.append('category', category);
    return api.get(`/resources?${params.toString()}`);
  },
  getResourceById: (id: string): Promise<ApiResponse<any>> => 
    api.get(`/resources/${id}`),
};

export const wearableApi = {
  getSyncStatus: (): Promise<ApiResponse<any>> => 
    api.get('/user/wearables/status'),
  syncData: (source: string, data: any): Promise<ApiResponse<any>> => 
    api.post('/user/wearables/sync', { source, data }),
};

export const adminApi = {
  getStats: (): Promise<ApiResponse<any>> =>
    api.get('/admin/stats'),
  getUsers: (): Promise<ApiResponse<{ users: any[] }>> =>
    api.get('/admin/users'),
  getUserById: (id: string): Promise<ApiResponse<{ user: any }>> =>
    api.get(`/admin/users/${id}`),
  updateUser: (id: string, data: any): Promise<ApiResponse<{ user: any }>> =>
    api.put(`/admin/users/${id}`, data),
  deleteUser: (id: string): Promise<ApiResponse<{}>> =>
    api.delete(`/admin/users/${id}`),
  getRecipes: (): Promise<ApiResponse<{ recipes: any[] }>> =>
    api.get('/admin/recipes'),
  createRecipe: (data: any): Promise<ApiResponse<{ recipe: any }>> =>
    api.post('/admin/recipes', data),
  updateRecipe: (id: string, data: any): Promise<ApiResponse<{ recipe: any }>> =>
    api.put(`/admin/recipes/${id}`, data),
  deleteRecipe: (id: string): Promise<ApiResponse<{}>> =>
    api.delete(`/admin/recipes/${id}`),
  getResources: (): Promise<ApiResponse<{ resources: any[] }>> =>
    api.get('/admin/resources'),
  createResource: (data: any): Promise<ApiResponse<{ resource: any }>> =>
    api.post('/admin/resources', data),
  updateResource: (id: string, data: any): Promise<ApiResponse<{ resource: any }>> =>
    api.put(`/admin/resources/${id}`, data),
  deleteResource: (id: string): Promise<ApiResponse<{}>> =>
    api.delete(`/admin/resources/${id}`),
};

export const setToken = async (token: string) => {
  await setStoredToken(token);
};

export const removeToken = async () => {
  await removeStoredToken();
};

export default api;
