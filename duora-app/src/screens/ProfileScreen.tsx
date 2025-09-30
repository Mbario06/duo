import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useDuo } from '../context/DuoContext';
import { colors } from '../theme/colors';

const languageOptions = ['Français', 'English'];
const themeOptions = ['Clair', 'Sombre', 'Auto'];
const privacyOptions = [
  {
    key: 'detail',
    label: 'Détail complet',
    description: 'Ton binôme voit toutes tes tâches et progrès.',
  },
  {
    key: 'summary',
    label: 'Résumé',
    description: 'Partage uniquement un résumé quotidien.',
  },
  {
    key: 'private',
    label: 'Privé',
    description: 'Les objectifs non terminés restent visibles seulement pour toi.',
  },
];

export function ProfileScreen() {
  const { users, activeUserId, duoStats } = useDuo();
  const me = users[activeUserId];

  const [notificationSettings, setNotificationSettings] = useState({
    tasks: true,
    streak: true,
    weeklyDigest: false,
  });

  const [preferences, setPreferences] = useState({
    language: languageOptions[0],
    theme: themeOptions[1],
    timezone: me.timezone,
    privacy: 'summary',
  });

  const reliabilityPercent = useMemo(
    () => `${Math.round(duoStats.reliability14Day * 100)}%`,
    [duoStats.reliability14Day],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarEmoji}>{me.avatar}</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>{me.displayName}</Text>
            <Text style={styles.subtitle}>Profil & réglages personnels</Text>
          </View>
          <Pressable style={styles.editButton}>
            <Ionicons name="create" size={18} color={colors.highlight} />
            <Text style={styles.editLabel}>Modifier</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <InfoCard
            icon="flame"
            label="Reliabilité duo"
            value={reliabilityPercent}
            accent={colors.secondary}
          />
          <InfoCard
            icon="qr-code"
            label="Code duo"
            value={duoStats.sharedCode}
            accent={colors.primary}
          />
        </View>

        <Section title="Notifications">
          <ToggleRow
            icon="checkbox"
            label="Rappels de tâches"
            value={notificationSettings.tasks}
            onChange={(value) => setNotificationSettings((prev) => ({ ...prev, tasks: value }))}
          />
          <ToggleRow
            icon="flame"
            label="Alertes streak"
            value={notificationSettings.streak}
            onChange={(value) => setNotificationSettings((prev) => ({ ...prev, streak: value }))}
          />
          <ToggleRow
            icon="calendar"
            label="Résumé hebdo"
            value={notificationSettings.weeklyDigest}
            onChange={(value) => setNotificationSettings((prev) => ({ ...prev, weeklyDigest: value }))}
          />
        </Section>

        <Section title="Préférences">
          <PreferenceRow
            icon="earth"
            label="Langue"
            options={languageOptions}
            activeOption={preferences.language}
            onSelect={(language) => setPreferences((prev) => ({ ...prev, language }))}
          />
          <PreferenceRow
            icon="contrast"
            label="Thème"
            options={themeOptions}
            activeOption={preferences.theme}
            onSelect={(theme) => setPreferences((prev) => ({ ...prev, theme }))}
          />
          <StaticRow icon="time" label="Fuseau horaire" value={preferences.timezone} />
        </Section>

        <Section title="Confidentialité">
          {privacyOptions.map((option) => (
            <PrivacyOption
              key={option.key}
              label={option.label}
              description={option.description}
              selected={preferences.privacy === option.key}
              onPress={() => setPreferences((prev) => ({ ...prev, privacy: option.key }))}
            />
          ))}
        </Section>

        <Section title="Support & aide">
          <ActionRow icon="help-circle" label="Centre d’aide" onPress={() => {}} />
          <ActionRow icon="chatbubbles" label="Contacter le support" onPress={() => {}} />
          <ActionRow icon="document-text" label="CGU & politique de confidentialité" onPress={() => {}} />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.sectionBody}>{children}</View>
  </View>
);

const InfoCard = ({
  icon,
  label,
  value,
  accent,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  accent: string;
}) => (
  <View style={[styles.infoCard, { borderColor: accent }]}> 
    <View style={[styles.infoCardIcon, { backgroundColor: `${accent}15` }]}> 
      <Ionicons name={icon} size={18} color={accent} />
    </View>
    <Text style={styles.infoCardValue}>{value}</Text>
    <Text style={styles.infoCardLabel}>{label}</Text>
  </View>
);

const ToggleRow = ({
  icon,
  label,
  value,
  onChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) => (
  <View style={styles.toggleRow}>
    <View style={styles.toggleLabel}>
      <Ionicons name={icon} size={18} color={colors.secondary} />
      <Text style={styles.toggleText}>{label}</Text>
    </View>
    <Switch value={value} onValueChange={onChange} />
  </View>
);

const PreferenceRow = ({
  icon,
  label,
  options,
  activeOption,
  onSelect,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  options: string[];
  activeOption: string;
  onSelect: (value: string) => void;
}) => (
  <View style={styles.preferenceRow}>
    <View style={styles.preferenceHeader}>
      <Ionicons name={icon} size={18} color={colors.textSecondary} />
      <Text style={styles.preferenceLabel}>{label}</Text>
    </View>
    <View style={styles.preferencePills}>
      {options.map((option) => (
        <Pressable
          key={option}
          style={[styles.pill, activeOption === option && styles.pillActive]}
          onPress={() => onSelect(option)}
        >
          <Text style={[styles.pillLabel, activeOption === option && styles.pillLabelActive]}>{option}</Text>
        </Pressable>
      ))}
    </View>
  </View>
);

const StaticRow = ({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) => (
  <View style={styles.staticRow}>
    <View style={styles.staticLeft}>
      <Ionicons name={icon} size={18} color={colors.textSecondary} />
      <Text style={styles.staticLabel}>{label}</Text>
    </View>
    <Text style={styles.staticValue}>{value}</Text>
  </View>
);

const PrivacyOption = ({
  label,
  description,
  selected,
  onPress,
}: {
  label: string;
  description: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable style={[styles.privacyOption, selected && styles.privacyOptionActive]} onPress={onPress}>
    <View style={styles.privacyHeader}>
      <Text style={styles.privacyLabel}>{label}</Text>
      {selected ? <Ionicons name="checkmark-circle" size={18} color={colors.primary} /> : null}
    </View>
    <Text style={styles.privacyDescription}>{description}</Text>
  </Pressable>
);

const ActionRow = ({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) => (
  <Pressable style={styles.actionRow} onPress={onPress}>
    <View style={styles.actionLeft}>
      <Ionicons name={icon} size={18} color={colors.secondary} />
      <Text style={styles.actionLabel}>{label}</Text>
    </View>
    <Ionicons name="chevron-forward" size={18} color={`${colors.textSecondary}80`} />
  </Pressable>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 48,
  },
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: colors.outline,
  },
  avatarEmoji: {
    fontSize: 32,
  },
  headerText: {
    flex: 1,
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
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.highlight,
  },
  editLabel: {
    color: colors.highlight,
    fontWeight: '600',
    marginLeft: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  infoCard: {
    width: '48%',
    borderWidth: 1,
    borderRadius: 18,
    backgroundColor: colors.surface,
    padding: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
    borderColor: colors.outline,
  },
  infoCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    backgroundColor: colors.surfaceMuted,
  },
  infoCardValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  infoCardLabel: {
    marginTop: 6,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    color: colors.textPrimary,
  },
  sectionBody: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toggleText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  preferenceRow: {
    gap: 10,
  },
  preferenceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  preferenceLabel: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  preferencePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: `${colors.primaryDark}30`,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  pillActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  pillLabel: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  pillLabelActive: {
    color: colors.primaryDark,
    fontWeight: '600',
  },
  staticRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  staticLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  staticLabel: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  staticValue: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  privacyOption: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${colors.primaryDark}30`,
    padding: 16,
    gap: 6,
    backgroundColor: colors.surface,
  },
  privacyOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  privacyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  privacyLabel: {
    fontWeight: '600',
    color: colors.textPrimary,
  },
  privacyDescription: {
    color: colors.textSecondary,
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionLabel: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
});
