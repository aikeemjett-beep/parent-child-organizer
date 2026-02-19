import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function TaskItem({ task, onToggle, onRemove }) {
  return (
    <View style={[styles.row, task.completed && styles.completed]}>
      <Pressable onPress={() => onToggle(task.id)} style={({ pressed }) => [styles.toggleArea, pressed && styles.pressed]}>
        <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
          <Text style={styles.checkboxMark}>{task.completed ? 'X' : ''}</Text>
        </View>
        <View style={styles.body}>
          <Text style={[styles.title, task.completed && styles.titleDone]}>{task.title}</Text>
          <Text style={styles.meta}>Assigned: {task.assignedTo}</Text>
        </View>
        <Text style={styles.time}>{task.due}</Text>
      </Pressable>
      <Pressable onPress={() => onRemove(task.id)} style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}>
        <Text style={styles.removeText}>Remove</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF6EC',
    borderWidth: 1,
    borderColor: '#F5DEC9',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 10
  },
  toggleArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  pressed: {
    opacity: 0.85
  },
  completed: {
    backgroundColor: '#FCE8D7',
    borderColor: '#E8C7A6'
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D99B64',
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkboxDone: {
    borderColor: '#E67E22',
    backgroundColor: '#E67E22'
  },
  checkboxMark: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12
  },
  body: {
    flex: 1,
    gap: 2
  },
  title: {
    fontSize: 15,
    color: '#3A2A1E',
    fontWeight: '700'
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: '#9A7658'
  },
  meta: {
    fontSize: 13,
    color: '#8A6547'
  },
  time: {
    fontSize: 13,
    color: '#8A6547',
    fontWeight: '600'
  },
  removeButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E8B588',
    backgroundColor: '#FFF0E3',
    paddingHorizontal: 9,
    paddingVertical: 6
  },
  removeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9C5A2A'
  }
});

