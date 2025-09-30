import { RouteProp, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDuo } from '../context/DuoContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

export function GoalDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'GoalDetail'>>();
  const { goalId } = route.params;
  const { goals, goalHistory, tasks } = useDuo();

  const goal = goals.find((item) => item.id === goalId);
  const history = goalHistory[goalId] ?? [];
  const relatedTasks = tasks.filter((task) => task.goalId === goalId);

  if (!goal) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.fallback}>
          <Text style={styles.fallbackText}>Objectif introuvable.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>{goal.title}</Text>
        <Text style={styles.subtitle}>{goal.cadence}</Text>

        <View style={styles.progressCard}>
          <Text style={styles.sectionLabel}>Progression</Text>
          <Text style={styles.progressValue}>
            {goal.progressCount}/{goal.targetCount}
          </Text>
          <Text style={styles.progressHint}>
            Niveau {goal.level} • {goal.xp} XP
          </Text>
          <View style={[styles.duoBadge, goal.isDuoGoal ? styles.duoBadgeActive : styles.duoBadgeInactive]}>
            <Ionicons
              name={goal.isDuoGoal ? 'people' : 'people-outline'}
              size={16}
              color={goal.isDuoGoal ? colors.highlight : colors.textSecondary}
            />
            <Text
              style={[styles.duoBadgeText, goal.isDuoGoal ? styles.duoBadgeTextActive : styles.duoBadgeTextInactive]}
            >
              {goal.isDuoGoal ? 'Objectif duo activé' : 'Objectif duo inactif'}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Tâches liées</Text>
          {relatedTasks.map((task) => (
            <View key={task.id} style={styles.taskRow}>
              <Text style={styles.taskTitle}>{task.title}</Text>
              <Text style={styles.taskMeta}>{task.assignment === 'both' ? 'Tous les deux' : task.assignment}</Text>
            </View>
          ))}
          {relatedTasks.length === 0 ? <Text style={styles.emptyText}>Pas encore de tâches rattachées.</Text> : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Historique des accomplissements</Text>
          {history.map((entry) => (
            <View key={entry.id} style={styles.historyRow}>
              <Text style={styles.historyDate}>{entry.date}</Text>
              <Text style={styles.historySummary}>{entry.summary}</Text>
            </View>
          ))}
          {history.length === 0 ? <Text style={styles.emptyText}>Aucun accomplissement enregistré.</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    marginTop: 4,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  progressCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  progressValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.highlight,
    marginTop: 12,
  },
  progressHint: {
    color: colors.textSecondary,
    marginTop: 6,
  },
  duoBadge: {
    marginTop: 16,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  duoBadgeActive: {
    borderColor: colors.highlight,
    backgroundColor: `${colors.highlight}1A`,
  },
  duoBadgeInactive: {
    borderColor: colors.outline,
    backgroundColor: colors.surface,
  },
  duoBadgeText: {
    fontWeight: '600',
  },
  duoBadgeTextActive: {
    color: colors.highlight,
  },
  duoBadgeTextInactive: {
    color: colors.textSecondary,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },
  taskRow: {
    marginBottom: 12,
  },
  taskTitle: {
    fontWeight: '600',
    color: colors.textPrimary,
  },
  taskMeta: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  historyRow: {
    marginBottom: 12,
  },
  historyDate: {
    fontWeight: '600',
    color: colors.secondary,
  },
  historySummary: {
    color: colors.textPrimary,
    marginTop: 4,
  },
  emptyText: {
    color: colors.textSecondary,
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: colors.textSecondary,
  },
});
