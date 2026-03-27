import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const URGENCY_CONFIG = {
  low: { color: '#27AE60', label: 'Low' },
  medium: { color: '#F39C12', label: 'Medium' },
  high: { color: '#E67E22', label: 'High' },
  critical: { color: '#E74C3C', label: 'Critical' },
};

export default function UrgencyBadge({ urgency }) {
  const config = URGENCY_CONFIG[urgency] || URGENCY_CONFIG.medium;

  return (
    <View style={[styles.badge, { backgroundColor: config.color + '20', borderColor: config.color }]}>
      <View style={[styles.dot, { backgroundColor: config.color }]} />
      <Text style={[styles.text, { color: config.color }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  text: {
    fontWeight: '600',
    fontSize: 12,
  },
});
