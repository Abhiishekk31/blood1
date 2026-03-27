import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const BLOOD_GROUP_COLORS = {
  'A+': '#E74C3C',
  'A-': '#C0392B',
  'B+': '#3498DB',
  'B-': '#2980B9',
  'O+': '#27AE60',
  'O-': '#229954',
  'AB+': '#8E44AD',
  'AB-': '#7D3C98',
};

export default function BloodGroupBadge({ bloodGroup, size = 'medium' }) {
  const bgColor = BLOOD_GROUP_COLORS[bloodGroup] || '#95A5A6';
  const isSmall = size === 'small';

  return (
    <View style={[
      styles.badge,
      { backgroundColor: bgColor },
      isSmall && styles.badgeSmall,
    ]}>
      <Text style={[styles.text, isSmall && styles.textSmall]}>
        {bloodGroup}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  textSmall: {
    fontSize: 11,
  },
});
