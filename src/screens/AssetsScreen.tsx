import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl} from 'react-native';
import {Card, CardHeader, CardContent} from '../components/Card';
import {Badge} from '../components/Badge';
import {Button} from '../components/Button';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {assetAPI, handleAPIError} from '../services/api';

const AssetsScreen = ({navigation}: any) => {
  const [selectedTab, setSelectedTab] = useState('my_assets');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [myAssets, setMyAssets] = useState<any[]>([]);
  const [availableAssets, setAvailableAssets] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadMyAssets(), loadAvailableAssets()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyAssets = async () => {
    try {
      const response = await assetAPI.getMyAssets();
      if (response.success) {
        setMyAssets(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading my assets:', errorData.message);
    }
  };

  const loadAvailableAssets = async () => {
    try {
      const response = await assetAPI.getAvailable();
      if (response.success) {
        setAvailableAssets(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading available assets:', errorData.message);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleRequestAsset = async (asset: any) => {
    Alert.alert(
      'Request Asset',
      `Would you like to request ${asset.name}?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Request',
          onPress: async () => {
            try {
              const response = await assetAPI.requestAsset({
                asset_id: asset.id,
                justification: 'Needed for work',
                urgency: 'normal',
                needed_date: new Date().toISOString().split('T')[0],
              });

              if (response.success) {
                Alert.alert('Success', 'Asset request submitted successfully! 🎉');
                // Reload available assets
                await loadAvailableAssets();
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

  const handleReturnAsset = async (asset: any) => {
    Alert.alert(
      'Return Asset',
      `Are you sure you want to return ${asset.name}?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Return',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await assetAPI.returnAsset(asset.id, 'good', 'Returning as no longer needed');

              if (response.success) {
                Alert.alert('Success', 'Asset return request submitted! 📦');
                // Reload my assets
                await loadMyAssets();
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

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'my_assets' && styles.tabActive]}
          onPress={() => setSelectedTab('my_assets')}>
          <Text style={[styles.tabText, selectedTab === 'my_assets' && styles.tabTextActive]}>
            My Assets
          </Text>
          <Badge label={myAssets.length.toString()} variant="info" size="small" style={styles.tabBadge} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'available' && styles.tabActive]}
          onPress={() => setSelectedTab('available')}>
          <Text style={[styles.tabText, selectedTab === 'available' && styles.tabTextActive]}>
            Available
          </Text>
          <Badge label={availableAssets.length.toString()} variant="success" size="small" style={styles.tabBadge} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {selectedTab === 'my_assets' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Assets Assigned to You</Text>
            {myAssets.map(asset => (
              <Card key={asset.id} style={styles.assetCard}>
                <View style={styles.assetHeader}>
                  <View style={[styles.assetIcon, {backgroundColor: asset.color + '20'}]}>
                    <Icon name={asset.icon} size={32} color={asset.color} />
                  </View>
                  <View style={styles.assetInfo}>
                    <Text style={styles.assetName}>{asset.name}</Text>
                    <Text style={styles.assetCategory}>{asset.category}</Text>
                  </View>
                  <Badge label={asset.condition} variant="success" size="small" />
                </View>

                <View style={styles.assetDetails}>
                  <View style={styles.detailRow}>
                    <Icon name="qr-code" size={16} color="#6B7280" />
                    <Text style={styles.detailLabel}>Asset ID:</Text>
                    <Text style={styles.detailValue}>{asset.assetId}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="confirmation-number" size={16} color="#6B7280" />
                    <Text style={styles.detailLabel}>Serial:</Text>
                    <Text style={styles.detailValue}>{asset.serialNumber}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="event" size={16} color="#6B7280" />
                    <Text style={styles.detailLabel}>Assigned:</Text>
                    <Text style={styles.detailValue}>{asset.assignedDate}</Text>
                  </View>
                </View>

                <View style={styles.assetActions}>
                  <Button
                    title="Report Issue"
                    variant="outline"
                    size="small"
                    onPress={() => Alert.alert('Report Issue', 'Issue reporting form would open here')}
                    style={styles.actionButton}
                  />
                  <Button
                    title="Return Asset"
                    variant="danger"
                    size="small"
                    onPress={() => handleReturnAsset(asset)}
                    style={styles.actionButton}
                  />
                </View>
              </Card>
            ))}
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available for Request</Text>
            {availableAssets.map(asset => (
              <Card key={asset.id} style={styles.assetCard}>
                <View style={styles.assetHeader}>
                  <View style={[styles.assetIcon, {backgroundColor: asset.color + '20'}]}>
                    <Icon name={asset.icon} size={32} color={asset.color} />
                  </View>
                  <View style={styles.assetInfo}>
                    <Text style={styles.assetName}>{asset.name}</Text>
                    <Text style={styles.assetCategory}>{asset.category}</Text>
                  </View>
                  <View style={styles.quantityBadge}>
                    <Text style={styles.quantityText}>{asset.quantity} available</Text>
                  </View>
                </View>

                <Text style={styles.assetDescription}>{asset.description}</Text>

                <View style={styles.assetDetails}>
                  <View style={styles.detailRow}>
                    <Icon name="qr-code" size={16} color="#6B7280" />
                    <Text style={styles.detailLabel}>Asset ID:</Text>
                    <Text style={styles.detailValue}>{asset.assetId}</Text>
                  </View>
                </View>

                <Button
                  title="Request Asset"
                  variant="primary"
                  fullWidth
                  onPress={() => handleRequestAsset(asset)}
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  assetCard: {
    marginBottom: 16,
  },
  assetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  assetIcon: {
    width: 60,
    height: 60,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  assetInfo: {
    flex: 1,
  },
  assetName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  assetCategory: {
    fontSize: 14,
    color: '#6B7280',
  },
  assetDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  assetDetails: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 8,
    marginRight: 4,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  assetActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  quantityBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  quantityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
  },
});

export default AssetsScreen;

