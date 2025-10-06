import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl} from 'react-native';
import {Card, CardHeader, CardContent} from '../components/Card';
import {Badge} from '../components/Badge';
import {Button} from '../components/Button';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {performanceAPI, handleAPIError} from '../services/api';

const PerformanceScreen = ({navigation}: any) => {
  const [selectedTab, setSelectedTab] = useState('goals');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [performanceScore, setPerformanceScore] = useState<any>({});
  const [goals, setGoals] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadMetrics(), loadGoals(), loadReviews()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMetrics = async () => {
    try {
      const response = await performanceAPI.getMetrics();
      if (response.success) {
        setPerformanceScore(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading metrics:', errorData.message);
    }
  };

  const loadGoals = async () => {
    try {
      const response = await performanceAPI.getGoals();
      if (response.success) {
        setGoals(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading goals:', errorData.message);
    }
  };

  const loadReviews = async () => {
    try {
      const response = await performanceAPI.getReviews();
      if (response.success) {
        setReviews(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading reviews:', errorData.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleUpdateGoalProgress = async (goalId: string, newProgress: number) => {
    try {
      const response = await performanceAPI.updateGoalProgress(goalId, newProgress);
      if (response.success) {
        // Reload goals to get updated data
        await loadGoals();
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error updating goal progress:', errorData.message);
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'info';
      case 'at_risk':
        return 'warning';
      case 'overdue':
        return 'danger';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map(star => (
          <Icon
            key={star}
            name={star <= rating ? 'star' : star - 0.5 <= rating ? 'star-half' : 'star-border'}
            size={16}
            color="#F59E0B"
          />
        ))}
        <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Performance Score Card */}
      <View style={styles.scoreSection}>
        <Card>
          <View style={styles.scoreHeader}>
            <View>
              <Text style={styles.scoreLabel}>Overall Performance</Text>
              <View style={styles.scoreRow}>
                <Text style={styles.scoreValue}>{performanceScore.overall}</Text>
                <Text style={styles.scoreMax}>/ {performanceScore.maxScore}</Text>
                <Icon
                  name={performanceScore.trend === 'up' ? 'trending-up' : 'trending-down'}
                  size={24}
                  color={performanceScore.trend === 'up' ? '#10B981' : '#EF4444'}
                  style={styles.trendIcon}
                />
              </View>
            </View>
            <View style={styles.percentileContainer}>
              <Text style={styles.percentileValue}>{performanceScore.percentile}%</Text>
              <Text style={styles.percentileLabel}>Percentile</Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'goals' && styles.tabActive]}
          onPress={() => setSelectedTab('goals')}>
          <Text style={[styles.tabText, selectedTab === 'goals' && styles.tabTextActive]}>
            Goals
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'reviews' && styles.tabActive]}
          onPress={() => setSelectedTab('reviews')}>
          <Text style={[styles.tabText, selectedTab === 'reviews' && styles.tabTextActive]}>
            Reviews
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {selectedTab === 'goals' ? (
          <View style={styles.section}>
            {goals.map(goal => (
              <Card key={goal.id} style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <Badge label={goal.category} variant="info" size="small" />
                  <Badge label={getStatusLabel(goal.status)} variant={getStatusVariant(goal.status)} size="small" />
                </View>
                <Text style={styles.goalTitle}>{goal.title}</Text>
                <Text style={styles.goalDescription}>{goal.description}</Text>
                
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>Progress</Text>
                    <Text style={styles.progressValue}>{goal.progress}%</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, {width: `${goal.progress}%`}]} />
                  </View>
                </View>

                <View style={styles.goalFooter}>
                  <View style={styles.dueDateContainer}>
                    <Icon name="event" size={16} color="#6B7280" />
                    <Text style={styles.dueDate}>Due: {goal.dueDate}</Text>
                  </View>
                  <TouchableOpacity>
                    <Text style={styles.updateLink}>Update Progress</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
            <Button title="+ Add New Goal" variant="outline" fullWidth style={styles.addButton} onPress={function (): void {
              throw new Error('Function not implemented.');
            } } />
          </View>
        ) : (
          <View style={styles.section}>
            {reviews.map(review => (
              <Card key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View>
                    <Text style={styles.reviewPeriod}>{review.period}</Text>
                    <Text style={styles.reviewDate}>{review.date}</Text>
                  </View>
                  {renderStars(review.overallRating)}
                </View>

                <View style={styles.reviewerInfo}>
                  <Text style={styles.reviewerName}>{review.reviewer}</Text>
                  <Text style={styles.reviewerRole}>{review.role}</Text>
                </View>

                <View style={styles.categoriesSection}>
                  <Text style={styles.categoriesTitle}>Category Ratings</Text>
                  {review.categories?.map((category: any, index: number) => (
                    <View key={index} style={styles.categoryRow}>
                      <Text style={styles.categoryName}>{category.name}</Text>
                      {renderStars(category.rating)}
                    </View>
                  ))}
                </View>

                <View style={styles.feedbackSection}>
                  <Text style={styles.feedbackTitle}>Feedback</Text>
                  <Text style={styles.feedbackText}>{review.feedback}</Text>
                </View>

                <TouchableOpacity style={styles.viewDetailsButton}>
                  <Text style={styles.viewDetailsText}>View Full Review</Text>
                  <Icon name="chevron-right" size={16} color="#3B82F6" />
                </TouchableOpacity>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scoreSection: {
    padding: 16,
    paddingBottom: 0,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  scoreMax: {
    fontSize: 24,
    color: '#9CA3AF',
    marginLeft: 4,
  },
  trendIcon: {
    marginLeft: 12,
  },
  percentileContainer: {
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
  },
  percentileValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  percentileLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: '#3B82F6',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  goalCard: {
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 6,
  },
  goalDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 4,
  },
  goalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dueDate: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  updateLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  addButton: {
    marginTop: 8,
  },
  reviewCard: {
    marginBottom: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewPeriod: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  reviewDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 6,
  },
  reviewerInfo: {
    marginBottom: 16,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  reviewerRole: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  categoriesSection: {
    marginBottom: 16,
  },
  categoriesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    color: '#6B7280',
  },
  feedbackSection: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  feedbackTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  feedbackText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
    marginRight: 4,
  },
});

export default PerformanceScreen;

