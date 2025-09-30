import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '../theme/colors';
import { Goal, TaskAssignment, TaskCategory } from '../types';

type AddTaskModalProps = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (input: {
    title: string;
    category: TaskCategory;
    assignment: TaskAssignment;
    contributesToStreak: boolean;
    goalId?: string;
    description?: string;
    scheduledFor: string;
  }) => void;
  goals: Goal[];
  defaultDateKey: string;
};

const assignmentOptions: { label: string; value: TaskAssignment }[] = [
  { label: 'Moi', value: 'me' },
  { label: 'Binôme', value: 'partner' },
  { label: 'Tous les deux', value: 'both' },
];

export function AddTaskModal({ visible, onClose, onSubmit, goals, defaultDateKey }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('personal');
  const [assignment, setAssignment] = useState<TaskAssignment>('me');
  const [goalId, setGoalId] = useState<string | undefined>(undefined);
  const [contributes, setContributes] = useState<boolean>(true);
  const [scheduledFor, setScheduledFor] = useState<string>(defaultDateKey);

  const availableGoals = useMemo(
    () => goals.filter((goal) => (category === 'duo' ? goal.isDuoGoal : true)),
    [goals, category],
  );

  const dateOptions = useMemo(() => {
    const base = new Date(`${defaultDateKey}T00:00:00`);
    return Array.from({ length: 10 }, (_, index) => {
      const date = new Date(base);
      date.setDate(base.getDate() + index);
      const key = date.toISOString().slice(0, 10);
      const label = date.toLocaleDateString('fr-FR', { weekday: 'short' });
      const day = date.getDate();
      return { key, label: `${label} ${day}` };
    });
  }, [defaultDateKey]);

  useEffect(() => {
    if (visible) {
      setScheduledFor(defaultDateKey);
    }
  }, [visible, defaultDateKey]);

  useEffect(() => {
    if (category === 'personal') {
      setAssignment('me');
      setGoalId(undefined);
    } else if (category === 'duo' && assignment === 'me') {
      setAssignment('both');
    }
  }, [category, assignment]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('personal');
    setAssignment('me');
    setGoalId(undefined);
    setContributes(true);
    setScheduledFor(defaultDateKey);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      return;
    }

    const payload = {
      title,
      category,
      assignment: category === 'personal' ? 'me' : assignment,
      contributesToStreak: contributes,
      goalId,
      description,
    };

    onSubmit(payload);
    resetForm();
    onClose();
  };

  const renderAssignmentPills = () => {
    if (category !== 'duo') {
      return null;
    }

    return (
      <View style={styles.pillRow}>
        {assignmentOptions.map((option) => (
          <Pressable
            key={option.value}
            style={[styles.pill, assignment === option.value && styles.pillActive]}
            onPress={() => setAssignment(option.value)}
          >
            <Text style={[styles.pillLabel, assignment === option.value && styles.pillLabelActive]}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  };

  const renderGoalSelector = () => (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>Objectif associé</Text>
      <View style={styles.goalList}>
        {availableGoals.length === 0 ? (
          <Text style={styles.emptyGoalText}>Aucun objectif disponible pour cette catégorie.</Text>
        ) : (
          availableGoals.map((goal) => (
            <Pressable
              key={goal.id}
              style={[styles.goalChip, goalId === goal.id && styles.goalChipActive]}
              onPress={() => setGoalId((prev) => (prev === goal.id ? undefined : goal.id))}
            >
              <Text style={[styles.goalChipLabel, goalId === goal.id && styles.goalChipLabelActive]}>
                {goal.title}
              </Text>
            </Pressable>
          ))
        )}
      </View>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <KeyboardAvoidingView
          behavior={Platform.select({ ios: 'padding', android: undefined })}
          style={styles.sheetContainer}
        >
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Nouvelle tâche</Text>
              <Pressable onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Titre</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Session mobilité"
                placeholderTextColor={colors.textSecondary}
                value={title}
                onChangeText={setTitle}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Ajoute un détail ou un lien"
                placeholderTextColor={colors.textSecondary}
                value={description}
                onChangeText={setDescription}
                multiline
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Planifier pour</Text>
              <View style={styles.dateRow}>
                {dateOptions.map((option) => (
                  <Pressable
                    key={option.key}
                    style={[styles.dateChip, scheduledFor === option.key && styles.dateChipActive]}
                    onPress={() => setScheduledFor(option.key)}
                  >
                    <Text
                      style={[styles.dateChipLabel, scheduledFor === option.key && styles.dateChipLabelActive]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Type de tâche</Text>
              <View style={styles.segmentRow}>
                <Pressable
                  style={[styles.segment, category === 'personal' && styles.segmentActive]}
                  onPress={() => {
                    setCategory('personal');
                    setAssignment('me');
                    setGoalId(undefined);
                  }}
                >
                  <Text style={[styles.segmentLabel, category === 'personal' && styles.segmentLabelActive]}>Perso</Text>
                </Pressable>
                <Pressable
                  style={[styles.segment, category === 'duo' && styles.segmentActive]}
                  onPress={() => {
                    setCategory('duo');
                    setAssignment('both');
                    setGoalId(undefined);
                  }}
                >
                  <Text style={[styles.segmentLabel, category === 'duo' && styles.segmentLabelActive]}>Duo</Text>
                </Pressable>
              </View>
            </View>

            {renderAssignmentPills()}
            {renderGoalSelector()}

            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <Ionicons name="flame" size={18} color={contributes ? colors.highlight : colors.textSecondary} />
                <Text style={styles.switchLabelText}>Contribue au streak</Text>
              </View>
              <Pressable
                accessibilityRole="switch"
                onPress={() => setContributes((prev) => !prev)}
                style={[styles.switchToggle, contributes && styles.switchToggleActive]}
              >
                <View style={[styles.switchThumb, contributes && styles.switchThumbActive]} />
              </Pressable>
            </View>

            <Pressable style={styles.submitButton} onPress={handleSubmit}>
              <Ionicons name="checkmark" size={18} color="#fff" />
              <Text style={styles.submitLabel}>Ajouter</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    width: '100%',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.outline,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontWeight: '600',
    color: colors.textSecondary,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.textPrimary,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
  },
  segmentActive: {
    borderColor: colors.highlight,
    backgroundColor: `${colors.highlight}1A`,
  },
  segmentLabel: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  segmentLabelActive: {
    color: colors.highlight,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  pillActive: {
    borderColor: colors.highlight,
    backgroundColor: `${colors.highlight}1A`,
  },
  pillLabel: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  pillLabelActive: {
    color: colors.highlight,
    fontWeight: '600',
  },
  goalList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dateChipActive: {
    borderColor: colors.highlight,
    backgroundColor: `${colors.highlight}1A`,
  },
  dateChipLabel: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  dateChipLabelActive: {
    color: colors.highlight,
    fontWeight: '600',
  },
  goalChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  goalChipActive: {
    borderColor: colors.highlight,
    backgroundColor: `${colors.highlight}1A`,
  },
  goalChipLabel: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  goalChipLabelActive: {
    color: colors.highlight,
    fontWeight: '600',
  },
  emptyGoalText: {
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  switchLabelText: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  switchToggle: {
    width: 46,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  switchToggleActive: {
    borderColor: colors.highlight,
    backgroundColor: `${colors.highlight}1A`,
  },
  switchThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.textSecondary,
    alignSelf: 'flex-start',
  },
  switchThumbActive: {
    backgroundColor: colors.highlight,
    alignSelf: 'flex-end',
  },
  submitButton: {
    marginTop: 8,
    backgroundColor: colors.highlight,
    borderRadius: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitLabel: {
    color: '#fff',
    fontWeight: '700',
  },
});
