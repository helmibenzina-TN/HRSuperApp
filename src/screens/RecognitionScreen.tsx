import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl} from 'react-native';
import {Input} from '../components/Input';
import {Button} from '../components/Button';
import {Card, CardHeader, CardContent} from '../components/Card';
import {Badge} from '../components/Badge';
import {Avatar} from '../components/Avatar';
import {recognitionAPI, employeeAPI, handleAPIError} from '../services/api';

const RecognitionScreen = ({navigation}: any) => {
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [employees, setEmployees] = useState<any[]>([]);
  const [recognitionTypes, setRecognitionTypes] = useState<any[]>([]);
  const [recentRecognitions, setRecentRecognitions] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadEmployees(), loadRecognitionTypes(), loadRecentRecognitions()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      const response = await employeeAPI.getAll();
      if (response.success) {
        setEmployees(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading employees:', errorData.message);
    }
  };

  const loadRecognitionTypes = async () => {
    try {
      const response = await recognitionAPI.getTypes();
      if (response.success) {
        setRecognitionTypes(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading recognition types:', errorData.message);
    }
  };

  const loadRecentRecognitions = async () => {
    try {
      const response = await recognitionAPI.getRecognitions();
      if (response.success) {
        setRecentRecognitions(response.data.slice(0, 5)); // Show recent 5
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading recent recognitions:', errorData.message);
    }
  };

  const handleSubmit = async () => {
    if (!selectedEmployee || !selectedType || !message) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const response = await recognitionAPI.sendRecognition({
        recipient_id: selectedEmployee,
        type: selectedType,
        message,
        public: true,
      });

      if (response.success) {
        Alert.alert('Success', 'Recognition sent successfully! 🎉', [
          {
            text: 'OK',
            onPress: () => {
              setSelectedEmployee('');
              setSelectedType('');
              setMessage('');
              // Reload recent recognitions
              loadRecentRecognitions();
            },
          },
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

  const selectedEmployeeData = employees.find(emp => emp.id === selectedEmployee);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Give Recognition Form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Give Recognition</Text>
        <Card>
          <Text style={styles.label}>Select Employee *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.employeeScroll}>
            {employees.map(employee => (
              <TouchableOpacity
                key={employee.id}
                style={[
                  styles.employeeCard,
                  selectedEmployee === employee.id && styles.employeeCardActive,
                ]}
                onPress={() => setSelectedEmployee(employee.id)}>
                <Avatar name={employee.name} size="medium" />
                <Text style={styles.employeeName} numberOfLines={1}>
                  {employee.name.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {selectedEmployeeData && (
            <View style={styles.selectedEmployee}>
              <Text style={styles.selectedLabel}>Recognizing:</Text>
              <View style={styles.selectedInfo}>
                <Avatar name={selectedEmployeeData.name} size="small" />
                <View style={styles.selectedDetails}>
                  <Text style={styles.selectedName}>{selectedEmployeeData.name}</Text>
                  <Text style={styles.selectedPosition}>{selectedEmployeeData.position}</Text>
                </View>
              </View>
            </View>
          )}

          <Text style={styles.label}>Recognition Type *</Text>
          <View style={styles.typeGrid}>
            {recognitionTypes.map(type => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.typeButton,
                  selectedType === type.id && {
                    backgroundColor: type.color + '20',
                    borderColor: type.color,
                  },
                ]}
                onPress={() => setSelectedType(type.id)}>
                <Text style={styles.typeIcon}>{type.icon}</Text>
                <Text
                  style={[
                    styles.typeLabel,
                    selectedType === type.id && {color: type.color, fontWeight: '600'},
                  ]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="Message *"
            placeholder="Write a message to recognize their contribution..."
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={5}
            style={styles.textArea}
          />

          <Button title="Send Recognition 🎉" onPress={handleSubmit} loading={loading} fullWidth />
        </Card>
      </View>

      {/* Recent Recognitions Feed */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Recognitions</Text>
        {recentRecognitions.map(recognition => (
          <Card key={recognition.id} style={styles.recognitionCard}>
            <View style={styles.recognitionHeader}>
              <Avatar name={recognition.to} size="medium" />
              <View style={styles.recognitionInfo}>
                <View style={styles.recognitionTop}>
                  <Text style={styles.recognitionFrom}>{recognition.from}</Text>
                  <Text style={styles.recognitionArrow}> → </Text>
                  <Text style={styles.recognitionTo}>{recognition.to}</Text>
                </View>
                <View style={styles.recognitionBadge}>
                  <Text style={styles.recognitionIcon}>{recognition.icon}</Text>
                  <Text style={styles.recognitionType}>{recognition.type}</Text>
                </View>
              </View>
            </View>
            <Text style={styles.recognitionMessage}>{recognition.message}</Text>
            <View style={styles.recognitionFooter}>
              <Text style={styles.recognitionDate}>{recognition.date}</Text>
              <View style={styles.recognitionLikes}>
                <Text style={styles.likeIcon}>❤️</Text>
                <Text style={styles.likeCount}>{recognition.likes}</Text>
              </View>
            </View>
          </Card>
        ))}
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
    paddingBottom: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
    marginTop: 12,
  },
  employeeScroll: {
    marginBottom: 16,
  },
  employeeCard: {
    alignItems: 'center',
    padding: 12,
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    width: 80,
  },
  employeeCardActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  employeeName: {
    fontSize: 12,
    color: '#374151',
    marginTop: 8,
    textAlign: 'center',
  },
  selectedEmployee: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  selectedLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  selectedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedDetails: {
    marginLeft: 12,
    flex: 1,
  },
  selectedName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  selectedPosition: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
    marginBottom: 12,
  },
  typeButton: {
    width: '31.33%',
    margin: 4,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  typeIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  typeLabel: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  recognitionCard: {
    marginBottom: 12,
  },
  recognitionHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  recognitionInfo: {
    marginLeft: 12,
    flex: 1,
  },
  recognitionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  recognitionFrom: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  recognitionArrow: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  recognitionTo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  recognitionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recognitionIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  recognitionType: {
    fontSize: 12,
    color: '#6B7280',
  },
  recognitionMessage: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 12,
  },
  recognitionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  recognitionDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  recognitionLikes: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  likeCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
});

export default RecognitionScreen;

