import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function SectionCard({ label, value, color }) {
  return (
    <View style={[styles.card, { backgroundColor: color }]}> 
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minWidth: 100,
    flexGrow: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#F2D2B6'
  },
  label: {
    fontSize: 13,
    color: '#8A6547',
    marginBottom: 6,
    fontWeight: '600'
  },
  value: {
    fontSize: 26,
    lineHeight: 30,
    color: '#3A2A1E',
    fontWeight: '800'
  }
});

