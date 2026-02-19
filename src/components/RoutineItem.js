import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function RoutineItem({ routine, onRemove }) {
  return (
    <View style={styles.row}>
      <View style={styles.timeWrap}>
        <Text style={styles.time}>{routine.time}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{routine.title}</Text>
        <Text style={styles.desc}>{routine.checklist}</Text>
      </View>
      <Pressable onPress={() => onRemove(routine.id)} style={({ pressed }) => [styles.removeButton, pressed && styles.removePressed]}>
        <Text style={styles.removeText}>Remove</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F2D2B6',
    backgroundColor: '#FFFFFF'
  },
  timeWrap: {
    minWidth: 74,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#FFE3CC',
    alignSelf: 'flex-start'
  },
  time: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8A6547'
  },
  body: {
    flex: 1,
    gap: 2
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#3A2A1E'
  },
  desc: {
    fontSize: 13,
    lineHeight: 18,
    color: '#8A6547'
  },
  removeButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E8B588',
    backgroundColor: '#FFF0E3',
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start'
  },
  removePressed: {
    opacity: 0.8
  },
  removeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9C5A2A'
  }
});

