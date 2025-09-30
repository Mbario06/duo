import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDuo } from '../context/DuoContext';
import { colors } from '../theme/colors';

export function DuoScreen() {
  const { streak, duoStats, users, tasks, goals, nudges } = useDuo();

  const streakContribution = tasks.filter((task) => task.contributesToStreak && task.completedBy).length;
  const parityDays = streak.calendar.filter((entry) => entry.parity).length;

  const me = users.me;
  const partner = users.partner;

  const progressByUser = {
    [me.id]: tasks.filter((task) => task.completedBy?.userId === me.id).length,
    [partner.id]: tasks.filter((task) => task.completedBy?.userId === partner.id).length,
  };

  const goalTargetSum = goals.reduce((acc, goal) => acc + goal.targetCount, 0);
  const goalProgressSum = goals.reduce((acc, goal) => acc + goal.progressCount, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Duo</Text>
          <Text style={styles.subtitle}>Streak commune & comparatif bienveillant</Text>
        </View>

        <View style={styles.streakCard}>
          <Text style={styles.streakLabel}>Win streak commune</Text>
          <Text style={styles.streakValue}>🔥 J+{streak.currentCount}</Text>
          <Text style={styles.streakMeta}>Meilleur run : {streak.bestCount} jours</Text>

          <View style={styles.calendarRow}>
            {streak.calendar.map((entry) => (
              <View key={entry.date} style={styles.calendarEntry}>
                <Text style={styles.calendarDate}>{new Date(entry.date).getDate()}</Text>
                <View
                  style={[
                    styles.calendarDot,
                    entry.status === 'maintained' ? styles.calendarDotActive : styles.calendarDotInactive,
                  ]}
                />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.statsGrid}>
          <InfoCard
            title="Fiabilité duo (14j)"
            value={`${Math.round(duoStats.reliability14Day * 100)}%`}
            icon="shield-checkmark"
            accentColor={colors.primaryDark}
          />
          <InfoCard
            title="Contributions streak"
            value={`${streakContribution}`}
            icon="flame"
            accentColor={colors.secondary}
          />
          <InfoCard
            title="Parité ⭐"
            value={`${parityDays} jours`}
            icon="star"
            accentColor={colors.primaryLight}
          />
          <InfoCard
            title="Progression globale"
            value={`${goalProgressSum}/${goalTargetSum}`}
            icon="bar-chart"
            accentColor={colors.accent}
          />
        </View>

        <View style={styles.comparisonCard}>
          <Text style={styles.sectionTitle}>Comparatif bienveillant</Text>
          <ComparisonRow
            label={me.displayName}
            value={progressByUser[me.id]}
            highlight
            icon={me.avatar}
          />
          <ComparisonRow label={partner.displayName} value={progressByUser[partner.id]} icon={partner.avatar} />
          <Text style={styles.comparisonHint}>Met en avant les points forts de chacun pour encourager l’équilibre.</Text>
        </View>

        <View style={styles.nudgeSection}>
          <Text style={styles.sectionTitle}>Interactions rapides</Text>
          <View style={styles.nudgeRow}>
            {nudges.map((nudge, index) => (
              <View key={nudge.id} style={[styles.nudgeButton, index % 2 === 0 ? styles.nudgeButtonPrimary : null]}>
                <Text style={[styles.nudgeLabel, index % 2 === 0 ? styles.nudgeLabelPrimary : null]}>{nudge.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.duoInfo}>
          <Text style={styles.sectionTitle}>Infos binôme</Text>
          <View style={styles.infoRow}>
            <Ionicons name="people" size={18} color={colors.secondary} />
            <Text style={styles.infoText}>
              {me.displayName} & {partner.displayName}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="qr-code" size={18} color={colors.secondary} />
            <Text style={styles.infoText}>Code duo : {duoStats.sharedCode}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="time" size={18} color={colors.secondary} />
            <Text style={styles.infoText}>Fuseau : {me.timezone}</Text>
          </View>
          <Text style={styles.linkLike}>Remplacer le binôme</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const InfoCard = ({
  title,
  value,
  icon,
  accentColor,
}: {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentColor: string;
}) => (
  <View style={[styles.infoCard, { borderColor: accentColor }]}>
    <View style={[styles.infoIcon, { backgroundColor: `${accentColor}22` }]}> 
      <Ionicons name={icon} size={18} color={accentColor} />
    </View>
    <Text style={styles.infoValue}>{value}</Text>
    <Text style={styles.infoTitle}>{title}</Text>
  </View>
);

const ComparisonRow = ({ label, value, highlight, icon }: { label: string; value: number; highlight?: boolean; icon: string }) => (
  <View style={[styles.comparisonRow, highlight && styles.comparisonHighlight]}>
    <Text style={styles.comparisonIcon}>{icon}</Text>
    <Text style={styles.comparisonLabel}>{label}</Text>
    <Text style={styles.comparisonValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  streakCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 5,
  },
  streakLabel: {
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: 8,
  },
  streakValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.highlight,
  },
  streakMeta: {
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  calendarEntry: {
    alignItems: 'center',
  },
  calendarDate: {
    color: colors.textSecondary,
    marginBottom: 6,
  },
  calendarDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  calendarDotActive: {
    backgroundColor: colors.secondary,
  },
  calendarDotInactive: {
    backgroundColor: colors.surfaceMuted,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  infoCard: {
    width: '48%',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    backgroundColor: colors.surface,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
    borderColor: colors.outline,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  infoTitle: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  comparisonCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    color: colors.textPrimary,
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  comparisonHighlight: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  comparisonIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  comparisonLabel: {
    flex: 1,
    fontSize: 16,
    color: colors.textPrimary,
  },
  comparisonValue: {
    fontWeight: '700',
    color: colors.secondary,
  },
  comparisonHint: {
    marginTop: 12,
    color: colors.textSecondary,
    fontSize: 13,
  },
  nudgeSection: {
    marginBottom: 24,
  },
  nudgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  nudgeButton: {
    backgroundColor: colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginRight: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  nudgeButtonPrimary: {
    backgroundColor: colors.surface,
    borderColor: colors.highlight,
  },
  nudgeLabel: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  nudgeLabelPrimary: {
    color: colors.highlight,
  },
  duoInfo: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    marginLeft: 10,
    color: colors.textPrimary,
  },
  linkLike: {
    marginTop: 12,
    color: colors.secondary,
    fontWeight: '700',
  },
});
