import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import {NavigationContainer} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Screens
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import DirectoryScreen from '../screens/DirectoryScreen';
import ProfileDetailScreen from '../screens/ProfileDetailScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import LeaveRequestScreen from '../screens/LeaveRequestScreen';
import ExpenseSubmitScreen from '../screens/ExpenseSubmitScreen';
import TimesheetScreen from '../screens/TimesheetScreen';
import RecognitionScreen from '../screens/RecognitionScreen';
import AnnouncementsScreen from '../screens/AnnouncementsScreen';
import PerformanceScreen from '../screens/PerformanceScreen';
import AssetsScreen from '../screens/AssetsScreen';
import SurveysScreen from '../screens/SurveysScreen';
import PayslipScreen from '../screens/PayslipScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Bottom Tab Navigator
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          let iconName = 'home';

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Directory') {
            iconName = 'people';
          } else if (route.name === 'More') {
            iconName = 'apps';
          } else if (route.name === 'Notifications') {
            iconName = 'notifications';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: '#3B82F6',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '600',
        },
      })}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Home',
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Directory"
        component={DirectoryScreen}
        options={{
          title: 'Directory',
        }}
      />
      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{
          title: 'More',
        }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          title: 'Notifications',
          tabBarBadge: 3,
        }}
      />
    </Tab.Navigator>
  );
};

// More Screen (Menu)
const MoreScreen = ({navigation}: any) => {
  const menuItems = [
    {id: 1, title: 'Request Leave', icon: 'event-available', screen: 'LeaveRequest', color: '#3B82F6'},
    {id: 2, title: 'Submit Expense', icon: 'receipt', screen: 'ExpenseSubmit', color: '#10B981'},
    {id: 3, title: 'Log Timesheet', icon: 'access-time', screen: 'Timesheet', color: '#F59E0B'},
    {id: 4, title: 'Give Recognition', icon: 'thumb-up', screen: 'Recognition', color: '#EC4899'},
    {id: 5, title: 'Announcements', icon: 'campaign', screen: 'Announcements', color: '#8B5CF6'},
    {id: 6, title: 'Performance', icon: 'assessment', screen: 'Performance', color: '#06B6D4'},
    {id: 7, title: 'Company Assets', icon: 'devices', screen: 'Assets', color: '#F59E0B'},
    {id: 8, title: 'Surveys', icon: 'poll', screen: 'Surveys', color: '#10B981'},
    {id: 9, title: 'Payslips', icon: 'account-balance-wallet', screen: 'Payslip', color: '#3B82F6'},
    {id: 10, title: 'Settings', icon: 'settings', screen: 'Settings', color: '#6B7280'},
  ];

  return (
    <ScrollView style={{flex: 1, backgroundColor: '#F3F4F6'}}>
      <View style={{padding: 20}}>
        {menuItems.map(item => (
          <TouchableOpacity
            key={item.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              padding: 16,
              borderRadius: 12,
              marginBottom: 12,
              shadowColor: '#000',
              shadowOffset: {width: 0, height: 2},
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={() => navigation.navigate(item.screen)}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: item.color + '20',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 16,
              }}>
              <Icon name={item.icon} size={24} color={item.color} />
            </View>
            <Text style={{flex: 1, fontSize: 16, fontWeight: '500', color: '#1F2937'}}>
              {item.title}
            </Text>
            <Icon name="chevron-right" size={24} color="#9CA3AF" />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

// Main Stack Navigator
const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#3B82F6',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: '600',
          },
        }}>
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="ProfileDetail"
          component={ProfileDetailScreen}
          options={{title: 'Employee Profile'}}
        />
        <Stack.Screen
          name="LeaveRequest"
          component={LeaveRequestScreen}
          options={{title: 'Leave Request'}}
        />
        <Stack.Screen
          name="ExpenseSubmit"
          component={ExpenseSubmitScreen}
          options={{title: 'Submit Expense'}}
        />
        {/* Additional Feature Screens */}
        <Stack.Screen
          name="Timesheet"
          component={TimesheetScreen}
          options={{title: 'Timesheet'}}
        />
        <Stack.Screen
          name="Recognition"
          component={RecognitionScreen}
          options={{title: 'Recognition'}}
        />
        <Stack.Screen
          name="Announcements"
          component={AnnouncementsScreen}
          options={{title: 'Announcements'}}
        />
        <Stack.Screen
          name="Performance"
          component={PerformanceScreen}
          options={{title: 'Performance'}}
        />
        <Stack.Screen
          name="Assets"
          component={AssetsScreen}
          options={{title: 'Company Assets'}}
        />
        <Stack.Screen
          name="Surveys"
          component={SurveysScreen}
          options={{title: 'Surveys'}}
        />
        <Stack.Screen
          name="Payslip"
          component={PayslipScreen}
          options={{title: 'Payslips'}}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{title: 'Settings'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// Import missing components
import {View, Text, ScrollView, TouchableOpacity} from 'react-native';

export default AppNavigator;

