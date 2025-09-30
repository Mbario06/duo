import { Ionicons } from '@expo/vector-icons';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

interface FloatingActionButtonProps {
  label?: string;
  onPress?: () => void;
}

export function FloatingActionButton({ label = 'Ajouter', onPress }: FloatingActionButtonProps) {
  const handlePress = useCallback(() => {
    onPress?.();
  }, [onPress]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.button} onPress={handlePress} accessibilityRole="button">
        <Ionicons name="add" size={24} color="#fff" />
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 28,
    paddingHorizontal: 20,
    paddingVertical: 14,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  label: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 16,
  },
});
