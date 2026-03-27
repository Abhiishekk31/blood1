import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import Card from '../components/Card';
import BloodGroupBadge from '../components/BloodGroupBadge';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [requestCount, setRequestCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [invRes, reqRes] = await Promise.all([
        client.get('/inventory'),
        client.get('/requests'),
      ]);
      setInventory(invRes.data);
      setRequestCount(reqRes.data.length);
    } catch (err) {
      console.error('Fetch dashboard data error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const totalUnits = inventory.reduce((sum, item) => sum + item.units_available, 0);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C0392B" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#C0392B']} />}
    >
      {/* Welcome Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]} 👋</Text>
            <Text style={styles.role}>
              {user?.role === 'admin' ? '🛡️ Administrator' : '❤️ Donor'}
              {user?.blood_group ? ` • ${user.blood_group}` : ''}
            </Text>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{requestCount}</Text>
          <Text style={styles.statLabel}>Open Requests</Text>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: '#C0392B' }]}>
          <Text style={[styles.statNumber, { color: '#FFF' }]}>{totalUnits}</Text>
          <Text style={[styles.statLabel, { color: '#F5B7B1' }]}>Total Units</Text>
        </Card>
      </View>

      {/* Inventory Summary */}
      <Text style={styles.sectionTitle}>Blood Inventory</Text>
      <View style={styles.inventoryGrid}>
        {inventory.map((item) => (
          <Card key={item.blood_group} style={styles.inventoryCard}>
            <BloodGroupBadge bloodGroup={item.blood_group} size="small" />
            <Text style={styles.inventoryUnits}>{item.units_available}</Text>
            <Text style={styles.inventoryLabel}>units</Text>
          </Card>
        ))}
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#E74C3C' }]}
          onPress={() => navigation.navigate('Requests', { screen: 'CreateRequest' })}
        >
          <Text style={styles.actionIcon}>🆘</Text>
          <Text style={styles.actionText}>New Request</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#27AE60' }]}
          onPress={() => navigation.navigate('Donations', { screen: 'LogDonation' })}
        >
          <Text style={styles.actionIcon}>💉</Text>
          <Text style={styles.actionText}>Log Donation</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#3498DB' }]}
          onPress={() => navigation.navigate('Requests')}
        >
          <Text style={styles.actionIcon}>📋</Text>
          <Text style={styles.actionText}>View Requests</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#8E44AD' }]}
          onPress={() => navigation.navigate('Donations')}
        >
          <Text style={styles.actionIcon}>📊</Text>
          <Text style={styles.actionText}>My Donations</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#C0392B',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  role: {
    fontSize: 13,
    color: '#F5B7B1',
    marginTop: 4,
  },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: '#C0392B',
  },
  statLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 4,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C3E50',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  inventoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 8,
  },
  inventoryCard: {
    width: '23%',
    minWidth: 75,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  inventoryUnits: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2C3E50',
    marginTop: 8,
  },
  inventoryLabel: {
    fontSize: 11,
    color: '#95A5A6',
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
