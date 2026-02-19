import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function ChildCard({ child, onRemove }) {
  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{child.name.slice(0, 1)}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.name}>{child.name}</Text>
        <Text style={styles.meta}>Age {child.age}</Text>
        <Text style={styles.meta}>Focus: {child.focus}</Text>
        <Text style={styles.goal}>Goal: {child.todayGoal}</Text>
      </View>
      <Pressable onPress={() => onRemove(child.id)} style={({ pressed }) => [styles.removeButton, pressed && styles.removePressed]}>
        <Text style={styles.removeText}>Remove</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#FFF6EC',
    borderWidth: 1,
    borderColor: '#F5DEC9'
  },
  avatar: {
    height: 44,
    width: 44,
    borderRadius: 22,
    backgroundColor: '#E67E22',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800'
  },
  body: {
    flex: 1,
    gap: 2
  },
  name: {
    fontSize: 17,
    color: '#3A2A1E',
    fontWeight: '700'
  },
  meta: {
    fontSize: 14,
    color: '#8A6547'
  },
  goal: {
    marginTop: 2,
    fontSize: 14,
    color: '#E67E22',
    fontWeight: '600'
  },
  removeButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E8B588',
    backgroundColor: '#FFF0E3',
    paddingHorizontal: 10,
    paddingVertical: 6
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

