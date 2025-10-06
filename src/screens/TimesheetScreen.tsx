import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, RefreshControl} from 'react-native';
import {Input} from '../components/Input';
import {Button} from '../components/Button';
import {Card, CardHeader, CardContent} from '../components/Card';
import {Badge} from '../components/Badge';
import {timesheetAPI, handleAPIError} from '../services/api';

const TimesheetScreen = ({navigation}: any) => {
  const [selectedProject, setSelectedProject] = useState('');
  const [date, setDate] = useState('');
  const [hours, setHours] = useState('');
  const [description, setDescription] = useState('');

  const [projects, setProjects] = useState<any[]>([]);
  const [recentEntries, setRecentEntries] = useState<any[]>([]);
  const [weekSummary, setWeekSummary] = useState<any>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadInitialData();
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadProjects(), loadTimesheets(), loadWeekSummary()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const response = await timesheetAPI.getProjects();
      if (response.success) {
        setProjects(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading projects:', errorData.message);
    }
  };

  const loadTimesheets = async () => {
    try {
      const endDate = new Date().toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const response = await timesheetAPI.getMyTimesheets(startDate, endDate);
      if (response.success) {
        setRecentEntries(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading timesheets:', errorData.message);
    }
  };

  const loadWeekSummary = async () => {
    try {
      const today = new Date();
      const dayOfWeek = today.getDay();
      const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const monday = new Date(today.setDate(diff));
      const weekStart = monday.toISOString().split('T')[0];
      const response = await timesheetAPI.getWeekSummary(weekStart);
      if (response.success) {
        setWeekSummary(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading week summary:', errorData.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleSubmit = async () => {
    if (!selectedProject || !date || !hours || !description) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const hoursNum = parseFloat(hours);
    if (isNaN(hoursNum) || hoursNum <= 0 || hoursNum > 24) {
      Alert.alert('Error', 'Please enter valid hours (0-24)');
      return;
    }

    setSubmitting(true);
    try {
      const response = await timesheetAPI.submitTimesheet({
        project_id: selectedProject,
        date: date,
        hours: hoursNum,
        description: description,
      });

      if (response.success) {
        Alert.alert('Success', 'Timesheet entry logged successfully! ✅');
        setSelectedProject('');
        setDate('');
        setHours('');
        setDescription('');
        await loadTimesheets();
        await loadWeekSummary();
      } else {
        Alert.alert('Error', response.message || 'Failed to submit timesheet');
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      Alert.alert('Error', errorData.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'danger';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading timesheet data...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Week Summary */}
      {weekSummary && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{weekSummary.totalHours}</Text>
              <Text style={styles.summaryLabel}>Total Hours</Text>
            </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, {color: '#10B981'}]}>{weekSummary.billableHours}</Text>
            <Text style={styles.summaryLabel}>Billable</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, {color: '#F59E0B'}]}>{weekSummary.nonBillableHours}</Text>
            <Text style={styles.summaryLabel}>Non-Billable</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryValue, {color: '#6B7280'}]}>{weekSummary.target}</Text>
            <Text style={styles.summaryLabel}>Target</Text>
          </View>
        </View>
        </View>
      )}

      {/* Log Time Form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Log Time</Text>
        <Card>
          <Text style={styles.label}>Project *</Text>
          <View style={styles.projectGrid}>
            {projects.map(project => (
              <TouchableOpacity
                key={project.id}
                style={[
                  styles.projectButton,
                  selectedProject === project.id && {
                    backgroundColor: project.color + '20',
                    borderColor: project.color,
                  },
                ]}
                onPress={() => setSelectedProject(project.id)}>
                <View style={[styles.projectDot, {backgroundColor: project.color}]} />
                <View style={styles.projectInfo}>
                  <Text style={[styles.projectName, selectedProject === project.id && {color: project.color}]}>
                    {project.name}
                  </Text>
                  <Text style={styles.projectCode}>{project.code}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="Date *"
            placeholder="YYYY-MM-DD"
            value={date}
            onChangeText={setDate}
            keyboardType="numeric"
          />
          <Input
            label="Hours *"
            placeholder="e.g., 8 or 7.5"
            value={hours}
            onChangeText={setHours}
            keyboardType="decimal-pad"
          />
          <Input
            label="Description *"
            placeholder="What did you work on?"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />

          <Button title={submitting ? "Submitting..." : "Log Time"} onPress={handleSubmit} loading={submitting} fullWidth />
        </Card>
      </View>

      {/* Recent Entries */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Entries</Text>
        {recentEntries.map(entry => (
          <Card key={entry.id} style={styles.entryCard}>
            <View style={styles.entryHeader}>
              <View style={styles.entryLeft}>
                <Text style={styles.entryProject}>{entry.project}</Text>
                <Text style={styles.entryDate}>{entry.date}</Text>
              </View>
              <View style={styles.entryRight}>
                <Text style={styles.entryHours}>{entry.hours}h</Text>
                <Badge label={entry.status} variant={getStatusBadge(entry.status)} size="small" />
              </View>
            </View>
            <Text style={styles.entryDescription}>{entry.description}</Text>
          </Card>
        ))}
        {recentEntries.length === 0 && (
          <Text style={styles.emptyText}>No recent entries</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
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
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  summaryCard: {
    width: '50%',
    padding: 6,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3B82F6',
    textAlign: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  projectGrid: {
    marginBottom: 12,
  },
  projectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  projectDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  projectCode: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  entryCard: {
    marginBottom: 12,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  entryLeft: {
    flex: 1,
  },
  entryRight: {
    alignItems: 'flex-end',
  },
  entryProject: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  entryDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  entryHours: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3B82F6',
    marginBottom: 4,
  },
  entryDescription: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 14,
    paddingVertical: 20,
  },
});

export default TimesheetScreen;
