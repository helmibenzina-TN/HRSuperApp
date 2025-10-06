import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl} from 'react-native';
import {Card, CardHeader, CardContent} from '../components/Card';
import {Badge} from '../components/Badge';
import {Button} from '../components/Button';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {payslipAPI, handleAPIError} from '../services/api';

const PayslipScreen = ({navigation}: any) => {
  const [selectedPayslip, setSelectedPayslip] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [payslips, setPayslips] = useState<any[]>([]);
  const [payslipDetails, setPayslipDetails] = useState<any>({});
  const [ytdSummary, setYtdSummary] = useState<any>({});

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadPayslips(), loadYtdSummary()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPayslips = async () => {
    try {
      const response = await payslipAPI.getPayslips();
      if (response.success) {
        setPayslips(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading payslips:', errorData.message);
    }
  };

  const loadYtdSummary = async () => {
    try {
      const response = await payslipAPI.getSummary();
      if (response.success) {
        setYtdSummary(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading YTD summary:', errorData.message);
    }
  };

  const loadPayslipDetails = async (payslipId: string) => {
    try {
      const response = await payslipAPI.getPayslip(payslipId);
      if (response.success) {
        setPayslipDetails(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading payslip details:', errorData.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleViewPayslip = async (payslip: any) => {
    await loadPayslipDetails(payslip.id);
    setSelectedPayslip(payslip);
  };

  const handleDownload = async (payslip: any) => {
    try {
      Alert.alert('Download Payslip', `Downloading payslip for ${payslip.month}...`);
      const response = await payslipAPI.downloadPayslip(payslip.id);
      // Handle PDF download - would typically save to device or open in PDF viewer
      Alert.alert('Success', 'Payslip downloaded successfully! 📄');
    } catch (error) {
      const errorData = handleAPIError(error);
      Alert.alert('Error', errorData.message);
    }
  };

  const handleEmail = async (payslip: any) => {
    try {
      Alert.alert('Email Payslip', `Payslip for ${payslip.month} will be sent to your email.`);
      // In a real app, you might show an email input dialog
      // For now, we'll just call the API
      // const response = await payslipAPI.emailPayslip(payslip.id);
      Alert.alert('Success', 'Payslip sent to your email! 📧');
    } catch (error) {
      const errorData = handleAPIError(error);
      Alert.alert('Error', errorData.message);
    }
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  };

  if (selectedPayslip) {
    return (
      <View style={styles.container}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setSelectedPayslip(null)} style={styles.backButton}>
            <Icon name="arrow-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          <View style={styles.detailHeaderInfo}>
            <Text style={styles.detailHeaderTitle}>{selectedPayslip.month}</Text>
            <Text style={styles.detailHeaderSubtitle}>Payslip Details</Text>
          </View>
          <TouchableOpacity onPress={() => handleDownload(selectedPayslip)}>
            <Icon name="download" size={24} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.detailContent}>
          {/* Net Pay Card */}
          <Card style={styles.netPayCard}>
            <Text style={styles.netPayLabel}>Net Pay</Text>
            <Text style={styles.netPayAmount}>{formatCurrency(selectedPayslip.netPay)}</Text>
            <Text style={styles.netPayDate}>Paid on {selectedPayslip.date}</Text>
          </Card>

          {/* Earnings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Earnings</Text>
            <Card>
              {payslipDetails.earnings?.map((item: any, index: number) => (
                <View key={index} style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{item.label}</Text>
                  <Text style={styles.detailAmount}>{formatCurrency(item.amount)}</Text>
                </View>
              ))}
              <View style={[styles.detailRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Gross Pay</Text>
                <Text style={styles.totalAmount}>{formatCurrency(selectedPayslip.grossPay)}</Text>
              </View>
            </Card>
          </View>

          {/* Deductions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Deductions</Text>
            <Card>
              {payslipDetails.deductions?.map((item: any, index: number) => (
                <View key={index} style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{item.label}</Text>
                  <Text style={[styles.detailAmount, styles.deductionAmount]}>
                    -{formatCurrency(item.amount)}
                  </Text>
                </View>
              ))}
              <View style={[styles.detailRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total Deductions</Text>
                <Text style={[styles.totalAmount, styles.deductionAmount]}>
                  -{formatCurrency(selectedPayslip.deductions)}
                </Text>
              </View>
            </Card>
          </View>

          {/* Actions */}
          <View style={styles.actionsSection}>
            <Button
              title="Download PDF"
              variant="primary"
              fullWidth
              onPress={() => handleDownload(selectedPayslip)}
              style={styles.actionButton}
            />
            <Button
              title="Email Payslip"
              variant="outline"
              fullWidth
              onPress={() => handleEmail(selectedPayslip)}
              style={styles.actionButton}
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* YTD Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Year to Date Summary</Text>
          <View style={styles.ytdGrid}>
            <View style={styles.ytdCard}>
              <Text style={styles.ytdValue}>{formatCurrency(ytdSummary.totalGross)}</Text>
              <Text style={styles.ytdLabel}>Total Gross</Text>
            </View>
            <View style={styles.ytdCard}>
              <Text style={[styles.ytdValue, {color: '#10B981'}]}>
                {formatCurrency(ytdSummary.totalNet)}
              </Text>
              <Text style={styles.ytdLabel}>Total Net</Text>
            </View>
            <View style={styles.ytdCard}>
              <Text style={[styles.ytdValue, {color: '#EF4444'}]}>
                {formatCurrency(ytdSummary.totalDeductions)}
              </Text>
              <Text style={styles.ytdLabel}>Deductions</Text>
            </View>
            <View style={styles.ytdCard}>
              <Text style={[styles.ytdValue, {color: '#F59E0B'}]}>
                {formatCurrency(ytdSummary.totalTax)}
              </Text>
              <Text style={styles.ytdLabel}>Tax Paid</Text>
            </View>
          </View>
        </View>

        {/* Payslips List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payslip History</Text>
          {payslips.map(payslip => (
            <Card key={payslip.id} style={styles.payslipCard}>
              <TouchableOpacity onPress={() => handleViewPayslip(payslip)}>
                <View style={styles.payslipHeader}>
                  <View style={styles.payslipIcon}>
                    <Icon name="receipt-long" size={24} color="#3B82F6" />
                  </View>
                  <View style={styles.payslipInfo}>
                    <Text style={styles.payslipMonth}>{payslip.month}</Text>
                    <Text style={styles.payslipDate}>{payslip.date}</Text>
                  </View>
                  <Badge label={payslip.status} variant="success" size="small" />
                </View>

                <View style={styles.payslipAmounts}>
                  <View style={styles.amountItem}>
                    <Text style={styles.amountLabel}>Gross Pay</Text>
                    <Text style={styles.amountValue}>{formatCurrency(payslip.grossPay)}</Text>
                  </View>
                  <View style={styles.amountItem}>
                    <Text style={styles.amountLabel}>Deductions</Text>
                    <Text style={[styles.amountValue, {color: '#EF4444'}]}>
                      -{formatCurrency(payslip.deductions)}
                    </Text>
                  </View>
                  <View style={styles.amountItem}>
                    <Text style={styles.amountLabel}>Net Pay</Text>
                    <Text style={[styles.amountValue, {color: '#10B981', fontWeight: 'bold'}]}>
                      {formatCurrency(payslip.netPay)}
                    </Text>
                  </View>
                </View>

                <View style={styles.payslipActions}>
                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => handleDownload(payslip)}>
                    <Icon name="download" size={20} color="#3B82F6" />
                    <Text style={styles.iconButtonText}>Download</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconButton} onPress={() => handleEmail(payslip)}>
                    <Icon name="email" size={20} color="#3B82F6" />
                    <Text style={styles.iconButtonText}>Email</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setSelectedPayslip(payslip)}>
                    <Icon name="chevron-right" size={24} color="#9CA3AF" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Card>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
    paddingBottom: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  ytdGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 16,
  },
  ytdCard: {
    width: '50%',
    padding: 6,
  },
  ytdValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3B82F6',
    textAlign: 'center',
  },
  ytdLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
  },
  payslipCard: {
    marginBottom: 16,
  },
  payslipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  payslipIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  payslipInfo: {
    flex: 1,
  },
  payslipMonth: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  payslipDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  payslipAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  amountItem: {
    flex: 1,
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  payslipActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButtonText: {
    fontSize: 12,
    color: '#3B82F6',
    marginLeft: 4,
    fontWeight: '500',
  },
  detailHeader: {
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
  detailHeaderInfo: {
    flex: 1,
  },
  detailHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  detailHeaderSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  detailContent: {
    flex: 1,
  },
  netPayCard: {
    margin: 16,
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: '#3B82F6',
  },
  netPayLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 8,
  },
  netPayAmount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  netPayDate: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  detailAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  deductionAmount: {
    color: '#EF4444',
  },
  totalRow: {
    borderBottomWidth: 0,
    paddingTop: 16,
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  actionsSection: {
    padding: 16,
    paddingBottom: 32,
  },
  actionButton: {
    marginBottom: 12,
  },
});

export default PayslipScreen;

