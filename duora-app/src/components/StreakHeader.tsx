import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { StreakSnapshot, User } from '../types';
import { colors } from '../theme/colors';

interface StreakHeaderProps {
  title: string;
  streak: StreakSnapshot;
  users: User[];
}

export function StreakHeader({ title, streak, users }: StreakHeaderProps) {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>🔥 J+{streak.currentCount}</Text>
      </View>
      <View style={styles.avatars}>
        {users.map((user, index) => (
          <View key={user.id} style={[styles.avatar, { marginLeft: index === 0 ? 0 : -16 }]}>
            <Text style={styles.avatarEmoji}>{user.avatar}</Text>
          </View>
        ))}
      </View>
      <View style={styles.badge}>
        <Ionicons name="flame" size={18} color="#fff" />
        <Text style={styles.badgeLabel}>Win streak</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textSecondary,
    marginTop: 4,
    fontSize: 16,
  },
  avatars: {
    flexDirection: 'row',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.outline,
  },
  avatarEmoji: {
    fontSize: 22,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.highlight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  badgeLabel: {
    color: colors.textPrimary,
    fontWeight: '600',
    marginLeft: 6,
  },
});
