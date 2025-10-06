import { Platform, Alert, Linking } from 'react-native';
import PushNotification, { Importance } from 'react-native-push-notification';
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import { notificationAPI } from './api';

export interface NotificationData {
  id: string;
  title: string;
  message: string;
  type?: string;
  data?: any;
}

export class PushNotificationService {
  private static instance: PushNotificationService;
  private deviceToken: string | null = null;
  private isInitialized = false;

  static getInstance(): PushNotificationService {
    if (!PushNotificationService.instance) {
      PushNotificationService.instance = new PushNotificationService();
    }
    return PushNotificationService.instance;
  }

  /**
   * Initialize push notifications
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Configure push notifications
      PushNotification.configure({
        // Called when token is generated (iOS and Android)
        onRegister: (token) => {
          console.log('Push notification token:', token);
          this.deviceToken = token.token;
          this.registerDeviceToken(token.token);
        },

        // Called when a remote notification is received
        onNotification: (notification) => {
          console.log('Push notification received:', notification);
          this.handleNotification(notification);

          // Required on iOS only
          if (Platform.OS === 'ios') {
            notification.finish(PushNotificationIOS.FetchResult.NoData);
          }
        },

        // Called when a remote notification is received while app is in foreground
        onAction: (notification) => {
          console.log('Push notification action:', notification);
          this.handleNotificationAction(notification);
        },

        // Should the initial notification be popped automatically
        popInitialNotification: true,

        // Permissions
        permissions: {
          alert: true,
          badge: true,
          sound: true,
        },

        // Should registration happen automatically on app startup
        requestPermissions: Platform.OS === 'ios',
      });

      // Create notification channels for Android
      if (Platform.OS === 'android') {
        this.createNotificationChannels();
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize push notifications:', error);
    }
  }

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        const permissions = await PushNotificationIOS.requestPermissions({
          alert: true,
          badge: true,
          sound: true,
        });
        return permissions.alert || permissions.badge || permissions.sound;
      } else {
        // Android permissions are handled automatically
        return true;
      }
    } catch (error) {
      console.error('Failed to request notification permissions:', error);
      return false;
    }
  }

  /**
   * Check if notifications are enabled
   */
  async checkPermissions(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        return new Promise((resolve) => {
          PushNotificationIOS.checkPermissions((permissions) => {
            resolve(permissions.alert || permissions.badge || permissions.sound);
          });
        });
      } else {
        // For Android, assume permissions are granted if service is initialized
        return this.isInitialized;
      }
    } catch (error) {
      console.error('Failed to check notification permissions:', error);
      return false;
    }
  }

  /**
   * Show local notification
   */
  showLocalNotification(data: NotificationData): void {
    PushNotification.localNotification({
      id: data.id,
      title: data.title,
      message: data.message,
      playSound: true,
      soundName: 'default',
      actions: ['View'],
      userInfo: data.data,
      channelId: this.getChannelId(data.type),
    });
  }

  /**
   * Schedule local notification
   */
  scheduleLocalNotification(data: NotificationData, date: Date): void {
    PushNotification.localNotificationSchedule({
      id: data.id,
      title: data.title,
      message: data.message,
      date,
      playSound: true,
      soundName: 'default',
      actions: ['View'],
      userInfo: data.data,
      channelId: this.getChannelId(data.type),
    });
  }

  /**
   * Cancel notification
   */
  cancelNotification(id: string): void {
    PushNotification.cancelLocalNotifications({ id });
  }

  /**
   * Cancel all notifications
   */
  cancelAllNotifications(): void {
    PushNotification.cancelAllLocalNotifications();
  }

  /**
   * Get badge count (iOS only)
   */
  getBadgeCount(): Promise<number> {
    return new Promise((resolve) => {
      if (Platform.OS === 'ios') {
        PushNotificationIOS.getApplicationIconBadgeNumber(resolve);
      } else {
        resolve(0);
      }
    });
  }

  /**
   * Set badge count (iOS only)
   */
  setBadgeCount(count: number): void {
    if (Platform.OS === 'ios') {
      PushNotificationIOS.setApplicationIconBadgeNumber(count);
    }
  }

  /**
   * Open notification settings
   */
  openSettings(): void {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      PushNotification.openSettings();
    }
  }

  /**
   * Register device token with backend
   */
  private async registerDeviceToken(token: string): Promise<void> {
    try {
      await notificationAPI.registerDevice({
        device_token: token,
        platform: Platform.OS,
        app_version: '1.0.0', // Get from app config
      });
    } catch (error) {
      console.error('Failed to register device token:', error);
    }
  }

  /**
   * Handle incoming notification
   */
  private handleNotification(notification: any): void {
    // Handle notification based on type
    const { type, data } = notification.data || {};
    
    switch (type) {
      case 'leave_approved':
      case 'leave_rejected':
        // Navigate to leave requests screen
        break;
      case 'expense_approved':
      case 'expense_rejected':
        // Navigate to expenses screen
        break;
      case 'recognition_received':
        // Navigate to recognition screen
        break;
      case 'announcement':
        // Navigate to announcements screen
        break;
      default:
        // Default handling
        break;
    }
  }

  /**
   * Handle notification action
   */
  private handleNotificationAction(notification: any): void {
    const { action } = notification;
    
    if (action === 'View') {
      this.handleNotification(notification);
    }
  }

  /**
   * Create notification channels for Android
   */
  private createNotificationChannels(): void {
    const channels = [
      {
        channelId: 'default',
        channelName: 'Default',
        channelDescription: 'Default notifications',
        importance: Importance.HIGH,
      },
      {
        channelId: 'urgent',
        channelName: 'Urgent',
        channelDescription: 'Urgent notifications',
        importance: Importance.HIGH,
      },
      {
        channelId: 'info',
        channelName: 'Information',
        channelDescription: 'Information notifications',
        importance: Importance.DEFAULT,
      },
    ];

    channels.forEach(channel => {
      PushNotification.createChannel(channel, () => {});
    });
  }

  /**
   * Get channel ID based on notification type
   */
  private getChannelId(type?: string): string {
    switch (type) {
      case 'urgent':
      case 'leave_rejected':
      case 'expense_rejected':
        return 'urgent';
      case 'info':
      case 'announcement':
        return 'info';
      default:
        return 'default';
    }
  }
}

// Export singleton instance
export const pushNotificationService = PushNotificationService.getInstance();
