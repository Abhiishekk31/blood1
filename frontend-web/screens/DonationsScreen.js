import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, ActivityIndicator,
  RefreshControl, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import client from '../api/client';
import Card from '../components/Card';
import BloodGroupBadge from '../components/BloodGroupBadge';

export default function DonationsScreen() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDonations = async () => {
    try {
      const res = await client.get('/donations');
      setDonations(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load donations.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDonations();
    }, [])
  );

  const renderDonation = ({ item }) => (
    <Card>
      <View style={styles.row}>
        <BloodGroupBadge bloodGroup={item.blood_group} />
        <Text style={styles.units}>{item.units} unit(s)</Text>
      </View>
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.detailIcon}>📅</Text>
          <Text style={styles.detailText}>
            {new Date(item.donation_date).toLocaleDateString()}
          </Text>
        </View>
        {item.city && (
          <View style={styles.detailRow}>
            <Text style={styles.detailIcon}>📍</Text>
            <Text style={styles.detailText}>{item.city}</Text>
          </View>
        )}
      </View>
      {item.notes && (
        <Text style={styles.notes}>{item.notes}</Text>
      )}
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C0392B" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={donations}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderDonation}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchDonations(); }} colors={['#C0392B']} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>My Donations</Text>
            <Text style={styles.headerCount}>{donations.length} total</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💉</Text>
            <Text style={styles.emptyText}>No donations yet</Text>
            <Text style={styles.emptySubtext}>Log your first donation!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2C3E50',
  },
  headerCount: {
    fontSize: 14,
    color: '#95A5A6',
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  units: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E50',
  },
  details: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 6,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 13,
    marginRight: 4,
  },
  detailText: {
    fontSize: 13,
    color: '#7F8C8D',
  },
  notes: {
    fontSize: 13,
    color: '#95A5A6',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 8,
    marginTop: 4,
    fontStyle: 'italic',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7F8C8D',
  },
  emptySubtext: {
    fontSize: 13,
    color: '#BDC3C7',
    marginTop: 4,
  },
});
