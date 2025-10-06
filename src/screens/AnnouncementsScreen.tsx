import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, RefreshControl} from 'react-native';
import {Card, CardHeader, CardContent} from '../components/Card';
import {Badge} from '../components/Badge';
import {Avatar} from '../components/Avatar';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {announcementAPI, handleAPIError} from '../services/api';

const AnnouncementsScreen = ({navigation}: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [filters, setFilters] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    // Reload announcements when filter or search changes
    loadAnnouncements();
  }, [selectedFilter, searchQuery]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadCategories(), loadAnnouncements()]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await announcementAPI.getCategories();
      if (response.success) {
        setFilters(response.data);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      console.error('Error loading categories:', errorData.message);
    }
  };

  const loadAnnouncements = async () => {
    try {
      const params: any = {};
      if (selectedFilter !== 'all') {
        params.category = selectedFilter;
      }
      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await announcementAPI.getAnnouncements(params);
      if (response.success) {
        setAnnouncements(response.data);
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

  const handleAnnouncementPress = async (announcement: any) => {
    try {
      // Mark as read when opened
      await announcementAPI.markAsRead(announcement.id);
      // Navigate to detail view or show modal
      // navigation.navigate('AnnouncementDetail', { announcement });
    } catch (error) {
      console.error('Error marking announcement as read:', error);
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'danger';
      case 'high':
        return 'warning';
      case 'normal':
        return 'info';
      default:
        return 'default';
    }
  };

  const getPriorityLabel = (priority: string) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  // Announcements are already filtered by API based on selectedFilter and searchQuery

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color="#6B7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search announcements..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {filters.map(filter => (
            <TouchableOpacity
              key={filter.id}
              style={[styles.filterButton, selectedFilter === filter.id && styles.filterButtonActive]}
              onPress={() => setSelectedFilter(filter.id)}>
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === filter.id && styles.filterTextActive,
                ]}>
                {filter.label}
              </Text>
              <View
                style={[
                  styles.filterBadge,
                  selectedFilter === filter.id && styles.filterBadgeActive,
                ]}>
                <Text
                  style={[
                    styles.filterCount,
                    selectedFilter === filter.id && styles.filterCountActive,
                  ]}>
                  {filter.count}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Announcements List */}
      <ScrollView
        style={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {announcements.map((announcement: any) => (
          <TouchableOpacity
            key={announcement.id}
            onPress={() => handleAnnouncementPress(announcement)}
          >
            <Card style={styles.announcementCard}>
            <View style={styles.cardHeader}>
              <View style={styles.headerLeft}>
                {announcement.isPinned && (
                  <Icon name="push-pin" size={16} color="#F59E0B" style={styles.pinIcon} />
                )}
                <Badge label={announcement.category} variant="info" size="small" />
                <Badge
                  label={getPriorityLabel(announcement.priority)}
                  variant={getPriorityVariant(announcement.priority)}
                  size="small"
                  style={styles.priorityBadge}
                />
              </View>
            </View>

            <Text style={styles.announcementTitle}>{announcement.title}</Text>
            <Text style={styles.announcementContent} numberOfLines={3}>
              {announcement.content}
            </Text>

            <View style={styles.cardFooter}>
              <View style={styles.authorSection}>
                <Avatar name={announcement.author} size="small" />
                <View style={styles.authorInfo}>
                  <Text style={styles.authorName}>{announcement.author}</Text>
                  <Text style={styles.dateTime}>
                    {announcement.date} • {announcement.time}
                  </Text>
                </View>
              </View>
              <View style={styles.viewsSection}>
                <Icon name="visibility" size={16} color="#9CA3AF" />
                <Text style={styles.viewsText}>{announcement.views}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.readMoreButton}>
              <Text style={styles.readMoreText}>Read More</Text>
              <Icon name="chevron-right" size={16} color="#3B82F6" />
            </TouchableOpacity>
          </Card>
          </TouchableOpacity>
        ))}

        {announcements.length === 0 && (
          <View style={styles.emptyState}>
            <Icon name="campaign" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No announcements found</Text>
            <Text style={styles.emptyText}>Try adjusting your search or filters</Text>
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
  searchSection: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 14,
    color: '#1F2937',
  },
  filterScroll: {
    marginHorizontal: -4,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 4,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  filterButtonActive: {
    backgroundColor: '#3B82F6',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginRight: 6,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  filterBadge: {
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  filterBadgeActive: {
    backgroundColor: '#FFFFFF30',
  },
  filterCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  filterCountActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    flex: 1,
    padding: 16,
  },
  announcementCard: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pinIcon: {
    marginRight: 8,
  },
  priorityBadge: {
    marginLeft: 6,
  },
  announcementTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  announcementContent: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginBottom: 8,
  },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorInfo: {
    marginLeft: 8,
  },
  authorName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  dateTime: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  viewsSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewsText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginLeft: 4,
  },
  readMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
    marginRight: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});

export default AnnouncementsScreen;

