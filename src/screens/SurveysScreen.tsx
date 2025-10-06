import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl} from 'react-native';
import {Card, CardHeader, CardContent} from '../components/Card';
import {Badge} from '../components/Badge';
import {Button} from '../components/Button';
import {Input} from '../components/Input';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {surveyAPI, handleAPIError} from '../services/api';

const SurveysScreen = ({navigation}: any) => {
  const [selectedTab, setSelectedTab] = useState('available');
  const [selectedSurvey, setSelectedSurvey] = useState<any>(null);
  const [responses, setResponses] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [availableSurveys, setAvailableSurveys] = useState<any[]>([]);
  const [completedSurveys, setCompletedSurveys] = useState<any[]>([]);
  const [surveyQuestions, setSurveyQuestions] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadAvailableSurveys(), loadCompletedSurveys()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableSurveys = async () => {
    try {
      const response = await surveyAPI.getAvailableSurveys();
      if (response.success) {
        setAvailableSurveys(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading available surveys:', errorData.message);
    }
  };

  const loadCompletedSurveys = async () => {
    try {
      const response = await surveyAPI.getCompletedSurveys();
      if (response.success) {
        setCompletedSurveys(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading completed surveys:', errorData.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleStartSurvey = async (survey: any) => {
    try {
      // Load survey questions
      const response = await surveyAPI.getSurveyQuestions(survey.id);
      if (response.success) {
        setSurveyQuestions(response.data);
        setSelectedSurvey(survey);
        setResponses({});
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      Alert.alert('Error', errorData.message);
    }
  };

  const handleSubmitSurvey = async () => {
    Alert.alert(
      'Submit Survey',
      'Are you sure you want to submit your responses?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Submit',
          onPress: async () => {
            try {
              const responseArray = Object.keys(responses).map(questionId => ({
                question_id: questionId,
                answer: responses[questionId],
              }));

              const response = await surveyAPI.submitSurvey(selectedSurvey.id, responseArray);

              if (response.success) {
                Alert.alert('Success', 'Survey submitted successfully! Thank you for your feedback. 🎉', [
                  {text: 'OK', onPress: () => {
                    setSelectedSurvey(null);
                    setResponses({});
                    // Reload surveys to update available/completed lists
                    loadInitialData();
                  }},
                ]);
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

  const renderRatingButtons = (questionId: number) => {
    return (
      <View style={styles.ratingContainer}>
        {[1, 2, 3, 4, 5].map(rating => (
          <TouchableOpacity
            key={rating}
            style={[
              styles.ratingButton,
              responses[questionId] === rating && styles.ratingButtonActive,
            ]}
            onPress={() => setResponses({...responses, [questionId]: rating})}>
            <Text
              style={[
                styles.ratingText,
                responses[questionId] === rating && styles.ratingTextActive,
              ]}>
              {rating}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderYesNoButtons = (questionId: number) => {
    return (
      <View style={styles.yesNoContainer}>
        <TouchableOpacity
          style={[
            styles.yesNoButton,
            responses[questionId] === 'yes' && styles.yesNoButtonActive,
          ]}
          onPress={() => setResponses({...responses, [questionId]: 'yes'})}>
          <Icon name="thumb-up" size={20} color={responses[questionId] === 'yes' ? '#FFFFFF' : '#10B981'} />
          <Text
            style={[
              styles.yesNoText,
              responses[questionId] === 'yes' && styles.yesNoTextActive,
            ]}>
            Yes
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.yesNoButton,
            responses[questionId] === 'no' && styles.yesNoButtonActive,
          ]}
          onPress={() => setResponses({...responses, [questionId]: 'no'})}>
          <Icon name="thumb-down" size={20} color={responses[questionId] === 'no' ? '#FFFFFF' : '#EF4444'} />
          <Text
            style={[
              styles.yesNoText,
              responses[questionId] === 'no' && styles.yesNoTextActive,
            ]}>
            No
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (selectedSurvey) {
    return (
      <View style={styles.container}>
        <View style={styles.surveyHeader}>
          <TouchableOpacity onPress={() => setSelectedSurvey(null)} style={styles.backButton}>
            <Icon name="arrow-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          <View style={styles.surveyHeaderInfo}>
            <Text style={styles.surveyHeaderTitle}>{selectedSurvey.title}</Text>
            <Text style={styles.surveyHeaderSubtitle}>
              {surveyQuestions.length} questions • {selectedSurvey.estimatedTime}
            </Text>
          </View>
        </View>

        <ScrollView style={styles.questionsContainer}>
          {surveyQuestions.map((question: any, index: number) => (
            <Card key={question.id} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionNumber}>Question {index + 1}</Text>
                {question.required && <Badge label="Required" variant="danger" size="small" />}
              </View>
              <Text style={styles.questionText}>{question.question}</Text>

              {question.type === 'rating' && renderRatingButtons(question.id)}
              {question.type === 'yes_no' && renderYesNoButtons(question.id)}
              {question.type === 'text' && (
                <Input
                  placeholder="Type your answer here..."
                  value={responses[question.id] || ''}
                  onChangeText={(text) => setResponses({...responses, [question.id]: text})}
                  multiline
                  numberOfLines={4}
                  style={styles.textInput}
                />
              )}
            </Card>
          ))}

          <View style={styles.submitSection}>
            <Button title="Submit Survey" onPress={handleSubmitSurvey} fullWidth />
            <Button
              title="Save as Draft"
              variant="outline"
              onPress={() => Alert.alert('Draft Saved', 'Your responses have been saved')}
              fullWidth
              style={styles.draftButton}
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'available' && styles.tabActive]}
          onPress={() => setSelectedTab('available')}>
          <Text style={[styles.tabText, selectedTab === 'available' && styles.tabTextActive]}>
            Available
          </Text>
          <Badge label={availableSurveys.length.toString()} variant="warning" size="small" style={styles.tabBadge} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'completed' && styles.tabActive]}
          onPress={() => setSelectedTab('completed')}>
          <Text style={[styles.tabText, selectedTab === 'completed' && styles.tabTextActive]}>
            Completed
          </Text>
          <Badge label={completedSurveys.length.toString()} variant="success" size="small" style={styles.tabBadge} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {selectedTab === 'available' ? (
          <View style={styles.section}>
            {availableSurveys.map(survey => (
              <Card key={survey.id} style={styles.surveyCard}>
                <View style={styles.cardHeader}>
                  <View style={[styles.surveyIcon, {backgroundColor: survey.color + '20'}]}>
                    <Icon name={survey.icon} size={32} color={survey.color} />
                  </View>
                  {survey.priority === 'high' && (
                    <Badge label="High Priority" variant="danger" size="small" />
                  )}
                </View>

                <Text style={styles.surveyTitle}>{survey.title}</Text>
                <Text style={styles.surveyDescription}>{survey.description}</Text>

                <View style={styles.surveyMeta}>
                  <View style={styles.metaItem}>
                    <Icon name="help-outline" size={16} color="#6B7280" />
                    <Text style={styles.metaText}>{survey.questions} questions</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Icon name="schedule" size={16} color="#6B7280" />
                    <Text style={styles.metaText}>{survey.estimatedTime}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Icon name="event" size={16} color="#6B7280" />
                    <Text style={styles.metaText}>Due {survey.dueDate}</Text>
                  </View>
                </View>

                <Button
                  title="Start Survey"
                  variant="primary"
                  fullWidth
                  onPress={() => handleStartSurvey(survey)}
                />
              </Card>
            ))}
          </View>
        ) : (
          <View style={styles.section}>
            {completedSurveys.map(survey => (
              <Card key={survey.id} style={styles.surveyCard}>
                <View style={styles.completedHeader}>
                  <View style={[styles.surveyIcon, {backgroundColor: survey.color + '20'}]}>
                    <Icon name={survey.icon} size={32} color={survey.color} />
                  </View>
                  <Icon name="check-circle" size={24} color="#10B981" />
                </View>

                <Text style={styles.surveyTitle}>{survey.title}</Text>
                <Text style={styles.completedDate}>Completed on {survey.completedDate}</Text>

                <Button
                  title="View Responses"
                  variant="outline"
                  fullWidth
                  onPress={() => Alert.alert('View Responses', 'Your survey responses would be displayed here')}
                />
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
    flexDirection: 'row',
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: '#3B82F6',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginRight: 6,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabBadge: {
    marginLeft: 4,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  surveyCard: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  surveyIcon: {
    width: 60,
    height: 60,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surveyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  surveyDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  surveyMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  completedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  completedDate: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 16,
  },
  surveyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    marginRight: 12,
  },
  surveyHeaderInfo: {
    flex: 1,
  },
  surveyHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  surveyHeaderSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  questionsContainer: {
    flex: 1,
    padding: 16,
  },
  questionCard: {
    marginBottom: 16,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionNumber: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
    textTransform: 'uppercase',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 16,
    lineHeight: 24,
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ratingButton: {
    flex: 1,
    aspectRatio: 1,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingButtonActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#3B82F6',
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
  },
  ratingTextActive: {
    color: '#FFFFFF',
  },
  yesNoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  yesNoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  yesNoButtonActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#3B82F6',
  },
  yesNoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginLeft: 8,
  },
  yesNoTextActive: {
    color: '#FFFFFF',
  },
  textInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitSection: {
    marginTop: 8,
    marginBottom: 32,
  },
  draftButton: {
    marginTop: 12,
  },
});

export default SurveysScreen;

