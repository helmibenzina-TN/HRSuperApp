import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions, ActivityIndicator, Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Card} from '../components/Card';
import {Badge} from '../components/Badge';
import {Avatar} from '../components/Avatar';
import {dashboardAPI, announcementAPI, handleAPIError} from '../services/api';

const {width} = Dimensions.get('window');

const HomeScreen = ({navigation}: any) => {
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadUserData(), loadDashboardData(), loadAnnouncements()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) setUser(JSON.parse(userData));
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadDashboardData = async () => {
    try {
      const response = await dashboardAPI.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading dashboard stats:', errorData.message);
    }
  };

  const loadAnnouncements = async () => {
    try {
      const response = await announcementAPI.getAnnouncements({});
      if (response.success) {
        setAnnouncements(response.data.slice(0, 3));
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading announcements:', errorData.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const quickActions = [
    {id: 1, title: 'Request Leave', icon: '📅', screen: 'LeaveRequest', color: '#3B82F6'},
    {id: 2, title: 'Submit Expense', icon: '💰', screen: 'ExpenseSubmit', color: '#10B981'},
    {id: 3, title: 'Log Time', icon: '⏰', screen: 'Timesheet', color: '#F59E0B'},
    {id: 4, title: 'Give Kudos', icon: '🌟', screen: 'Recognition', color: '#EC4899'},
    {id: 5, title: 'View Payslip', icon: '💵', screen: 'Payslip', color: '#8B5CF6'},
    {id: 6, title: 'Book Asset', icon: '💻', screen: 'Assets', color: '#06B6D4'},
  ];

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>{getGreeting()}!</Text>
            <Text style={styles.name}>{user?.first_name || 'User'} {user?.last_name || ''}</Text>
            <Text style={styles.position}>{user?.position || 'Employee'} • {user?.department || 'Department'}</Text>
          </View>
          <Avatar name={`${user?.first_name || 'User'} ${user?.last_name || ''}`} imageUrl={user?.profile_picture_url} size="large" />
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, {backgroundColor: '#DBEAFE'}]}>
            <Text style={[styles.statValue, {color: '#1E40AF'}]}>{stats?.leaveBalance || 0}</Text>
            <Text style={styles.statLabel}>Days Leave</Text>
          </View>
          <View style={[styles.statCard, {backgroundColor: '#FEF3C7'}]}>
            <Text style={[styles.statValue, {color: '#92400E'}]}>{stats?.pendingApprovals || 0}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={[styles.statCard, {backgroundColor: '#D1FAE5'}]}>
            <Text style={[styles.statValue, {color: '#065F46'}]}>{stats?.teamSize || 0}</Text>
            <Text style={styles.statLabel}>Team Size</Text>
          </View>
          <View style={[styles.statCard, {backgroundColor: '#FCE7F3'}]}>
            <Text style={[styles.statValue, {color: '#9F1239'}]}>{stats?.upcomingEvents || 0}</Text>
            <Text style={styles.statLabel}>Events</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map(action => (
            <TouchableOpacity key={action.id} style={styles.actionCard} onPress={() => navigation.navigate(action.screen)} activeOpacity={0.7}>
              <View style={[styles.actionIconContainer, {backgroundColor: action.color + '20'}]}>
                <Text style={styles.actionIcon}>{action.icon}</Text>
              </View>
              <Text style={styles.actionTitle}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Announcements</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Announcements')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {announcements.map(announcement => (
          <Card key={announcement.id} style={styles.announcementCard}>
            <View style={styles.announcementHeader}>
              <Text style={styles.announcementTitle}>{announcement.title}</Text>
              <Badge label={announcement.priority} variant={announcement.priority === 'High' ? 'danger' : 'warning'} size="small" />
            </View>
            <Text style={styles.announcementContent}>{announcement.content}</Text>
            <Text style={styles.announcementDate}>{announcement.date}</Text>
          </Card>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Events</Text>
        <Card>
          <View style={styles.eventItem}>
            <View style={styles.eventIcon}><Text style={styles.eventIconText}>📅</Text></View>
            <View style={styles.eventContent}>
              <Text style={styles.eventTitle}>Team Meeting</Text>
              <Text style={styles.eventTime}>Today, 2:00 PM</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.eventItem}>
            <View style={styles.eventIcon}><Text style={styles.eventIconText}>📊</Text></View>
            <View style={styles.eventContent}>
              <Text style={styles.eventTitle}>Performance Review</Text>
              <Text style={styles.eventTime}>Tomorrow, 10:00 AM</Text>
            </View>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F3F4F6'},
  header: {backgroundColor: '#3B82F6', paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20},
  headerContent: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  headerText: {flex: 1},
  greeting: {fontSize: 14, color: '#FFFFFF', opacity: 0.9, marginBottom: 4},
  name: {fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 4},
  position: {fontSize: 14, color: '#FFFFFF', opacity: 0.8},
  statsContainer: {marginTop: -40, paddingHorizontal: 20},
  statsGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6},
  statCard: {width: (width - 52) / 2, margin: 6, padding: 16, borderRadius: 12, shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3},
  statValue: {fontSize: 28, fontWeight: 'bold', marginBottom: 4},
  statLabel: {fontSize: 12, color: '#6B7280', fontWeight: '500'},
  section: {paddingHorizontal: 20, marginTop: 24, marginBottom: 16},
  sectionHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12},
  sectionTitle: {fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 12},
  seeAll: {fontSize: 14, color: '#3B82F6', fontWeight: '500'},
  actionsGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6},
  actionCard: {width: (width - 52) / 3, margin: 6, backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12, alignItems: 'center', shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3},
  actionIconContainer: {width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 8},
  actionIcon: {fontSize: 24},
  actionTitle: {fontSize: 11, fontWeight: '500', color: '#374151', textAlign: 'center'},
  announcementCard: {marginBottom: 12},
  announcementHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8},
  announcementTitle: {flex: 1, fontSize: 16, fontWeight: '600', color: '#1F2937', marginRight: 8},
  announcementContent: {fontSize: 14, color: '#6B7280', lineHeight: 20, marginBottom: 8},
  announcementDate: {fontSize: 12, color: '#9CA3AF'},
  eventItem: {flexDirection: 'row', alignItems: 'center', paddingVertical: 12},
  eventIcon: {width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', marginRight: 12},
  eventIconText: {fontSize: 20},
  eventContent: {flex: 1},
  eventTitle: {fontSize: 15, fontWeight: '600', color: '#1F2937', marginBottom: 4},
  eventTime: {fontSize: 13, color: '#6B7280'},
  divider: {height: 1, backgroundColor: '#E5E7EB'},
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
});

export default HomeScreen;
