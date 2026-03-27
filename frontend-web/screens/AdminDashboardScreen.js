import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert, ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import client from '../api/client';
import Card from '../components/Card';
import BloodGroupBadge from '../components/BloodGroupBadge';
import UrgencyBadge from '../components/UrgencyBadge';

export default function AdminDashboardScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [usersRes, reqRes] = await Promise.all([
        client.get('/users'),
        client.get('/requests', { params: { status: 'open' } }),
      ]);
      setUsers(usersRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const handleDeleteUser = (userId, name) => {
    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await client.delete(`/users/${userId}`);
              setUsers(prev => prev.filter(u => u.id !== userId));
              Alert.alert('Success', 'User deleted.');
            } catch (err) {
              Alert.alert('Error', err.message || 'Failed to delete user.');
            }
          },
        },
      ]
    );
  };

  const handleUpdateStatus = async (requestId, newStatus) => {
    try {
      await client.patch(`/requests/${requestId}/status`, { status: newStatus });
      fetchData();
      Alert.alert('Success', `Request marked as ${newStatus}.`);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to update status.');
    }
  };

  const renderUser = ({ item }) => (
    <Card>
      <View style={styles.userRow}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <View style={styles.userMeta}>
            {item.blood_group && <BloodGroupBadge bloodGroup={item.blood_group} size="small" />}
            <Text style={[styles.roleTag, item.role === 'admin' && styles.adminTag]}>
              {item.role.toUpperCase()}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDeleteUser(item.id, item.name)}
        >
          <Text style={styles.deleteText}>🗑️</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.userDetails}>
        {item.phone && <Text style={styles.userDetail}>📞 {item.phone}</Text>}
        {item.city && <Text style={styles.userDetail}>📍 {item.city}</Text>}
      </View>
    </Card>
  );

  const renderRequest = ({ item }) => (
    <Card>
      <View style={styles.requestHeader}>
        <BloodGroupBadge bloodGroup={item.blood_group} />
        <UrgencyBadge urgency={item.urgency} />
      </View>
      <Text style={styles.hospital}>{item.hospital_name} — {item.city}</Text>
      <Text style={styles.requestDetail}>{item.units_needed} unit(s) • by {item.requester_name}</Text>
      <View style={styles.statusActions}>
        <TouchableOpacity
          style={[styles.statusBtn, { backgroundColor: '#27AE60' }]}
          onPress={() => handleUpdateStatus(item.id, 'fulfilled')}
        >
          <Text style={styles.statusBtnText}>✓ Fulfill</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.statusBtn, { backgroundColor: '#E74C3C' }]}
          onPress={() => handleUpdateStatus(item.id, 'cancelled')}
        >
          <Text style={styles.statusBtnText}>✕ Cancel</Text>
        </TouchableOpacity>
      </View>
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
      {/* Tab Selector */}
      <View style={styles.tabBar}>
        {['users', 'requests', 'inventory'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => {
              if (tab === 'inventory') {
                navigation.navigate('Inventory');
              } else {
                setActiveTab(tab);
              }
            }}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'users' ? '👥 Users' : tab === 'requests' ? '📋 Requests' : '🏥 Inventory'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {activeTab === 'users' ? (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderUser}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={styles.listTitle}>{users.length} Registered Users</Text>
          }
        />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderRequest}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={styles.listTitle}>{requests.length} Open Requests</Text>
          }
        />
      )}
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
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingHorizontal: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#C0392B',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#95A5A6',
  },
  tabTextActive: {
    color: '#C0392B',
  },
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#95A5A6',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E50',
  },
  userEmail: {
    fontSize: 13,
    color: '#7F8C8D',
    marginTop: 2,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  roleTag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7F8C8D',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  adminTag: {
    color: '#C0392B',
    backgroundColor: '#FDEDEC',
  },
  deleteBtn: {
    padding: 8,
  },
  deleteText: {
    fontSize: 18,
  },
  userDetails: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 8,
  },
  userDetail: {
    fontSize: 12,
    color: '#95A5A6',
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  hospital: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2C3E50',
  },
  requestDetail: {
    fontSize: 13,
    color: '#7F8C8D',
    marginTop: 4,
  },
  statusActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  statusBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  statusBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
