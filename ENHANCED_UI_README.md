# HR Super App - Enhanced UI Documentation

## 🎨 Overview

The HR Super App has been enhanced with a modern, dynamic UI featuring:
- **Reusable component library**
- **Consistent design system**
- **Feature-rich screens**
- **Smooth animations**
- **Responsive layouts**

---

## ✅ Completed Enhancements

### 1. Core UI Components

#### **Card Component** (`src/components/Card.tsx`)
Flexible card container with header and content sections.

```typescript
import {Card, CardHeader, CardContent} from '../components/Card';

<Card>
  <CardHeader title="Title" subtitle="Subtitle" />
  <CardContent>
    {/* Your content */}
  </CardContent>
</Card>
```

**Features:**
- Elevated shadow effect
- Optional onPress handler
- Customizable styling
- Header with title, subtitle, and action button

#### **Button Component** (`src/components/Button.tsx`)
Multi-variant button with loading states.

```typescript
import {Button} from '../components/Button';

<Button 
  title="Submit" 
  onPress={handleSubmit}
  variant="primary"  // primary, secondary, outline, danger, success
  size="medium"      // small, medium, large
  loading={isLoading}
  fullWidth
/>
```

**Variants:**
- `primary` - Blue background
- `secondary` - Gray background
- `outline` - Transparent with border
- `danger` - Red background
- `success` - Green background

#### **Badge Component** (`src/components/Badge.tsx`)
Status badges with color variants.

```typescript
import {Badge} from '../components/Badge';

<Badge 
  label="Approved" 
  variant="success"  // success, warning, danger, info, default
  size="medium"      // small, medium, large
/>
```

#### **Avatar Component** (`src/components/Avatar.tsx`)
User avatars with automatic initials and color generation.

```typescript
import {Avatar} from '../components/Avatar';

<Avatar 
  name="John Doe"
  imageUrl="https://..."
  size="medium"  // small, medium, large, xlarge
/>
```

**Features:**
- Automatic initials from name
- Color generated from name hash
- Image support with fallback
- Multiple sizes

#### **Input Component** (`src/components/Input.tsx`)
Form input with label, error states, and icons.

```typescript
import {Input} from '../components/Input';

<Input
  label="Email"
  placeholder="Enter email"
  value={email}
  onChangeText={setEmail}
  error={emailError}
  leftIcon={<Icon name="email" />}
  rightIcon={<Icon name="check" />}
/>
```

**Features:**
- Label and error message
- Left and right icon support
- Multiline support
- Keyboard type options

---

### 2. Enhanced Screens

#### **Home Screen** (`src/screens/HomeScreen.tsx`)

**Features:**
- Dynamic greeting based on time of day
- User profile header with avatar
- Stats overview cards (Leave Balance, Pending, Team Size, Events)
- Quick action grid (6 actions)
- Announcements feed with priority badges
- Upcoming events list
- Pull-to-refresh

**Layout:**
- Header with gradient background
- Floating stats cards
- Grid layout for quick actions
- Card-based content sections

#### **Leave Request Screen** (`src/screens/LeaveRequestScreen.tsx`)

**Features:**
- Leave balance overview (4 types)
- Leave type selection with visual buttons
- Date range picker
- Reason input (multiline)
- Recent requests history
- Status badges (Approved, Pending, Rejected)

**Form Fields:**
- Leave Type (button selection)
- Start Date
- End Date
- Reason (textarea)

#### **Expense Submit Screen** (`src/screens/ExpenseSubmitScreen.tsx`)

**Features:**
- Category selection grid (6 categories with icons)
- Amount input with currency symbol
- Date picker
- Description textarea
- Receipt upload (camera/gallery)
- Recent expenses list with status

**Categories:**
- Travel ✈️
- Meals 🍽️
- Accommodation 🏨
- Office Supplies 📎
- Transport 🚗
- Other 📋

---

## 🎨 Design System

### Color Palette

```typescript
const colors = {
  // Primary Colors
  primary: '#3B82F6',      // Blue
  success: '#10B981',      // Green
  warning: '#F59E0B',      // Amber
  danger: '#EF4444',       // Red
  info: '#06B6D4',         // Cyan
  purple: '#8B5CF6',       // Purple
  pink: '#EC4899',         // Pink
  
  // Gray Scale
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',
  
  // Background Colors
  background: '#F3F4F6',
  surface: '#FFFFFF',
  
  // Text Colors
  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
};
```

### Typography

```typescript
const typography = {
  h1: {fontSize: 32, fontWeight: 'bold', color: '#1F2937'},
  h2: {fontSize: 24, fontWeight: 'bold', color: '#1F2937'},
  h3: {fontSize: 20, fontWeight: '600', color: '#1F2937'},
  h4: {fontSize: 18, fontWeight: '600', color: '#1F2937'},
  body: {fontSize: 16, fontWeight: 'normal', color: '#374151'},
  bodySmall: {fontSize: 14, fontWeight: 'normal', color: '#6B7280'},
  caption: {fontSize: 12, fontWeight: 'normal', color: '#9CA3AF'},
};
```

### Spacing

```typescript
const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};
```

### Border Radius

```typescript
const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
};
```

### Shadows

```typescript
const shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
};
```

---

## 📱 Navigation Structure

```
App
├── Auth Stack
│   └── Login Screen
│
└── Main Stack
    ├── Bottom Tabs
    │   ├── Home Tab
    │   ├── Directory Tab
    │   ├── More Tab (Menu)
    │   └── Notifications Tab
    │
    └── Modal Screens
        ├── Profile Detail
        ├── Leave Request
        ├── Expense Submit
        ├── Timesheet (Coming Soon)
        ├── Recognition (Coming Soon)
        ├── Announcements (Coming Soon)
        ├── Performance (Coming Soon)
        ├── Assets (Coming Soon)
        ├── Surveys (Coming Soon)
        ├── Payslip (Coming Soon)
        └── Settings (Coming Soon)
```

---

## 🚀 Usage Examples

### Creating a New Screen

```typescript
import React, {useState} from 'react';
import {View, ScrollView, StyleSheet} from 'react-native';
import {Card, CardHeader, CardContent} from '../components/Card';
import {Button} from '../components/Button';
import {Input} from '../components/Input';
import {Badge} from '../components/Badge';

const MyNewScreen = ({navigation}: any) => {
  const [value, setValue] = useState('');

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Card>
          <CardHeader 
            title="My Card" 
            subtitle="Card subtitle"
            action={<Badge label="New" variant="info" />}
          />
          <CardContent>
            <Input
              label="Field Label"
              value={value}
              onChangeText={setValue}
              placeholder="Enter value"
            />
            <Button 
              title="Submit" 
              onPress={() => {}}
              fullWidth
            />
          </CardContent>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  section: {
    padding: 20,
  },
});

export default MyNewScreen;
```

---

## 📦 Dependencies

All required dependencies are already installed:

```json
{
  "@react-navigation/native": "^6.x",
  "@react-navigation/bottom-tabs": "^6.x",
  "@react-navigation/stack": "^6.x",
  "react-native-screens": "^3.x",
  "react-native-safe-area-context": "^4.x",
  "react-native-vector-icons": "^10.x",
  "axios": "^1.x",
  "@react-native-async-storage/async-storage": "^1.x"
}
```

---

## 🎯 Next Steps

1. **Use the new navigation**:
   - Replace `AppNavigator.tsx` with `EnhancedAppNavigator.tsx` in `App.tsx`

2. **Create remaining screens**:
   - Timesheet
   - Recognition
   - Announcements
   - Performance
   - Assets
   - Surveys
   - Payslip
   - Settings

3. **Connect to API**:
   - Update screens to fetch real data
   - Add error handling
   - Add loading states

4. **Add polish**:
   - Animations
   - Haptic feedback
   - Dark mode support
   - Accessibility features

---

## 📝 Best Practices

1. **Always use the component library** instead of creating custom components
2. **Follow the design system** for colors, typography, and spacing
3. **Use consistent naming** for files and components
4. **Add proper TypeScript types** for props
5. **Handle loading and error states** in all screens
6. **Test on both iOS and Android** before committing

---

**Last Updated**: October 3, 2025  
**Version**: 2.0.0

