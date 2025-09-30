import { Ionicons } from '@expo/vector-icons';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Task } from '../types';
import { colors } from '../theme/colors';

interface TaskItemProps {
  task: Task;
  onToggle: (taskId: string) => void;
  actorName: string;
  partnerName: string;
}

const badgeTones = {
  duo: { backgroundColor: colors.primary },
  me: { backgroundColor: colors.secondary },
  partner: { backgroundColor: colors.primaryLight },
  streak: { backgroundColor: colors.accent },
};

type BadgeTone = keyof typeof badgeTones;

function TaskItemComponent({ task, onToggle, actorName, partnerName }: TaskItemProps) {
  const isCompleted = Boolean(task.completedBy);

  const completedLabel = useMemo(() => {
    if (task.category !== 'duo' || !task.completedBy) {
      return undefined;
    }

    const name = task.completedBy.userId === 'me' ? actorName : partnerName;
    const time = new Date(task.completedBy.completedAt).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    return `✔️ fait par ${name} à ${time}`;
  }, [task.completedBy, actorName, partnerName]);

  return (
    <Pressable onPress={() => onToggle(task.id)} style={[styles.container, isCompleted && styles.completed]}>
      <View style={styles.header}>
        <View style={[styles.icon, isCompleted && styles.iconCompleted]}>
          {isCompleted ? (
            <Ionicons name="checkmark" size={16} color="#fff" />
          ) : (
            <Ionicons name="ellipse-outline" size={16} color="#A0A0A0" />
          )}
        </View>
        <View style={styles.content}>
          <Text style={[styles.title, isCompleted && styles.titleCompleted]}>{task.title}</Text>
          {task.scheduledTime ? <Text style={styles.meta}>{task.scheduledTime}</Text> : null}
          {task.recurringRule ? <Text style={styles.meta}>{task.recurringRule}</Text> : null}
          {task.description ? <Text style={styles.meta}>{task.description}</Text> : null}
          {completedLabel ? <Text style={styles.completedLabel}>{completedLabel}</Text> : null}
        </View>
      </View>
      <View style={styles.badges}>
        {task.assignment === 'both' ? (
          <Badge label="Tous les deux" tone="duo" />
        ) : (
          <Badge
            label={task.assignment === 'me' ? actorName : partnerName}
            tone={task.assignment === 'me' ? 'me' : 'partner'}
          />
        )}
      </View>
    </Pressable>
  );
}

const Badge = ({ label, tone }: { label: string; tone: BadgeTone }) => (
  <View style={[styles.badge, badgeTones[tone]]}>
    <Text style={styles.badgeLabel}>{label}</Text>
  </View>
);

export const TaskItem = memo(TaskItemComponent);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  completed: {
    opacity: 0.6,
  },
  header: {
    flexDirection: 'row',
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primaryLight,
    marginRight: 12,
  },
  iconCompleted: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  meta: {
    color: colors.textSecondary,
    marginTop: 4,
    fontSize: 13,
  },
  completedLabel: {
    color: colors.success,
    fontSize: 13,
    marginTop: 8,
  },
  badges: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeLabel: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
});
