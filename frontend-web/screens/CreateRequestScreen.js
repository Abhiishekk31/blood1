import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import client from '../api/client';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const URGENCY_LEVELS = ['low', 'medium', 'high', 'critical'];
const URGENCY_COLORS = { low: '#27AE60', medium: '#F39C12', high: '#E67E22', critical: '#E74C3C' };

export default function CreateRequestScreen({ navigation }) {
  const [form, setForm] = useState({
    blood_group: '',
    units_needed: '1',
    hospital_name: '',
    city: '',
    urgency: 'medium',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!form.blood_group || !form.hospital_name.trim() || !form.city.trim()) {
      Alert.alert('Error', 'Blood group, hospital name, and city are required.');
      return;
    }
    setLoading(true);
    try {
      await client.post('/requests', {
        ...form,
        units_needed: parseInt(form.units_needed) || 1,
      });
      Alert.alert('Success', 'Blood request created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to create request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Create Blood Request</Text>
      <Text style={styles.subtitle}>Fill in the details to request blood</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Blood Group *</Text>
        <View style={styles.grid}>
          {BLOOD_GROUPS.map((bg) => (
            <TouchableOpacity
              key={bg}
              style={[styles.gridItem, form.blood_group === bg && styles.gridItemActive]}
              onPress={() => updateField('blood_group', bg)}
            >
              <Text style={[styles.gridText, form.blood_group === bg && styles.gridTextActive]}>
                {bg}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Units Needed</Text>
        <TextInput
          style={styles.input}
          placeholder="1"
          placeholderTextColor="#999"
          value={form.units_needed}
          onChangeText={(v) => updateField('units_needed', v)}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Hospital Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter hospital name"
          placeholderTextColor="#999"
          value={form.hospital_name}
          onChangeText={(v) => updateField('hospital_name', v)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>City *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter city"
          placeholderTextColor="#999"
          value={form.city}
          onChangeText={(v) => updateField('city', v)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Urgency</Text>
        <View style={styles.urgencyRow}>
          {URGENCY_LEVELS.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.urgencyItem,
                {
                  borderColor: URGENCY_COLORS[level],
                  backgroundColor: form.urgency === level ? URGENCY_COLORS[level] : 'transparent',
                },
              ]}
              onPress={() => updateField('urgency', level)}
            >
              <Text
                style={[
                  styles.urgencyText,
                  { color: form.urgency === level ? '#FFF' : URGENCY_COLORS[level] },
                ]}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Add more details..."
          placeholderTextColor="#999"
          value={form.description}
          onChangeText={(v) => updateField('description', v)}
          multiline
          numberOfLines={4}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.buttonText}>Submit Request</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2C3E50',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#95A5A6',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7F8C8D',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    color: '#2C3E50',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridItem: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    minWidth: 60,
    alignItems: 'center',
  },
  gridItemActive: {
    backgroundColor: '#C0392B',
    borderColor: '#C0392B',
  },
  gridText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
  },
  gridTextActive: {
    color: '#FFFFFF',
  },
  urgencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#C0392B',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#C0392B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
