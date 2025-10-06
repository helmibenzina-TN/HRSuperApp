import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, RefreshControl} from 'react-native';
import {Input} from '../components/Input';
import {Button} from '../components/Button';
import {Card} from '../components/Card';
import {Badge} from '../components/Badge';
import {expenseAPI, handleAPIError} from '../services/api';

const ExpenseSubmitScreen = ({navigation}: any) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [categories, setCategories] = useState<any[]>([]);
  const [recentExpenses, setRecentExpenses] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadCategories(), loadRecentExpenses()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await expenseAPI.getCategories();
      if (response.success) {
        setCategories(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading categories:', errorData.message);
    }
  };

  const loadRecentExpenses = async () => {
    try {
      const response = await expenseAPI.getMyExpenses();
      if (response.success) {
        setRecentExpenses(response.data.slice(0, 3)); // Show only recent 3
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading recent expenses:', errorData.message);
    }
  };

  const handleSubmit = async () => {
    if (!amount || !category || !date || !description) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const response = await expenseAPI.submitExpense({
        category,
        amount: parseFloat(amount),
        date,
        description,
        receipt_url: receipt, // File will be handled by the API
      });

      if (response.success) {
        Alert.alert('Success', 'Expense submitted successfully! 🎉', [
          {text: 'OK', onPress: () => {
            // Reset form
            setAmount('');
            setCategory('');
            setDescription('');
            setReceipt(null);
            // Reload recent expenses
            loadRecentExpenses();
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

  const handleReceiptUpload = () => {
    Alert.alert('Upload Receipt', 'Choose an option', [
      {text: 'Take Photo', onPress: () => console.log('Camera')},
      {text: 'Choose from Gallery', onPress: () => console.log('Gallery')},
      {text: 'Cancel', style: 'cancel'},
    ]);
  };

  const getStatusVariant = (status: string) => {
    return status === 'Approved' ? 'success' : status === 'Pending' ? 'warning' : 'danger';
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>New Expense</Text>
        <Card>
          <Input
            label="Amount *"
            placeholder="0.00"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            leftIcon={<Text style={styles.currencyIcon}>$</Text>}
          />

          <Text style={styles.label}>Category *</Text>
          <View style={styles.categoryGrid}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryCard,
                  category === cat.id && {borderColor: cat.color, borderWidth: 2},
                ]}
                onPress={() => setCategory(cat.id)}>
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
                <Text style={styles.categoryLabel}>{cat.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="Date *"
            placeholder="YYYY-MM-DD"
            value={date}
            onChangeText={setDate}
          />

          <Input
            label="Description *"
            placeholder="Enter expense description"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />

          <Text style={styles.label}>Receipt</Text>
          <TouchableOpacity style={styles.uploadButton} onPress={handleReceiptUpload}>
            {receipt ? (
              <View style={styles.receiptPreview}>
                <Image source={{uri: receipt}} style={styles.receiptImage} />
                <Text style={styles.receiptText}>Receipt uploaded</Text>
              </View>
            ) : (
              <View style={styles.uploadContent}>
                <Text style={styles.uploadIcon}>📷</Text>
                <Text style={styles.uploadText}>Upload Receipt</Text>
                <Text style={styles.uploadSubtext}>Take photo or choose from gallery</Text>
              </View>
            )}
          </TouchableOpacity>

          <Button title="Submit Expense" onPress={handleSubmit} loading={loading} fullWidth />
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Expenses</Text>
        {recentExpenses.map(expense => (
          <Card key={expense.id} style={styles.expenseCard}>
            <View style={styles.expenseHeader}>
              <View style={styles.expenseInfo}>
                <Text style={styles.expenseCategory}>{expense.category}</Text>
                <Text style={styles.expenseDate}>{expense.date}</Text>
              </View>
              <View style={styles.expenseRight}>
                <Text style={styles.expenseAmount}>${expense.amount.toFixed(2)}</Text>
                <Badge label={expense.status} variant={getStatusVariant(expense.status)} size="small" />
              </View>
            </View>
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
  label: {fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 12},
  currencyIcon: {fontSize: 16, color: '#6B7280', fontWeight: '600'},
  categoryGrid: {flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16, marginHorizontal: -4},
  categoryCard: {width: '31%', margin: '1%', backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB'},
  categoryIcon: {fontSize: 28, marginBottom: 4},
  categoryLabel: {fontSize: 11, color: '#6B7280', textAlign: 'center', fontWeight: '500'},
  textArea: {height: 100, textAlignVertical: 'top'},
  uploadButton: {backgroundColor: '#F9FAFB', borderWidth: 2, borderColor: '#E5E7EB', borderStyle: 'dashed', borderRadius: 12, padding: 24, marginBottom: 16, alignItems: 'center'},
  uploadContent: {alignItems: 'center'},
  uploadIcon: {fontSize: 48, marginBottom: 8},
  uploadText: {fontSize: 16, fontWeight: '600', color: '#374151', marginBottom: 4},
  uploadSubtext: {fontSize: 13, color: '#9CA3AF'},
  receiptPreview: {alignItems: 'center'},
  receiptImage: {width: 100, height: 100, borderRadius: 8, marginBottom: 8},
  receiptText: {fontSize: 14, color: '#10B981', fontWeight: '500'},
  expenseCard: {marginBottom: 12},
  expenseHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  expenseInfo: {flex: 1},
  expenseCategory: {fontSize: 16, fontWeight: '600', color: '#1F2937', marginBottom: 4},
  expenseDate: {fontSize: 13, color: '#6B7280'},
  expenseRight: {alignItems: 'flex-end'},
  expenseAmount: {fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 4},
});

export default ExpenseSubmitScreen;

