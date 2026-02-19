import React from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, Vibration, View } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioPlayer } from 'expo-audio';
import { children, routines, tasks } from './src/data/mockData';
import SectionCard from './src/components/SectionCard';
import ChildCard from './src/components/ChildCard';
import TaskItem from './src/components/TaskItem';
import RoutineItem from './src/components/RoutineItem';
import CalendarView from './src/components/CalendarView';

const COLORS = {
  page: '#FFF4E8',
  panel: '#FFFFFF',
  panelBorder: '#F2D2B6',
  textPrimary: '#3A2A1E',
  textSecondary: '#8A6547',
  accent: '#E67E22',
  accentSoft: '#FFE3CC'
};

const CONTACTS_STORAGE_KEY = 'parent_child_contacts_v1';
const PHONE_NUMBERS_DIRECTORY = 'd:\\APP n WEB Development\\Parent n Child\\phone-numbers';
const ALERT_MODES = {
  ring: 'ring',
  vibrate: 'vibrate',
  silent: 'silent'
};

function toDateKey(year, monthIndex, day) {
  const month = String(monthIndex + 1).padStart(2, '0');
  const date = String(day).padStart(2, '0');
  return `${year}-${month}-${date}`;
}

function getShiftedDateKey(baseDate, dayOffset) {
  const shifted = new Date(baseDate);
  shifted.setDate(shifted.getDate() + dayOffset);
  return toDateKey(shifted.getFullYear(), shifted.getMonth(), shifted.getDate());
}

function buildInitialTasks(sourceTasks, baseDate) {
  const offsets = [0, 0, 1, 2];
  return sourceTasks.map((task, index) => ({
    ...task,
    date: getShiftedDateKey(baseDate, offsets[index] || 0)
  }));
}

function prettyDate(dateKey) {
  const [year, month, day] = dateKey.split('-').map((value) => Number(value));
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function parseHourMinute(value) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) {
    return null;
  }

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }

  return { hour, minute };
}

function buildNextEndTime(hour, minute) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target;
}

function formatCountdown(totalSeconds) {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function BottomNavButton({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.navButton, active && styles.navButtonActive, pressed && styles.pressed]}>
      <Text style={[styles.navButtonText, active && styles.navButtonTextActive]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  const today = React.useMemo(() => new Date(), []);
  const todayKey = React.useMemo(() => toDateKey(today.getFullYear(), today.getMonth(), today.getDate()), [today]);

  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [childrenState, setChildrenState] = React.useState(children);
  const [taskState, setTaskState] = React.useState(() => buildInitialTasks(tasks, today));
  const [routineState, setRoutineState] = React.useState(routines);
  const [contactsState, setContactsState] = React.useState([]);

  const [currentMonthDate, setCurrentMonthDate] = React.useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDateKey, setSelectedDateKey] = React.useState(todayKey);

  const [childName, setChildName] = React.useState('');
  const [childAge, setChildAge] = React.useState('');
  const [childFocus, setChildFocus] = React.useState('');
  const [childGoal, setChildGoal] = React.useState('');

  const [taskTitle, setTaskTitle] = React.useState('');
  const [taskAssignedTo, setTaskAssignedTo] = React.useState('');
  const [taskDue, setTaskDue] = React.useState('');

  const [routineTitle, setRoutineTitle] = React.useState('');
  const [routineTime, setRoutineTime] = React.useState('');
  const [routineChecklist, setRoutineChecklist] = React.useState('');

  const [contactName, setContactName] = React.useState('');
  const [contactPhone, setContactPhone] = React.useState('');
  const [editingContactId, setEditingContactId] = React.useState(null);

  const [timerEndInput, setTimerEndInput] = React.useState('20:00');
  const [timerTargetMs, setTimerTargetMs] = React.useState(null);
  const [remainingSeconds, setRemainingSeconds] = React.useState(0);
  const [timerMessage, setTimerMessage] = React.useState('');
  const [timerAlertMode, setTimerAlertMode] = React.useState(ALERT_MODES.ring);
  const timerPlayer = useAudioPlayer(require('./assets/timer-done.wav'));

  const completedTaskCount = taskState.filter((task) => task.completed).length;
  const pendingTaskCount = taskState.length - completedTaskCount;
  const selectedTasks = React.useMemo(() => taskState.filter((task) => task.date === selectedDateKey), [taskState, selectedDateKey]);
  const markedDates = React.useMemo(() => [...new Set(taskState.map((task) => task.date))], [taskState]);

  React.useEffect(() => {
    const loadContacts = async () => {
      try {
        const raw = await AsyncStorage.getItem(CONTACTS_STORAGE_KEY);
        if (!raw) {
          return;
        }
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setContactsState(parsed);
        }
      } catch {
        // Ignore loading failure.
      }
    };
    loadContacts();
  }, []);

  React.useEffect(() => {
    const saveContacts = async () => {
      try {
        await AsyncStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(contactsState));
      } catch {
        // Ignore write failure.
      }
    };
    saveContacts();
  }, [contactsState]);

  const playTimerRing = React.useCallback(async () => {
    try {
      await timerPlayer.seekTo(0);
      timerPlayer.play();
    } catch {
      setTimerMessage('Timer ended. Ring sound unavailable.');
    }
  }, [timerPlayer]);

  const notifyTimerFinished = React.useCallback(async () => {
    if (timerAlertMode === ALERT_MODES.ring) {
      for (let i = 0; i < 5; i += 1) {
        await playTimerRing();
        Vibration.vibrate(250);
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
      return;
    }

    if (timerAlertMode === ALERT_MODES.vibrate) {
      Vibration.vibrate([0, 300, 150, 300, 150, 300, 150, 300, 150, 300]);
    }
  }, [playTimerRing, timerAlertMode]);

  React.useEffect(() => {
    if (!timerTargetMs) {
      return;
    }
    const tick = () => {
      const diffMs = timerTargetMs - Date.now();
      if (diffMs <= 0) {
        setRemainingSeconds(0);
        setTimerTargetMs(null);
        setTimerMessage('Timer ended.');
        notifyTimerFinished();
        return;
      }
      setRemainingSeconds(Math.ceil(diffMs / 1000));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [notifyTimerFinished, timerTargetMs]);

  const handleSelectCalendarDate = (dateKey) => {
    setSelectedDateKey(dateKey);
    setActiveTab('calendar');
  };

  const shiftMonth = (offset) => {
    setCurrentMonthDate((current) => {
      const updated = new Date(current.getFullYear(), current.getMonth() + offset, 1);
      setSelectedDateKey(toDateKey(updated.getFullYear(), updated.getMonth(), 1));
      return updated;
    });
  };

  const addChild = () => {
    const name = childName.trim();
    if (!name) return;
    setChildrenState((current) => [
      ...current,
      {
        id: `child-${Date.now()}`,
        name,
        age: childAge.trim() || 'N/A',
        focus: childFocus.trim() || 'General development',
        todayGoal: childGoal.trim() || 'No goal set'
      }
    ]);
    setChildName('');
    setChildAge('');
    setChildFocus('');
    setChildGoal('');
  };

  const removeChild = (childId) => {
    setChildrenState((current) => current.filter((child) => child.id !== childId));
  };

  const addTaskForSelectedDay = () => {
    const title = taskTitle.trim();
    if (!title) return;
    setTaskState((current) => [
      {
        id: `task-${Date.now()}`,
        title,
        assignedTo: taskAssignedTo.trim() || 'Parent',
        due: taskDue.trim() || 'Any time',
        completed: false,
        date: selectedDateKey
      },
      ...current
    ]);
    setTaskTitle('');
    setTaskAssignedTo('');
    setTaskDue('');
  };

  const toggleTask = (taskId) => {
    setTaskState((current) =>
      current.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task))
    );
  };

  const removeTask = (taskId) => {
    setTaskState((current) => current.filter((task) => task.id !== taskId));
  };

  const addRoutine = () => {
    const title = routineTitle.trim();
    if (!title) return;
    setRoutineState((current) => [
      ...current,
      {
        id: `routine-${Date.now()}`,
        title,
        time: routineTime.trim() || 'Not set',
        checklist: routineChecklist.trim() || 'No checklist yet'
      }
    ]);
    setRoutineTitle('');
    setRoutineTime('');
    setRoutineChecklist('');
  };

  const removeRoutine = (routineId) => {
    setRoutineState((current) => current.filter((routine) => routine.id !== routineId));
  };

  const upsertContact = () => {
    const name = contactName.trim();
    const phone = contactPhone.trim();
    if (!name || !phone) return;

    if (editingContactId) {
      setContactsState((current) =>
        current.map((contact) => (contact.id === editingContactId ? { ...contact, name, phone } : contact))
      );
      setEditingContactId(null);
    } else {
      setContactsState((current) => [{ id: `contact-${Date.now()}`, name, phone }, ...current]);
    }
    setContactName('');
    setContactPhone('');
  };

  const startEditContact = (contact) => {
    setEditingContactId(contact.id);
    setContactName(contact.name);
    setContactPhone(contact.phone);
  };

  const removeContact = (contactId) => {
    setContactsState((current) => current.filter((contact) => contact.id !== contactId));
    if (editingContactId === contactId) {
      setEditingContactId(null);
      setContactName('');
      setContactPhone('');
    }
  };

  const startDailyTimer = () => {
    const parsed = parseHourMinute(timerEndInput);
    if (!parsed) {
      setTimerMessage('Use HH:MM (24-hour), e.g. 20:30.');
      return;
    }
    const target = buildNextEndTime(parsed.hour, parsed.minute);
    setTimerTargetMs(target.getTime());
    setRemainingSeconds(Math.max(0, Math.ceil((target.getTime() - Date.now()) / 1000)));
    setTimerMessage(`Ends at ${target.toLocaleString('en-US')}`);
  };

  const stopDailyTimer = () => {
    setTimerTargetMs(null);
    setRemainingSeconds(0);
    setTimerMessage('Timer stopped.');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.page} />
        <ExpoStatusBar style="dark" />
        <View style={styles.appShell}>
          <View style={styles.header}>
            <Text style={styles.kicker}>Family Planner</Text>
            <Text style={styles.title}>Parent Organization App</Text>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            {activeTab === 'dashboard' ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Overview</Text>
                <View style={styles.overviewGrid}>
                  <SectionCard label="Children" value={String(childrenState.length)} color={COLORS.accentSoft} />
                  <SectionCard label="Pending Tasks" value={String(pendingTaskCount)} color={COLORS.accentSoft} />
                  <SectionCard label="Routines" value={String(routineState.length)} color={COLORS.accentSoft} />
                  <SectionCard label="Contacts" value={String(contactsState.length)} color={COLORS.accentSoft} />
                </View>
                <Text style={styles.noteText}>Use the tabs above to manage each area.</Text>
              </View>
            ) : null}

            {activeTab === 'calendar' ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Calendar + Tasks</Text>
                <CalendarView
                  currentDate={currentMonthDate}
                  markedDates={markedDates}
                  selectedDate={selectedDateKey}
                  onSelectDate={handleSelectCalendarDate}
                  onPrevMonth={() => shiftMonth(-1)}
                  onNextMonth={() => shiftMonth(1)}
                />
                <Text style={styles.selectedDate}>{prettyDate(selectedDateKey)}</Text>
                <TextInput value={taskTitle} onChangeText={setTaskTitle} style={styles.input} placeholder="Task title" />
                <TextInput value={taskAssignedTo} onChangeText={setTaskAssignedTo} style={styles.input} placeholder="Assigned to" />
                <TextInput value={taskDue} onChangeText={setTaskDue} style={styles.input} placeholder="Due time (e.g. 7:00 PM)" />
                <Pressable onPress={addTaskForSelectedDay} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                  <Text style={styles.primaryButtonText}>Add Task to Selected Day</Text>
                </Pressable>
                {selectedTasks.length === 0 ? (
                  <Text style={styles.noteText}>No tasks for this date yet.</Text>
                ) : (
                  selectedTasks.map((task) => <TaskItem key={task.id} task={task} onToggle={toggleTask} onRemove={removeTask} />)
                )}
              </View>
            ) : null}

            {activeTab === 'organizer' ? (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Children</Text>
                  <TextInput value={childName} onChangeText={setChildName} style={styles.input} placeholder="Child name" />
                  <TextInput value={childAge} onChangeText={setChildAge} style={styles.input} placeholder="Age" keyboardType="numeric" />
                  <TextInput value={childFocus} onChangeText={setChildFocus} style={styles.input} placeholder="Focus area" />
                  <TextInput value={childGoal} onChangeText={setChildGoal} style={styles.input} placeholder="Daily goal" />
                  <Pressable onPress={addChild} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                    <Text style={styles.primaryButtonText}>Add Child</Text>
                  </Pressable>
                  {childrenState.map((child) => <ChildCard key={child.id} child={child} onRemove={removeChild} />)}
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Routines</Text>
                  <TextInput value={routineTitle} onChangeText={setRoutineTitle} style={styles.input} placeholder="Routine title" />
                  <TextInput value={routineTime} onChangeText={setRoutineTime} style={styles.input} placeholder="Routine time" />
                  <TextInput value={routineChecklist} onChangeText={setRoutineChecklist} style={styles.input} placeholder="Routine checklist" />
                  <Pressable onPress={addRoutine} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                    <Text style={styles.primaryButtonText}>Add Routine</Text>
                  </Pressable>
                  {routineState.map((routine) => <RoutineItem key={routine.id} routine={routine} onRemove={removeRoutine} />)}
                </View>
              </>
            ) : null}

            {activeTab === 'contacts' ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Phone Numbers</Text>
                <Text style={styles.pathText}>{PHONE_NUMBERS_DIRECTORY}</Text>
                <TextInput value={contactName} onChangeText={setContactName} style={styles.input} placeholder="Contact name" />
                <TextInput value={contactPhone} onChangeText={setContactPhone} style={styles.input} placeholder="Phone number" keyboardType="phone-pad" />
                <Pressable onPress={upsertContact} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
                  <Text style={styles.primaryButtonText}>{editingContactId ? 'Update Contact' : 'Add Contact'}</Text>
                </Pressable>
                {editingContactId ? (
                  <Pressable
                    onPress={() => {
                      setEditingContactId(null);
                      setContactName('');
                      setContactPhone('');
                    }}
                    style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.secondaryButtonText}>Cancel Edit</Text>
                  </Pressable>
                ) : null}
                {contactsState.length === 0 ? (
                  <Text style={styles.noteText}>No contacts yet.</Text>
                ) : (
                  contactsState.map((contact) => (
                    <View key={contact.id} style={styles.contactRow}>
                      <View style={styles.contactBody}>
                        <Text style={styles.contactName}>{contact.name}</Text>
                        <Text style={styles.contactPhone}>{contact.phone}</Text>
                      </View>
                      <Pressable onPress={() => startEditContact(contact)} style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}>
                        <Text style={styles.smallButtonText}>Edit</Text>
                      </Pressable>
                      <Pressable onPress={() => removeContact(contact.id)} style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}>
                        <Text style={styles.smallButtonText}>Remove</Text>
                      </Pressable>
                    </View>
                  ))
                )}
              </View>
            ) : null}

            {activeTab === 'timer' ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Daily Timer</Text>
                <TextInput value={timerEndInput} onChangeText={setTimerEndInput} style={styles.input} placeholder="End time HH:MM (24-hour)" />
                <View style={styles.row}>
                  <Pressable onPress={startDailyTimer} style={({ pressed }) => [styles.primaryButton, styles.flexButton, pressed && styles.pressed]}>
                    <Text style={styles.primaryButtonText}>Start</Text>
                  </Pressable>
                  <Pressable onPress={stopDailyTimer} style={({ pressed }) => [styles.secondaryButton, styles.flexButton, pressed && styles.pressed]}>
                    <Text style={styles.secondaryButtonText}>Stop</Text>
                  </Pressable>
                </View>
                <View style={styles.row}>
                  <Pressable onPress={() => setTimerAlertMode(ALERT_MODES.ring)} style={({ pressed }) => [styles.modeButton, timerAlertMode === ALERT_MODES.ring && styles.modeButtonActive, pressed && styles.pressed]}>
                    <Text style={[styles.modeButtonText, timerAlertMode === ALERT_MODES.ring && styles.modeButtonTextActive]}>Ring</Text>
                  </Pressable>
                  <Pressable onPress={() => setTimerAlertMode(ALERT_MODES.vibrate)} style={({ pressed }) => [styles.modeButton, timerAlertMode === ALERT_MODES.vibrate && styles.modeButtonActive, pressed && styles.pressed]}>
                    <Text style={[styles.modeButtonText, timerAlertMode === ALERT_MODES.vibrate && styles.modeButtonTextActive]}>Vibrate</Text>
                  </Pressable>
                  <Pressable onPress={() => setTimerAlertMode(ALERT_MODES.silent)} style={({ pressed }) => [styles.modeButton, timerAlertMode === ALERT_MODES.silent && styles.modeButtonActive, pressed && styles.pressed]}>
                    <Text style={[styles.modeButtonText, timerAlertMode === ALERT_MODES.silent && styles.modeButtonTextActive]}>Silent</Text>
                  </Pressable>
                </View>
                <Text style={styles.timerDisplay}>{formatCountdown(remainingSeconds)}</Text>
                {timerMessage ? <Text style={styles.noteText}>{timerMessage}</Text> : null}
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.bottomNav}>
            <BottomNavButton label="Home" active={activeTab === 'dashboard'} onPress={() => setActiveTab('dashboard')} />
            <BottomNavButton label="Calendar" active={activeTab === 'calendar'} onPress={() => setActiveTab('calendar')} />
            <BottomNavButton label="Organizer" active={activeTab === 'organizer'} onPress={() => setActiveTab('organizer')} />
            <BottomNavButton label="Contacts" active={activeTab === 'contacts'} onPress={() => setActiveTab('contacts')} />
            <BottomNavButton label="Timer" active={activeTab === 'timer'} onPress={() => setActiveTab('timer')} />
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.page
  },
  appShell: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8
  },
  header: {
    gap: 4,
    marginBottom: 10
  },
  kicker: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.textSecondary,
    fontWeight: '600'
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary
  },
  content: {
    paddingBottom: 90,
    gap: 14
  },
  bottomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    borderWidth: 1,
    borderColor: '#F2D2B6',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginTop: 8,
    marginBottom: 4
  },
  navButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#FFF6EC',
    borderWidth: 1,
    borderColor: '#F2D2B6'
  },
  navButtonActive: {
    backgroundColor: COLORS.accent,
    borderColor: '#B8641B'
  },
  navButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8A6547'
  },
  navButtonTextActive: {
    color: '#FFFFFF'
  },
  section: {
    backgroundColor: COLORS.panel,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.panelBorder,
    padding: 14,
    gap: 10
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F2D2B6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#3A2A1E'
  },
  primaryButton: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.accent,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13
  },
  secondaryButton: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFF0E3',
    borderWidth: 1,
    borderColor: '#E8B588',
    alignItems: 'center'
  },
  secondaryButtonText: {
    color: '#9C5A2A',
    fontWeight: '700',
    fontSize: 13
  },
  row: {
    flexDirection: 'row',
    gap: 8
  },
  flexButton: {
    flex: 1
  },
  selectedDate: {
    fontSize: 13,
    color: '#8A6547'
  },
  pathText: {
    fontSize: 12,
    color: '#8A6547',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F2D2B6',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8
  },
  noteText: {
    fontSize: 12,
    color: '#8A6547'
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF6EC',
    borderWidth: 1,
    borderColor: '#F5DEC9',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10
  },
  contactBody: {
    flex: 1
  },
  contactName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#3A2A1E'
  },
  contactPhone: {
    marginTop: 2,
    fontSize: 13,
    color: '#8A6547'
  },
  smallButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E8B588',
    backgroundColor: '#FFF0E3',
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  smallButtonText: {
    color: '#9C5A2A',
    fontWeight: '700',
    fontSize: 12
  },
  modeButton: {
    flex: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E8B588',
    backgroundColor: '#FFF0E3',
    alignItems: 'center'
  },
  modeButtonActive: {
    backgroundColor: COLORS.accent,
    borderColor: '#B8641B'
  },
  modeButtonText: {
    color: '#9C5A2A',
    fontWeight: '700',
    fontSize: 12
  },
  modeButtonTextActive: {
    color: '#FFFFFF'
  },
  timerDisplay: {
    fontSize: 30,
    fontWeight: '800',
    color: '#3A2A1E',
    textAlign: 'center',
    letterSpacing: 1
  },
  pressed: {
    opacity: 0.82
  }
});

