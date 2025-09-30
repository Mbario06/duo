import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FloatingActionButton } from '../components/FloatingActionButton';
import { GoalCard } from '../components/GoalCard';
import { useDuo } from '../context/DuoContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type GoalsScreenNavigation = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export function GoalsScreen() {
  const { goals, tasks, toggleGoalDuo, suggestedEvents, acceptSuggestedEvent } = useDuo();
  const navigation = useNavigation<GoalsScreenNavigation>();

  const openGoalDetail = useCallback(
    (goalId: string) => {
      navigation.navigate('GoalDetail', { goalId });
    },
    [navigation],
  );

  const handleEvent = useCallback(
    (eventId: string) => {
      const event = acceptSuggestedEvent(eventId);
      if (event) {
        Alert.alert('Ajouté à la to-do', `${event.title} est maintenant dans vos tâches du duo.`);
      }
    },
    [acceptSuggestedEvent],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Objectifs</Text>
          <Text style={styles.subtitle}>Visualise ta progression perso & duo</Text>

          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              linkedTaskCount={tasks.filter((task) => task.goalId === goal.id).length}
              onToggleDuo={toggleGoalDuo}
              onOpenDetail={openGoalDetail}
            />
          ))}

          <View style={styles.suggestionSection}>
            <Text style={styles.sectionTitle}>Événements duo suggérés</Text>
            {suggestedEvents.length === 0 ? (
              <Text style={styles.emptyState}>Vous êtes à jour 🎉</Text>
            ) : (
              suggestedEvents.map((event) => (
                  <View key={event.id} style={styles.suggestionCard}>
                    <View style={styles.suggestionHeader}>
                      <Ionicons name="sparkles" size={20} color={colors.secondary} />
                    <Text style={styles.suggestionTitle}>{event.title}</Text>
                  </View>
                  <Text style={styles.suggestionDescription}>{event.description}</Text>
                  <Text style={styles.suggestionMeta}>Action duo • Ajout en un clic</Text>
                  <Text style={styles.suggestionCta} onPress={() => handleEvent(event.id)}>
                    Ajouter à la to-do
                  </Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>
        <FloatingActionButton label="Nouvel objectif" onPress={() => {}} />
      </View>
    </SafeAreaView>
  );
}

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
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    color: colors.textPrimary,
  },
  suggestionSection: {
    marginTop: 28,
    marginBottom: 80,
  },
  suggestionCard: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  suggestionTitle: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  suggestionDescription: {
    color: colors.textSecondary,
    marginBottom: 8,
  },
  suggestionMeta: {
    color: `${colors.textSecondary}99`,
    fontSize: 12,
    marginBottom: 12,
  },
  suggestionCta: {
    color: colors.secondary,
    fontWeight: '700',
  },
  emptyState: {
    color: colors.textSecondary,
  },
});
