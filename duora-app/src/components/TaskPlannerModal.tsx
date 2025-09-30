import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '../theme/colors';
import { Task, TaskAssignment } from '../types';
	export interface PlannerDay {
  dateKey: string;
  dayLabel: string;
  longLabel: string;
  isToday: boolean;
  personalTasks: Task[];
  duoTasks: Task[];
  totalCount: number;
  completedCount: number;
}

interface TaskPlannerModalProps {
  visible: boolean;
  onClose: () => void;
  days: PlannerDay[];
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  onMoveTask: (taskId: string, dateKey: string) => void;
  onAddTask: (dateKey: string) => void;
}

export function TaskPlannerModal({
  visible,
  onClose,
  days,
  selectedDate,
  onSelectDate,
  onMoveTask,
  onAddTask,
}: TaskPlannerModalProps) {
  const [taskToMove, setTaskToMove] = useState<string | null>(null);

  const selectedDay = useMemo(() => days.find((day) => day.dateKey === selectedDate) ?? days[0], [days, selectedDate]);
  const handleClose = () => {
    setTaskToMove(null);
    onClose();
  };

  if (!selectedDay) {
    return (
      <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.emptyPlanner}>Aucune journée disponible.</Text>
            <Pressable style={styles.primaryButton} onPress={handleClose}>
              <Text style={styles.primaryButtonLabel}>Fermer</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    );
  }

  const renderTaskRow = (task: Task) => {
    const isExpanded = taskToMove === task.id;

    const moveChips = (
      <View style={styles.moveChipRow}>
        {days.map((day) => (
          <Pressable
            key={day.dateKey}
            style={[styles.moveChip, day.dateKey === selectedDate && styles.moveChipDisabled]}
            disabled={day.dateKey === (task.scheduledFor ?? selectedDate)}
            onPress={() => {
              onMoveTask(task.id, day.dateKey);
              setTaskToMove(null);
            }}
          >
            <Text
              style={[
                styles.moveChipLabel,
                day.dateKey === task.scheduledFor ? styles.moveChipLabelDisabled : null,
              ]}
            >
              {day.dayLabel}
            </Text>
          </Pressable>
        ))}
      </View>
    );

    return (
      <View key={task.id} style={styles.plannerTask}>
        <View style={styles.plannerTaskInfo}>
          <Text style={styles.plannerTaskTitle}>{task.title}</Text>
          <Text style={styles.plannerTaskMeta}>
            {task.category === 'duo' ? 'Duo' : 'Perso'} • {renderAssignmentLabel(task.assignment)}
          </Text>
        </View>
        <Pressable
          style={styles.moveButton}
          onPress={() => setTaskToMove((prev) => (prev === task.id ? null : task.id))}
        >
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'swap-horizontal'}
            size={18}
            color={colors.highlight}
          />
          <Text style={styles.moveButtonLabel}>{isExpanded ? 'Fermer' : 'Déplacer'}</Text>
        </Pressable>
        {isExpanded ? moveChips : null}
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Planificateur</Text>
            <Pressable onPress={handleClose} style={styles.closeButton}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
            {days.map((day) => (
              <Pressable
                key={day.dateKey}
                style={[styles.dayChip, day.dateKey === selectedDate && styles.dayChipActive]}
                onPress={() => {
                  onSelectDate(day.dateKey);
                  setTaskToMove(null);
                }}
              >
                <Text style={[styles.dayChipLabel, day.dateKey === selectedDate && styles.dayChipLabelActive]}>
                  {day.dayLabel}
                </Text>
                <Text style={styles.dayChipSub}>{formatDaySubLabel(day)}</Text>
                <Text style={styles.dayChipCount}>
                  {day.completedCount}/{day.totalCount}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.daySummary}>
            <Ionicons
              name={selectedDay.isToday ? 'calendar-outline' : 'calendar'}
              size={18}
              color={colors.highlight}
            />
            <Text style={styles.daySummaryText}>{selectedDay.longLabel}</Text>
          </View>

          <ScrollView style={styles.taskList}>
            <Text style={styles.sectionTitle}>Tâches personnelles</Text>
            {selectedDay.personalTasks.length === 0 ? (
              <Text style={styles.emptyText}>Rien de prévu ce jour-là.</Text>
            ) : (
              selectedDay.personalTasks.map(renderTaskRow)
            )}

            <Text style={[styles.sectionTitle, styles.sectionSpacing]}>Tâches du duo</Text>
            {selectedDay.duoTasks.length === 0 ? (
              <Text style={styles.emptyText}>Aucun engagement duo planifié.</Text>
            ) : (
              selectedDay.duoTasks.map(renderTaskRow)
            )}
          </ScrollView>

          <Pressable style={styles.primaryButton} onPress={() => onAddTask(selectedDay.dateKey)}>
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.primaryButtonLabel}>Ajouter une tâche à cette journée</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function renderAssignmentLabel(assignment: TaskAssignment) {
  switch (assignment) {
    case 'me':
      return 'Moi';
    case 'partner':
      return 'Binôme';
    case 'both':
      return 'Nous deux';
    default:
      return assignment;
  }
}

function formatDaySubLabel(day: PlannerDay) {
  const date = new Date(`${day.dateKey}T00:00:00`);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  dayRow: {
    gap: 12,
    paddingVertical: 8,
  },
  dayChip: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.outline,
    minWidth: 72,
    alignItems: 'center',
    gap: 4,
  },
  dayChipActive: {
    borderColor: colors.highlight,
    backgroundColor: `${colors.highlight}1A`,
  },
  dayChipLabel: {
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  dayChipLabelActive: {
    color: colors.highlight,
  },
  dayChipSub: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  dayChipCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  daySummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  daySummaryText: {
    fontWeight: '600',
    color: colors.textPrimary,
  },
  taskList: {
    flexGrow: 0,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    color: colors.textPrimary,
  },
  sectionSpacing: {
    marginTop: 16,
  },
  emptyText: {
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  plannerTask: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  plannerTaskInfo: {
    gap: 4,
  },
  plannerTaskTitle: {
    fontWeight: '600',
    color: colors.textPrimary,
  },
  plannerTaskMeta: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  moveButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: `${colors.highlight}1A`,
  },
  moveButtonLabel: {
    color: colors.highlight,
    fontWeight: '600',
  },
  moveChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  moveChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  moveChipDisabled: {
    opacity: 0.6,
  },
  moveChipLabel: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  moveChipLabelDisabled: {
    color: colors.textSecondary,
  },
  primaryButton: {
    marginTop: 4,
    backgroundColor: colors.highlight,
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonLabel: {
    color: '#fff',
    fontWeight: '700',
  },
  emptyPlanner: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginBottom: 16,
  },
});
