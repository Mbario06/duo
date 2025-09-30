import { Ionicons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FloatingActionButton } from '../components/FloatingActionButton';
import { TaskItem } from '../components/TaskItem';
import { AddTaskModal } from '../components/AddTaskModal';
import { TaskPlannerModal, PlannerDay } from '../components/TaskPlannerModal';
import { useDuo } from '../context/DuoContext';
import { colors } from '../theme/colors';

const toDateKey = (date: Date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy.toISOString().slice(0, 10);
};

const fromDateKey = (key: string) => new Date(`${key}T00:00:00`);

const addDays = (date: Date, days: number) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

export function TodayScreen() {
  const {
    personalTasks,
    duoTasks,
    toggleTaskCompletion,
    closeDay,
    createTask,
    rescheduleTask,
    streak,
    users,
    goals,
    tasks,
    activeUserId,
  } = useDuo();

  const [isModalVisible, setModalVisible] = useState(false);
  const [closureSummary, setClosureSummary] = useState<ReturnType<typeof closeDay> | null>(null);
  const todayKey = toDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [plannerVisible, setPlannerVisible] = useState(false);
  const [isAddTaskVisible, setAddTaskVisible] = useState(false);
  const [addTaskDateKey, setAddTaskDateKey] = useState<string>(todayKey);

  const me = users[activeUserId];
  const partner = users[activeUserId === 'me' ? 'partner' : 'me'];

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.forEach((task) => {
      const key = task.scheduledFor ?? toDateKey(new Date(task.createdAt));
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(task);
    });
    return map;
  }, [tasks]);

  const calendarDays = useMemo<PlannerDay[]>(() => {
    const centerDate = fromDateKey(selectedDate);
    const startDate = addDays(centerDate, -3);
    const days: PlannerDay[] = [];
    for (let offset = 0; offset < 10; offset += 1) {
      const date = addDays(startDate, offset);
      const key = toDateKey(date);
      const dayTasks = tasksByDate.get(key) ?? [];
      const personal = dayTasks.filter((task) => task.category === 'personal');
      const duo = dayTasks.filter((task) => task.category === 'duo');
      days.push({
        dateKey: key,
        dayLabel: date.toLocaleDateString('fr-FR', { weekday: 'short' }),
        longLabel: date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }),
        isToday: key === todayKey,
        personalTasks: personal,
        duoTasks: duo,
        totalCount: dayTasks.length,
        completedCount: dayTasks.filter((task) => task.completedBy).length,
      });
    }
    return days;
  }, [selectedDate, tasksByDate, todayKey]);

  const selectedDay = useMemo(() => {
    if (calendarDays.length === 0) {
      return undefined;
    }
    return calendarDays.find((day) => day.dateKey === selectedDate) ?? calendarDays[Math.floor(calendarDays.length / 2)];
  }, [calendarDays, selectedDate]);

  const personalTasksSelected = useMemo(() => selectedDay?.personalTasks ?? [], [selectedDay]);
  const duoTasksSelected = useMemo(() => selectedDay?.duoTasks ?? [], [selectedDay]);

  const handleToggle = useCallback(
    (taskId: string) => {
      toggleTaskCompletion(taskId, activeUserId);
    },
    [toggleTaskCompletion, activeUserId],
  );

  const handleCloseDay = useCallback(() => {
    const summary = closeDay();
    setClosureSummary(summary);
    setModalVisible(true);
  }, [closeDay]);

  const hideModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const openAddTask = useCallback(() => {
    setAddTaskDateKey(selectedDate);
    setAddTaskVisible(true);
  }, [selectedDate]);

  const openAddTaskForDate = useCallback((dateKey: string) => {
    setAddTaskDateKey(dateKey);
    setAddTaskVisible(true);
  }, []);

  const closeAddTask = useCallback(() => {
    setAddTaskVisible(false);
  }, []);

  const openPlanner = useCallback(() => {
    setPlannerVisible(true);
  }, []);

  const closePlanner = useCallback(() => {
    setPlannerVisible(false);
  }, []);

  const handlePlannerSelectDate = useCallback((dateKey: string) => {
    setSelectedDate(dateKey);
  }, []);

  const handlePlannerMoveTask = useCallback(
    (taskId: string, dateKey: string) => {
      rescheduleTask(taskId, dateKey);
    },
    [rescheduleTask],
  );

  const handlePlannerAddTask = useCallback(
    (dateKey: string) => {
      setPlannerVisible(false);
      openAddTaskForDate(dateKey);
      setSelectedDate(dateKey);
    },
    [openAddTaskForDate],
  );

  const handleCreateTask = useCallback(
    (input: Parameters<typeof createTask>[0]) => {
      createTask(input);
      setSelectedDate(input.scheduledFor);
    },
    [createTask],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.calendarCard}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.calendarChipRow}
            >
              {calendarDays.map((day) => (
                <Pressable
                  key={day.dateKey}
                  style={[styles.calendarChip, day.dateKey === selectedDate && styles.calendarChipActive]}
                  onPress={() => {
                    setSelectedDate(day.dateKey);
                    setAddTaskDateKey(day.dateKey);
                  }}
                >
                  <Text style={[styles.calendarChipLabel, day.dateKey === selectedDate && styles.calendarChipLabelActive]}>
                    {day.dayLabel.toUpperCase()}
                  </Text>
                  <Text style={styles.calendarChipSub}>
                    {new Date(`${day.dateKey}T00:00:00`).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                  </Text>
                  <Text style={styles.calendarChipCount}>
                    {day.completedCount}/{day.totalCount}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={styles.calendarSummary}>
              <View style={styles.calendarSummaryInfo}>
                <Text style={styles.calendarSummaryTitle}>{selectedDay?.longLabel ?? ''}</Text>
                <Text style={styles.calendarSummaryMeta}>
                  {selectedDay?.totalCount ?? 0} tâche(s) • {selectedDay?.completedCount ?? 0} terminée(s)
                </Text>
              </View>
              <Pressable style={styles.planButton} onPress={openPlanner}>
                <Ionicons name="calendar" size={18} color="#fff" />
                <Text style={styles.planButtonLabel}>Planifier</Text>
              </Pressable>
            </View>
          </View>

          <Section title="Tâches personnelles">
            {personalTasksSelected.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggle}
                actorName={me.displayName}
                partnerName={partner.displayName}
              />
            ))}
            {!personalTasksSelected.length ? <EmptyState message="Ajoute une action personnelle pour lancer la journée." /> : null}
          </Section>

          <Section title="Tâches du duo" subtitle="Checklist partagée">
            {duoTasksSelected.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={handleToggle}
                actorName={me.displayName}
                partnerName={partner.displayName}
              />
            ))}
            {!duoTasksSelected.length ? <EmptyState message="Propose une action à ton binôme pour booster le streak." /> : null}
          </Section>

          <View style={styles.quickActions}>
            <QuickAction icon="add-circle" label="Ajouter une tâche" onPress={openAddTask} />
            <QuickAction icon="swap-horizontal" label="Planifier" secondary onPress={openPlanner} />
          </View>

          <Pressable style={styles.closeButton} onPress={handleCloseDay}>
            <Text style={styles.closeButtonLabel}>Clore la journée</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </Pressable>
        </ScrollView>

        <FloatingActionButton label="Nouvelle tâche" onPress={openAddTask} />

        <Modal visible={isModalVisible} transparent animationType="slide">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Débrief du jour</Text>
              {closureSummary ? (
                <View style={styles.modalBody}>
                  <SummaryRow
                    label="Progression perso"
                    value={`${Math.round(closureSummary.personalCompletionRate * 100)}%`}
                  />
                  <SummaryRow
                    label="Progression duo"
                    value={`${Math.round(closureSummary.duoCompletionRate * 100)}%`}
                  />
                  <SummaryRow
                    label="Streak maintenu"
                    value={closureSummary.streakMaintained ? 'Oui🔥' : 'À rattraper'}
                  />
                  <SummaryRow
                    label="Parité ⭐"
                    value={closureSummary.parityAchieved ? 'Bonus obtenu' : 'Encore une chance demain'}
                  />
                </View>
              ) : null}
              <Pressable style={styles.modalButton} onPress={hideModal}>
                <Text style={styles.modalButtonLabel}>Compris !</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
        <AddTaskModal
          visible={isAddTaskVisible}
          onClose={closeAddTask}
          onSubmit={handleCreateTask}
          goals={goals}
        />
      </View>
    </SafeAreaView>
  );
}

const Section = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
    {children}
  </View>
);

const QuickAction = ({
  icon,
  label,
  secondary,
  onPress = () => {},
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  secondary?: boolean;
  onPress?: () => void;
}) => (
  <Pressable style={[styles.quickAction, secondary && styles.quickActionSecondary]} onPress={onPress}>
    <Ionicons name={icon} size={20} color={colors.highlight} />
    <Text style={[styles.quickActionLabel, secondary && styles.quickActionLabelSecondary]}>{label}</Text>
  </Pressable>
);

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={styles.summaryValue}>{value}</Text>
  </View>
);

const EmptyState = ({ message }: { message: string }) => (
  <View style={styles.emptyStateContainer}>
    <Text style={styles.emptyStateText}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  section: {
    marginBottom: 28,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionSubtitle: {
    marginTop: 4,
    color: colors.textSecondary,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  quickAction: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: colors.surface,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  quickActionSecondary: {
    backgroundColor: colors.surface,
    borderColor: colors.highlight,
  },
  quickActionLabel: {
    color: colors.textPrimary,
    fontWeight: '700',
    marginLeft: 8,
  },
  quickActionLabelSecondary: {
    color: colors.highlight,
  },
  closeButton: {
    marginTop: 24,
    backgroundColor: colors.highlight,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  closeButtonLabel: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    color: colors.textPrimary,
  },
  modalBody: {
    marginTop: 4,
  },
  modalButton: {
    marginTop: 24,
    backgroundColor: colors.surface,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  modalButtonLabel: {
    color: colors.highlight,
    textAlign: 'center',
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    color: colors.textSecondary,
  },
  summaryValue: {
    fontWeight: '600',
    color: colors.textPrimary,
  },
  emptyStateContainer: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
  },
  emptyStateText: {
    color: colors.textSecondary,
  },
});
