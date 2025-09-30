import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Goal } from '../types';
import { colors } from '../theme/colors';

interface GoalCardProps {
  goal: Goal;
  onToggleDuo: (goalId: string, isDuo: boolean) => void;
  onOpenDetail?: (goalId: string) => void;
  linkedTaskCount: number;
}

function GoalCardComponent({ goal, onToggleDuo, onOpenDetail, linkedTaskCount }: GoalCardProps) {
  const progressRatio = Math.min(goal.progressCount / goal.targetCount, 1);
  const percent = Math.round(progressRatio * 100);

  return (
    <Pressable style={styles.container} onPress={() => onOpenDetail?.(goal.id)}>
      <View style={styles.header}>
        <Text style={styles.title}>{goal.title}</Text>
        <View style={styles.levelBadge}>
          <Ionicons name="flash" size={14} color={colors.primaryDark} />
          <Text style={styles.levelText}>Niv. {goal.level}</Text>
        </View>
      </View>
      <Text style={styles.cadence}>{goal.cadence}</Text>

      <View style={styles.progressRow}>
        <View style={styles.progressBarBackground}>
          <View style={[styles.progressBarFill, { width: `${percent}%` }]} />
        </View>
        <Text style={styles.progressLabel}>
          {goal.progressCount}/{goal.targetCount}
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <Text style={styles.tasksLabel}>{linkedTaskCount} tâche(s) liées</Text>
          <View style={styles.xpBadge}>
            <Ionicons name="star" size={14} color={colors.secondary} />
            <Text style={styles.xpLabel}>{goal.xp} XP</Text>
          </View>
        </View>
        <View style={styles.switchRow}>
          <Ionicons
            name="people"
            size={18}
            color={goal.isDuoGoal ? colors.highlight : colors.textSecondary}
          />
          <Switch
            value={goal.isDuoGoal}
            onValueChange={(value) => onToggleDuo(goal.id, value)}
            thumbColor={goal.isDuoGoal ? colors.highlight : '#f4f3f4'}
            trackColor={{ false: '#D1D1D1', true: `${colors.highlight}33` }}
          />
        </View>
      </View>
    </Pressable>
  );
}

export const GoalCard = memo(GoalCardComponent);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  levelText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
  cadence: {
    marginTop: 6,
    color: colors.textSecondary,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 12,
  },
  progressBarBackground: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    backgroundColor: `${colors.primaryLight}55`,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  progressLabel: {
    fontWeight: '600',
    color: colors.textPrimary,
  },
  footer: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    gap: 6,
  },
  tasksLabel: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  xpLabel: {
    color: colors.secondary,
    fontWeight: '700',
    fontSize: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
