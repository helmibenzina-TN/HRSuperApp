import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl} from 'react-native';
import {Input} from '../components/Input';
import {Button} from '../components/Button';
import {Card} from '../components/Card';
import {Badge} from '../components/Badge';
import {leaveAPI, handleAPIError} from '../services/api';

const LeaveRequestScreen = ({navigation}: any) => {
  const [leaveType, setLeaveType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [recentRequests, setRecentRequests] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadLeaveBalance(), loadRecentRequests()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLeaveBalance = async () => {
    try {
      const response = await leaveAPI.getBalance();
      if (response.success) {
        setLeaveTypes(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading leave balance:', errorData.message);
    }
  };

  const loadRecentRequests = async () => {
    try {
      const response = await leaveAPI.getMyLeaveRequests();
      if (response.success) {
        setRecentRequests(response.data.slice(0, 5)); // Show recent 5
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading recent requests:', errorData.message);
    }
  };

  const handleSubmit = async () => {
    if (!leaveType || !startDate || !endDate || !reason) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const response = await leaveAPI.submitLeaveRequest({
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        reason,
      });

      if (response.success) {
        Alert.alert('Success', 'Leave request submitted successfully! 🎉', [
          {text: 'OK', onPress: () => {
            // Reset form
            setLeaveType('');
            setStartDate('');
            setEndDate('');
            setReason('');
            // Reload recent requests
            loadRecentRequests();
            navigation.goBack();
          }},
        ]);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      Alert.alert('Error', errorData.message);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Pending':
        return 'warning';
      case 'Rejected':
        return 'danger';
      default:
        return 'default';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Leave Balance</Text>
        <View style={styles.balanceGrid}>
          {leaveTypes.map(type => (
            <View key={type.id} style={styles.balanceCard}>
              <Text style={styles.balanceValue}>{type.balance}</Text>
              <Text style={styles.balanceLabel}>{type.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>New Leave Request</Text>
        <Card>
          <Text style={styles.label}>Leave Type *</Text>
          <View style={styles.typeGrid}>
            {leaveTypes.map(type => (
              <TouchableOpacity
                key={type.id}
                style={[styles.typeButton, leaveType === type.id && styles.typeButtonActive]}
                onPress={() => setLeaveType(type.id)}>
                <Text style={[styles.typeButtonText, leaveType === type.id && styles.typeButtonTextActive]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Input label="Start Date *" placeholder="YYYY-MM-DD" value={startDate} onChangeText={setStartDate} />
          <Input label="End Date *" placeholder="YYYY-MM-DD" value={endDate} onChangeText={setEndDate} />
          <Input label="Reason *" placeholder="Enter reason for leave" value={reason} onChangeText={setReason} multiline numberOfLines={4} style={styles.textArea} />

          <Button title="Submit Request" onPress={handleSubmit} loading={loading} fullWidth />
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Requests</Text>
        {recentRequests.map(request => (
          <Card key={request.id} style={styles.requestCard}>
            <View style={styles.requestHeader}>
              <View style={styles.requestInfo}>
                <Text style={styles.requestType}>{request.type}</Text>
                <Text style={styles.requestDates}>{request.dates}</Text>
              </View>
              <Badge label={request.status} variant={getStatusVariant(request.status)} />
            </View>
            <Text style={styles.requestDays}>{request.days} day{request.days > 1 ? 's' : ''}</Text>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F3F4F6'},
  section: {padding: 20},
  sectionTitle: {fontSize: 18, fontWeight: '600', color: '#1F2937', marginBottom: 16},
  balanceGrid: {flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6},
  balanceCard: {width: '48%', margin: '1%', backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3},
  balanceValue: {fontSize: 32, fontWeight: 'bold', color: '#3B82F6', marginBottom: 4},
  balanceLabel: {fontSize: 14, color: '#6B7280', textAlign: 'center'},
  label: {fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 12},
  typeGrid: {flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16, marginHorizontal: -4},
  typeButton: {margin: 4, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF'},
  typeButtonActive: {backgroundColor: '#3B82F6', borderColor: '#3B82F6'},
  typeButtonText: {fontSize: 14, color: '#6B7280', fontWeight: '500'},
  typeButtonTextActive: {color: '#FFFFFF'},
  textArea: {height: 100, textAlignVertical: 'top'},
  requestCard: {marginBottom: 12},
  requestHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8},
  requestInfo: {flex: 1},
  requestType: {fontSize: 16, fontWeight: '600', color: '#1F2937', marginBottom: 4},
  requestDates: {fontSize: 14, color: '#6B7280'},
  requestDays: {fontSize: 13, color: '#9CA3AF'},
});

export default LeaveRequestScreen;

