import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure base URL - update this to your backend URL
// Use 10.0.2.2 for Android emulator to access host machine's localhost
const API_BASE_URL = 'http://10.0.2.2:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, logout user
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Authentication
export const authAPI = {
  login: async (email: string, password: string) => {
    console.log('API call to:', `${API_BASE_URL}/auth/login`);
    console.log('Request data:', { email, password });
    const response = await api.post('/auth/login', { email, password });
    console.log('API response:', response.data);
    return response.data;
  },
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Employees
export const employeeAPI = {
  getAll: async () => {
    const response = await api.get('/employees');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  },
  search: async (query: string) => {
    const response = await api.get('/employees/search', { params: { query } });
    return response.data;
  },
};

// Leave Requests
export const leaveAPI = {
  getMyLeaveRequests: async () => {
    const response = await api.get('/leave/me');
    return response.data;
  },
  submitLeaveRequest: async (data: {
    leave_type: string;
    start_date: string;
    end_date: string;
    reason: string;
  }) => {
    const response = await api.post('/leave/me', data);
    return response.data;
  },
  getBalance: async () => {
    const response = await api.get('/leave/balance');
    return response.data;
  },
  getPendingApprovals: async () => {
    const response = await api.get('/team/leave');
    return response.data;
  },
  updateStatus: async (id: string, status: 'Approved' | 'Rejected') => {
    const response = await api.put(`/team/leave/${id}`, { status });
    return response.data;
  },
};

// Expenses
export const expenseAPI = {
  getMyExpenses: async (status?: string, startDate?: string, endDate?: string) => {
    const response = await api.get('/expenses/me', {
      params: { status, start_date: startDate, end_date: endDate },
    });
    return response.data;
  },
  submitExpense: async (data: {
    category: string;
    amount: number;
    date: string;
    description: string;
    receipt_url?: string;
  }) => {
    const response = await api.post('/expenses/me', data);
    return response.data;
  },
  getCategories: async () => {
    const response = await api.get('/expenses/categories');
    return response.data;
  },
  getPendingApprovals: async () => {
    const response = await api.get('/expenses/pending');
    return response.data;
  },
  updateStatus: async (id: string, status: string, comment?: string) => {
    const response = await api.put(`/expenses/${id}/status`, { status, comment });
    return response.data;
  },
};

// Timesheet
export const timesheetAPI = {
  getMyTimesheets: async (startDate?: string, endDate?: string) => {
    const response = await api.get('/timesheets/me', {
      params: { start_date: startDate, end_date: endDate },
    });
    return response.data;
  },
  submitTimesheet: async (data: {
    project_id: string;
    date: string;
    hours: number;
    description: string;
  }) => {
    const response = await api.post('/timesheets/me', data);
    return response.data;
  },
  getProjects: async () => {
    const response = await api.get('/timesheets/projects');
    return response.data;
  },
  getWeekSummary: async (weekStart: string) => {
    const response = await api.get('/timesheets/summary', {
      params: { week_start: weekStart },
    });
    return response.data;
  },
};

// Recognition
export const recognitionAPI = {
  getRecognitions: async (limit?: number) => {
    const response = await api.get('/recognitions', { params: { limit } });
    return response.data;
  },
  sendRecognition: async (data: {
    recipient_id: string;
    type: string;
    message: string;
    public?: boolean;
  }) => {
    const response = await api.post('/recognitions', data);
    return response.data;
  },
  getMyRecognitions: async () => {
    const response = await api.get('/recognitions/me');
    return response.data;
  },
  likeRecognition: async (id: string) => {
    const response = await api.post(`/recognitions/${id}/like`);
    return response.data;
  },
  getTypes: async () => {
    const response = await api.get('/recognitions/types');
    return response.data;
  },
};

// Announcements
export const announcementAPI = {
  getAnnouncements: async (params?: {
    search?: string;
    category?: string;
    priority?: string;
  }) => {
    const response = await api.get('/announcements', { params });
    return response.data;
  },
  getAnnouncementById: async (id: string) => {
    const response = await api.get(`/announcements/${id}`);
    return response.data;
  },
  markAsRead: async (id: string) => {
    const response = await api.post(`/announcements/${id}/read`);
    return response.data;
  },
  getCategories: async () => {
    const response = await api.get('/announcements/categories');
    return response.data;
  },
};

// Performance (old duplicate - removed)

// Assets (old duplicate - removed)

// Surveys
export const surveyAPI = {
  getAvailableSurveys: async () => {
    const response = await api.get('/surveys/available');
    return response.data;
  },
  getCompletedSurveys: async () => {
    const response = await api.get('/surveys/completed');
    return response.data;
  },
  getSurveyQuestions: async (surveyId: string) => {
    const response = await api.get(`/surveys/${surveyId}/questions`);
    return response.data;
  },
  submitSurvey: async (surveyId: string, responses: any[]) => {
    const response = await api.post(`/surveys/${surveyId}/submit`, { responses });
    return response.data;
  },
  saveDraft: async (surveyId: string, responses: any[]) => {
    const response = await api.post(`/surveys/${surveyId}/draft`, { responses });
    return response.data;
  },
  getMyResponses: async (surveyId: string) => {
    const response = await api.get(`/surveys/${surveyId}/responses/me`);
    return response.data;
  },
};

// Payslips (old duplicate - removed)

// Notifications (old duplicate - removed)

// Settings
export const settingsAPI = {
  getMyProfile: async () => {
    const response = await api.get('/settings/profile');
    return response.data;
  },
  updateProfile: async (data: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    email?: string;
  }) => {
    const response = await api.put('/settings/profile', data);
    return response.data;
  },
  changePassword: async (data: {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
  }) => {
    const response = await api.put('/settings/password', data);
    return response.data;
  },
  getPreferences: async () => {
    const response = await api.get('/settings/preferences');
    return response.data;
  },
  updatePreferences: async (preferences: {
    push_notifications?: boolean;
    email_notifications?: boolean;
    leave_alerts?: boolean;
    expense_alerts?: boolean;
    dark_mode?: boolean;
    language?: string;
  }) => {
    const response = await api.put('/settings/preferences', preferences);
    return response.data;
  },
  clearCache: async () => {
    await AsyncStorage.clear();
    return { success: true, message: 'Cache cleared successfully' };
  },
  getSettings: async () => {
    const response = await api.get('/settings');
    return response.data;
  },
  updatePrivacy: async (privacy: any) => {
    const response = await api.put('/settings/privacy', privacy);
    return response.data;
  },
  getAppInfo: async () => {
    const response = await api.get('/settings/app-info');
    return response.data;
  },
  exportData: async () => {
    const response = await api.post('/settings/export-data');
    return response.data;
  },
};

// Performance
export const performanceAPI = {
  getGoals: async (status?: string) => {
    const response = await api.get('/performance/goals', { params: { status } });
    return response.data;
  },
  createGoal: async (data: {
    title: string;
    description: string;
    target_date: string;
    category: string;
    priority: string;
  }) => {
    const response = await api.post('/performance/goals', data);
    return response.data;
  },
  updateGoalProgress: async (id: string, progress: number, notes?: string) => {
    const response = await api.put(`/performance/goals/${id}/progress`, { progress, notes });
    return response.data;
  },
  getReviews: async (status?: string) => {
    const response = await api.get('/performance/reviews', { params: { status } });
    return response.data;
  },
  getMetrics: async () => {
    const response = await api.get('/performance/metrics');
    return response.data;
  },
};

// Assets
export const assetAPI = {
  getMyAssets: async (category?: string) => {
    const response = await api.get('/assets/me', { params: { category } });
    return response.data;
  },
  getAvailable: async (category?: string, search?: string) => {
    const response = await api.get('/assets/available', { params: { category, search } });
    return response.data;
  },
  requestAsset: async (data: {
    asset_id: string;
    justification: string;
    urgency: string;
    needed_date: string;
  }) => {
    const response = await api.post('/assets/request', data);
    return response.data;
  },
  getRequests: async (status?: string) => {
    const response = await api.get('/assets/requests', { params: { status } });
    return response.data;
  },
  returnAsset: async (id: string, condition: string, notes?: string) => {
    const response = await api.post(`/assets/${id}/return`, { condition, notes });
    return response.data;
  },
  getCategories: async () => {
    const response = await api.get('/assets/categories');
    return response.data;
  },
};

// Notifications
export const notificationAPI = {
  getNotifications: async (unreadOnly?: boolean, limit?: number, offset?: number) => {
    const response = await api.get('/notifications', {
      params: { unread_only: unreadOnly, limit, offset }
    });
    return response.data;
  },
  markAsRead: async (id: string) => {
    const response = await api.post(`/notifications/${id}/read`);
    return response.data;
  },
  markAllAsRead: async () => {
    const response = await api.post('/notifications/read-all');
    return response.data;
  },
  deleteNotification: async (id: string) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },
  getSettings: async () => {
    const response = await api.get('/notifications/settings');
    return response.data;
  },
  updateSettings: async (settings: any) => {
    const response = await api.put('/notifications/settings', settings);
    return response.data;
  },
};



// Payslips
export const payslipAPI = {
  getPayslips: async (year?: string, limit?: number) => {
    const response = await api.get('/payslips', { params: { year, limit } });
    return response.data;
  },
  getPayslip: async (id: string) => {
    const response = await api.get(`/payslips/${id}`);
    return response.data;
  },
  downloadPayslip: async (id: string) => {
    const response = await api.get(`/payslips/${id}/download`, { responseType: 'blob' });
    return response.data;
  },
  getSummary: async (year?: string) => {
    const response = await api.get('/payslips/summary', { params: { year } });
    return response.data;
  },
};

// Dashboard/Home
export const dashboardAPI = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },
  getRecentActivity: async (limit?: number) => {
    const response = await api.get('/dashboard/activity', { params: { limit } });
    return response.data;
  },
  getUpcomingEvents: async (limit?: number) => {
    const response = await api.get('/dashboard/events', { params: { limit } });
    return response.data;
  },
  getQuickActions: async () => {
    const response = await api.get('/dashboard/quick-actions');
    return response.data;
  },
  getTeamOverview: async () => {
    const response = await api.get('/dashboard/team-overview');
    return response.data;
  },
};

// Helper function for error handling
export const handleAPIError = (error: any) => {
  if (error.response) {
    // Server responded with error
    return {
      success: false,
      message: error.response.data?.message || 'An error occurred',
      errors: error.response.data?.errors || {},
      status: error.response.status,
    };
  } else if (error.request) {
    // Request made but no response
    return {
      success: false,
      message: 'Network error. Please check your connection.',
      errors: {},
      status: 0,
    };
  } else {
    // Something else happened
    return {
      success: false,
      message: error.message || 'An unexpected error occurred',
      errors: {},
      status: 0,
    };
  }
};

export default api;
