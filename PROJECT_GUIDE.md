# HR Super App - Project Guide

Complete guide for the HR Super App mobile application.

## Overview

This is a comprehensive employee management and engagement mobile application built with React Native. It connects to a Laravel backend API and provides features for HR operations, employee directory, leave management, and more.

## Features Implemented

### Core Features
- ✅ Authentication (Login/Logout)
- ✅ Home Dashboard with widgets
- ✅ Employee Directory
- ✅ API Integration Layer
- ⏳ Leave Request Management (Partial)
- ⏳ Notifications (Partial)

### Planned Features
- Performance Reviews
- Company Announcements
- Onboarding Workflows
- Asset Management
- Recognition/Kudos System
- Surveys
- Expense Management
- Timesheet Tracking
- Push Notifications

## Project Structure

```
HRSuperApp/
├── src/
│   ├── navigation/
│   │   └── AppNavigator.tsx      # Main navigation setup
│   ├── screens/
│   │   ├── LoginScreen.tsx       # Authentication screen
│   │   ├── HomeScreen.tsx        # Dashboard with widgets
│   │   ├── DirectoryScreen.tsx   # Employee directory (to be created)
│   │   ├── ProfileDetailScreen.tsx
│   │   └── NotificationsScreen.tsx
│   ├── services/
│   │   └── api.ts               # API client with Axios
│   ├── components/              # Reusable UI components
│   ├── utils/                   # Helper functions
│   └── types/                   # TypeScript definitions
├── android/                     # Android native code
├── ios/                        # iOS native code
├── App.tsx                     # Root component
└── package.json                # Dependencies
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Backend URL

Edit `src/services/api.ts` and update the API base URL:

```typescript
const API_BASE_URL = 'http://YOUR_BACKEND_URL:8000/api';
```

**Important**: Use the correct URL for your environment:
- iOS Simulator: `http://localhost:8000/api`
- Android Emulator: `http://10.0.2.2:8000/api`
- Physical Device: `http://YOUR_COMPUTER_IP:8000/api`

### 3. iOS Setup (macOS only)

```bash
cd ios
pod install
cd ..
```

### 4. Run the App

**Start Metro:**
```bash
npm start
```

**Run on iOS:**
```bash
npm run ios
```

**Run on Android:**
```bash
npm run android
```

## API Integration

The app uses Axios for API communication. All API calls are centralized in `src/services/api.ts`.

### Available API Methods

#### Authentication
```typescript
authAPI.login(email, password)
authAPI.logout()
authAPI.getMe()
```

#### Employees
```typescript
employeeAPI.getAll()
employeeAPI.getById(id)
employeeAPI.search(query)
```

#### Leave Requests
```typescript
leaveAPI.getMyLeaveRequests()
leaveAPI.submitLeaveRequest(data)
leaveAPI.getBalance()
leaveAPI.getPendingApprovals()
leaveAPI.updateStatus(id, status)
```

### Adding New API Endpoints

1. Add the endpoint to `src/services/api.ts`:

```typescript
export const newFeatureAPI = {
  getData: async () => {
    const response = await api.get('/new-feature');
    return response.data;
  },
};
```

2. Use it in your component:

```typescript
import { newFeatureAPI } from '../services/api';

const data = await newFeatureAPI.getData();
```

## Navigation

The app uses React Navigation with a bottom tab navigator and stack navigators.

### Navigation Structure

```
Root Stack
├── Login Screen (if not authenticated)
└── Main Tabs (if authenticated)
    ├── Home Tab
    ├── Directory Tab (Stack)
    │   ├── Directory List
    │   └── Profile Detail
    └── Notifications Tab
```

### Adding New Screens

1. Create the screen component in `src/screens/`
2. Add it to the navigator in `src/navigation/AppNavigator.tsx`
3. Navigate to it using:

```typescript
navigation.navigate('ScreenName', { params });
```

## Styling

The app uses React Native StyleSheet with a consistent design system.

### Color Palette

```typescript
const colors = {
  primary: '#007AFF',      // iOS Blue
  success: '#34C759',      // Green
  warning: '#FF9500',      // Orange
  error: '#FF3B30',        // Red
  background: '#f5f5f5',   // Light gray
  card: '#ffffff',         // White
  text: '#333333',         // Dark gray
  textSecondary: '#666666',// Medium gray
};
```

### Creating Styled Components

```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});
```

## State Management

Currently using React hooks and AsyncStorage for state management.

### Storing Data

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Save
await AsyncStorage.setItem('key', JSON.stringify(data));

// Retrieve
const data = await AsyncStorage.getItem('key');
const parsed = JSON.parse(data);

// Remove
await AsyncStorage.removeItem('key');
```

## Next Steps

### Immediate Tasks

1. **Complete Directory Screen**
   - Create DirectoryScreen.tsx
   - Implement employee list with FlatList
   - Add search functionality
   - Add profile pictures

2. **Complete Profile Detail Screen**
   - Create ProfileDetailScreen.tsx
   - Display employee information
   - Add tabs for Info, Goals, Kudos

3. **Complete Notifications Screen**
   - Create NotificationsScreen.tsx
   - Fetch notifications from API
   - Implement mark as read
   - Add deep linking

4. **Implement Leave Management**
   - Create LeaveRequestScreen.tsx
   - Form for submitting leave requests
   - List of past requests
   - Approval workflow for managers

### Future Enhancements

- Add Redux for complex state management
- Implement push notifications
- Add offline support with caching
- Implement dark mode
- Add biometric authentication
- Implement file upload for expenses
- Add camera integration for receipts
- Implement real-time updates with WebSockets

## Testing

### Running Tests

```bash
npm test
```

### Writing Tests

Create test files next to components:

```
src/
├── screens/
│   ├── HomeScreen.tsx
│   └── HomeScreen.test.tsx
```

Example test:

```typescript
import React from 'react';
import { render } from '@testing-library/react-native';
import HomeScreen from './HomeScreen';

describe('HomeScreen', () => {
  it('renders correctly', () => {
    const { getByText } = render(<HomeScreen />);
    expect(getByText('Welcome back')).toBeTruthy();
  });
});
```

## Troubleshooting

### Common Issues

**Metro Bundler not starting:**
```bash
npm start -- --reset-cache
```

**iOS build fails:**
```bash
cd ios
pod deintegrate
pod install
cd ..
```

**Android build fails:**
```bash
cd android
./gradlew clean
cd ..
```

**Clear all caches:**
```bash
watchman watch-del-all
rm -rf node_modules
npm install
```

## Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [React Navigation](https://reactnavigation.org/docs/getting-started)
- [Axios Documentation](https://axios-http.com/docs/intro)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## Support

For issues or questions, please refer to the project documentation or contact the development team.
