import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, ActivityIndicator, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import client from '../api/client';
import Card from '../components/Card';
import BloodGroupBadge from '../components/BloodGroupBadge';

export default function InventoryScreen() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // blood_group being edited
  const [editValue, setEditValue] = useState('');

  const fetchInventory = async () => {
    try {
      const res = await client.get('/inventory');
      setInventory(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchInventory();
    }, [])
  );

  const handleSave = async (bloodGroup) => {
    const units = parseInt(editValue);
    if (isNaN(units) || units < 0) {
      Alert.alert('Error', 'Please enter a valid number >= 0.');
      return;
    }
    try {
      await client.put(`/inventory/${encodeURIComponent(bloodGroup)}`, { units_available: units });
      setEditing(null);
      fetchInventory();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to update inventory.');
    }
  };

  const getStockLevel = (units) => {
    if (units <= 5) return { color: '#E74C3C', label: 'Critical' };
    if (units <= 15) return { color: '#F39C12', label: 'Low' };
    if (units <= 30) return { color: '#3498DB', label: 'Normal' };
    return { color: '#27AE60', label: 'Good' };
  };

  const renderItem = ({ item }) => {
    const stock = getStockLevel(item.units_available);
    const isEditing = editing === item.blood_group;

    return (
      <Card style={styles.inventoryCard}>
        <View style={styles.cardHeader}>
          <BloodGroupBadge bloodGroup={item.blood_group} />
          <View style={[styles.stockIndicator, { backgroundColor: stock.color + '20' }]}>
            <View style={[styles.stockDot, { backgroundColor: stock.color }]} />
            <Text style={[styles.stockLabel, { color: stock.color }]}>{stock.label}</Text>
          </View>
        </View>

        <View style={styles.unitsRow}>
          {isEditing ? (
            <View style={styles.editRow}>
              <TextInput
                style={styles.editInput}
                value={editValue}
                onChangeText={setEditValue}
                keyboardType="numeric"
                autoFocus
              />
              <TouchableOpacity
                style={[styles.editBtn, { backgroundColor: '#27AE60' }]}
                onPress={() => handleSave(item.blood_group)}
              >
                <Text style={styles.editBtnText}>✓</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.editBtn, { backgroundColor: '#95A5A6' }]}
                onPress={() => setEditing(null)}
              >
                <Text style={styles.editBtnText}>✕</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.displayRow}>
              <Text style={styles.unitsNumber}>{item.units_available}</Text>
              <Text style={styles.unitsLabel}>units available</Text>
              <TouchableOpacity
                style={styles.editTrigger}
                onPress={() => {
                  setEditing(item.blood_group);
                  setEditValue(item.units_available.toString());
                }}
              >
                <Text style={styles.editTriggerText}>✏️ Edit</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={styles.lastUpdated}>
          Updated: {new Date(item.last_updated).toLocaleString()}
        </Text>
      </Card>
    );
  };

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
        data={inventory}
        keyExtractor={(item) => item.blood_group}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Blood Inventory</Text>
            <Text style={styles.headerSubtitle}>Manage stock levels</Text>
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
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2C3E50',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#95A5A6',
    marginTop: 2,
  },
  listContent: {
    padding: 12,
    paddingBottom: 30,
  },
  gridRow: {
    gap: 10,
  },
  inventoryCard: {
    flex: 1,
    minWidth: '46%',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  stockIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  stockDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  stockLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  unitsRow: {
    marginBottom: 8,
  },
  displayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 4,
  },
  unitsNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2C3E50',
  },
  unitsLabel: {
    fontSize: 12,
    color: '#95A5A6',
    marginLeft: 4,
  },
  editTrigger: {
    marginLeft: 'auto',
  },
  editTriggerText: {
    fontSize: 12,
    color: '#3498DB',
    fontWeight: '600',
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editInput: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    padding: 8,
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E50',
    textAlign: 'center',
  },
  editBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  lastUpdated: {
    fontSize: 10,
    color: '#BDC3C7',
  },
});
