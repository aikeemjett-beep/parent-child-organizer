import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function buildMonthCells(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstWeekDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const cells = [];

  for (let i = 0; i < firstWeekDay; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(day);
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

function toDateKey(year, monthIndex, day) {
  const month = String(monthIndex + 1).padStart(2, '0');
  const date = String(day).padStart(2, '0');
  return `${year}-${month}-${date}`;
}

export default function CalendarView({
  currentDate,
  markedDates = [],
  selectedDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth
}) {
  const displayDate = currentDate || new Date();
  const year = displayDate.getFullYear();
  const monthIndex = displayDate.getMonth();

  const monthLabel = displayDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const marked = new Set(markedDates);
  const cells = buildMonthCells(displayDate);
  const now = new Date();
  const todayKey = toDateKey(now.getFullYear(), now.getMonth(), now.getDate());

  return (
    <View style={styles.wrapper}>
      <View style={styles.monthRow}>
        <Pressable onPress={onPrevMonth} style={({ pressed }) => [styles.navButton, pressed && styles.navPressed]}>
          <Text style={styles.navButtonText}>{'<'}</Text>
        </Pressable>
        <Text style={styles.monthTitle}>{monthLabel}</Text>
        <Pressable onPress={onNextMonth} style={({ pressed }) => [styles.navButton, pressed && styles.navPressed]}>
          <Text style={styles.navButtonText}>{'>'}</Text>
        </Pressable>
      </View>

      <View style={styles.weekHeaderRow}>
        {WEEK_DAYS.map((dayLabel) => (
          <Text key={dayLabel} style={styles.weekHeaderText}>
            {dayLabel}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((day, index) => {
          if (!day) {
            return <View key={`empty-${index}`} style={styles.emptyCell} />;
          }

          const key = toDateKey(year, monthIndex, day);
          const isToday = key === todayKey;
          const isMarked = marked.has(key);
          const isSelected = key === selectedDate;

          return (
            <Pressable
              key={key}
              onPress={() => onSelectDate(key)}
              style={({ pressed }) => [
                styles.dayCell,
                isMarked && styles.markedDay,
                isToday && styles.todayDay,
                isSelected && styles.selectedDay,
                pressed && styles.dayPressed
              ]}
            >
              <Text style={[styles.dayText, isToday && styles.todayText, isSelected && styles.selectedText]}>
                {day}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.legend}>Tap a day to view and add tasks.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  navButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D7A77F',
    backgroundColor: '#F4E2D4',
    alignItems: 'center',
    justifyContent: 'center'
  },
  navPressed: {
    opacity: 0.75
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#6B5848'
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2F2A25'
  },
  weekHeaderRow: {
    flexDirection: 'row'
  },
  weekHeaderText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    color: '#6A5D4A',
    fontWeight: '600'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4
  },
  emptyCell: {
    width: '13.7%',
    aspectRatio: 1
  },
  dayCell: {
    width: '13.7%',
    aspectRatio: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EADCC6',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF8EE'
  },
  dayPressed: {
    opacity: 0.8
  },
  markedDay: {
    backgroundColor: '#F4E2D4',
    borderColor: '#D7A77F'
  },
  todayDay: {
    borderColor: '#3B7A57',
    borderWidth: 2
  },
  selectedDay: {
    backgroundColor: '#D17842',
    borderColor: '#B46437'
  },
  dayText: {
    fontSize: 13,
    color: '#2F2A25',
    fontWeight: '600'
  },
  todayText: {
    color: '#2C6849',
    fontWeight: '800'
  },
  selectedText: {
    color: '#FFFFFF',
    fontWeight: '800'
  },
  legend: {
    fontSize: 12,
    color: '#6A5D4A'
  }
});
