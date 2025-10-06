import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, RefreshControl} from 'react-native';
import {Card} from '../components/Card';
import {Avatar} from '../components/Avatar';
import {Button} from '../components/Button';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {settingsAPI, handleAPIError} from '../services/api';

const SettingsScreen = ({navigation}: any) => {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [leaveAlerts, setLeaveAlerts] = useState(true);
  const [expenseAlerts, setExpenseAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [biometricAuth, setBiometricAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [user, setUser] = useState<any>({});
  const [settings, setSettings] = useState<any>({});

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await loadSettings();
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      const [profileResponse, preferencesResponse] = await Promise.all([
        settingsAPI.getMyProfile(),
        settingsAPI.getPreferences()
      ]);

      if (profileResponse.success) {
        setUser(profileResponse.data);
      }

      if (preferencesResponse.success) {
        const prefs = preferencesResponse.data;
        setSettings(prefs);

        // Update notification preferences
        setPushNotifications(prefs.push_notifications ?? true);
        setEmailNotifications(prefs.email_notifications ?? true);
        setLeaveAlerts(prefs.leave_alerts ?? true);
        setExpenseAlerts(prefs.expense_alerts ?? true);
        setDarkMode(prefs.dark_mode ?? false);
        setBiometricAuth(prefs.biometric_auth ?? false);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading settings:', errorData.message);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('authToken');
              await AsyncStorage.removeItem('user');
              navigation.replace('Login');
            } catch (error) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ],
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const updatePreferences = async (newPrefs: any) => {
    try {
      const response = await settingsAPI.updatePreferences(newPrefs);
      if (response.success) {
        setSettings((prev: any) => ({ ...prev, ...newPrefs }));
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      Alert.alert('Error', errorData.message);
    }
  };

  const handleChangePassword = () => {
    Alert.alert('Change Password', 'Password change form would open here');
    // In a real app, this would navigate to a password change screen
    // navigation.navigate('ChangePassword');
  };

  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Profile editing form would open here');
    // In a real app, this would navigate to a profile edit screen
    // navigation.navigate('EditProfile');
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data. Continue?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          onPress: async () => {
            try {
              const response = await settingsAPI.clearCache();
              if (response.success) {
                Alert.alert('Success', 'Cache cleared successfully! 🗑️');
              }
            } catch (error) {
              const errorData = handleAPIError(error);
              Alert.alert('Error', errorData.message);
            }
          },
        },
      ],
    );
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    showArrow = true,
    rightComponent,
  }: any) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress && !rightComponent}>
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>
          <Icon name={icon} size={24} color="#3B82F6" />
        </View>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightComponent || (showArrow && <Icon name="chevron-right" size={24} color="#9CA3AF" />)}
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Profile Section */}
      <Card style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <Avatar name={user.name} size="xlarge" />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user.name}</Text>
            <Text style={styles.profilePosition}>{user.position}</Text>
            <Text style={styles.profileDepartment}>{user.department}</Text>
            <Text style={styles.profileEmail}>{user.email}</Text>
          </View>
        </View>
        <Button
          title="Edit Profile"
          variant="outline"
          fullWidth
          onPress={handleEditProfile}
          style={styles.editButton}
        />
      </Card>

      {/* Account Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <Card>
          <SettingItem
            icon="lock"
            title="Change Password"
            subtitle="Update your password"
            onPress={handleChangePassword}
          />
          <SettingItem
            icon="fingerprint"
            title="Biometric Authentication"
            subtitle="Use fingerprint or face ID"
            rightComponent={
              <Switch
                value={biometricAuth}
                onValueChange={(value) => {
                  setBiometricAuth(value);
                  updatePreferences({ biometric_auth: value });
                }}
                trackColor={{false: '#D1D5DB', true: '#93C5FD'}}
                thumbColor={biometricAuth ? '#3B82F6' : '#F3F4F6'}
              />
            }
          />
          <SettingItem
            icon="language"
            title="Language"
            subtitle="English"
            onPress={() => Alert.alert('Language', 'Language selection would open here')}
          />
        </Card>
      </View>

      {/* Notifications */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <Card>
          <SettingItem
            icon="notifications"
            title="Push Notifications"
            subtitle="Receive push notifications"
            rightComponent={
              <Switch
                value={pushNotifications}
                onValueChange={(value) => {
                  setPushNotifications(value);
                  updatePreferences({ push_notifications: value });
                }}
                trackColor={{false: '#D1D5DB', true: '#93C5FD'}}
                thumbColor={pushNotifications ? '#3B82F6' : '#F3F4F6'}
              />
            }
          />
          <SettingItem
            icon="email"
            title="Email Notifications"
            subtitle="Receive email updates"
            rightComponent={
              <Switch
                value={emailNotifications}
                onValueChange={(value) => {
                  setEmailNotifications(value);
                  updatePreferences({ email_notifications: value });
                }}
                trackColor={{false: '#D1D5DB', true: '#93C5FD'}}
                thumbColor={emailNotifications ? '#3B82F6' : '#F3F4F6'}
              />
            }
          />
          <SettingItem
            icon="event-available"
            title="Leave Alerts"
            subtitle="Notifications for leave requests"
            rightComponent={
              <Switch
                value={leaveAlerts}
                onValueChange={(value) => {
                  setLeaveAlerts(value);
                  updatePreferences({ leave_alerts: value });
                }}
                trackColor={{false: '#D1D5DB', true: '#93C5FD'}}
                thumbColor={leaveAlerts ? '#3B82F6' : '#F3F4F6'}
              />
            }
          />
          <SettingItem
            icon="receipt"
            title="Expense Alerts"
            subtitle="Notifications for expense updates"
            rightComponent={
              <Switch
                value={expenseAlerts}
                onValueChange={(value) => {
                  setExpenseAlerts(value);
                  updatePreferences({ expense_alerts: value });
                }}
                trackColor={{false: '#D1D5DB', true: '#93C5FD'}}
                thumbColor={expenseAlerts ? '#3B82F6' : '#F3F4F6'}
              />
            }
          />
        </Card>
      </View>

      {/* Appearance */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appearance</Text>
        <Card>
          <SettingItem
            icon="dark-mode"
            title="Dark Mode"
            subtitle="Enable dark theme"
            rightComponent={
              <Switch
                value={darkMode}
                onValueChange={(value) => {
                  setDarkMode(value);
                  updatePreferences({ dark_mode: value });
                }}
                trackColor={{false: '#D1D5DB', true: '#93C5FD'}}
                thumbColor={darkMode ? '#3B82F6' : '#F3F4F6'}
              />
            }
          />
        </Card>
      </View>

      {/* Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        <Card>
          <SettingItem
            icon="help"
            title="Help Center"
            subtitle="Get help and support"
            onPress={() => Alert.alert('Help Center', 'Help center would open here')}
          />
          <SettingItem
            icon="feedback"
            title="Send Feedback"
            subtitle="Share your thoughts"
            onPress={() => Alert.alert('Feedback', 'Feedback form would open here')}
          />
          <SettingItem
            icon="bug-report"
            title="Report a Bug"
            subtitle="Help us improve"
            onPress={() => Alert.alert('Report Bug', 'Bug report form would open here')}
          />
        </Card>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Card>
          <SettingItem
            icon="info"
            title="App Version"
            subtitle="2.0.0"
            showArrow={false}
          />
          <SettingItem
            icon="description"
            title="Terms of Service"
            onPress={() => Alert.alert('Terms of Service', 'Terms would be displayed here')}
          />
          <SettingItem
            icon="privacy-tip"
            title="Privacy Policy"
            onPress={() => Alert.alert('Privacy Policy', 'Privacy policy would be displayed here')}
          />
          <SettingItem
            icon="delete-sweep"
            title="Clear Cache"
            subtitle="Free up storage space"
            onPress={handleClearCache}
          />
        </Card>
      </View>

      {/* Logout Button */}
      <View style={styles.section}>
        <Button
          title="Logout"
          variant="danger"
          fullWidth
          onPress={handleLogout}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>HR Super App v2.0.0</Text>
        <Text style={styles.footerText}>© 2025 Your Company. All rights reserved.</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  profileCard: {
    margin: 16,
    alignItems: 'center',
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  profileInfo: {
    alignItems: 'center',
    marginTop: 16,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  profilePosition: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
    marginBottom: 2,
  },
  profileDepartment: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  profileEmail: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  editButton: {
    marginTop: 8,
  },
  section: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
});

export default SettingsScreen;

