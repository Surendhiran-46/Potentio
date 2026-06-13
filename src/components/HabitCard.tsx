import { StyleSheet, Text, View } from 'react-native';

import type { Habit } from '@/src/types/habit';

type HabitCardProps = Pick<Habit, 'title' | 'status' | 'weight'>;

const statusLabels = {
  pending: 'Pending',
  completed: 'Completed',
  missed: 'Missed',
  locked: 'Locked',
};

const statusSymbols = {
  pending: '',
  completed: '✓',
  missed: '!',
  locked: '•',
};

export function HabitCard({ title, status, weight }: HabitCardProps) {
  return (
    <View style={[styles.card, styles[`${status}Card`]]}>
      <View style={[styles.statusCircle, styles[`${status}Circle`]]}>
        {statusSymbols[status] ? <Text style={styles.statusSymbol}>{statusSymbols[status]}</Text> : null}
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={[styles.meta, styles[`${status}Text`]]}>{statusLabels[status]}</Text>
      </View>

      <View style={[styles.weightBadge, styles[`${status}Badge`]]}>
        <Text style={[styles.weightText, styles[`${status}Text`]]}>{weight} pts</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E0D8',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  pendingCard: {
    borderColor: '#E7E0D8',
  },
  completedCard: {
    borderColor: '#BFD7C5',
  },
  missedCard: {
    backgroundColor: '#FFF7F3',
    borderColor: '#E7B9A8',
  },
  lockedCard: {
    backgroundColor: '#F4F2EF',
    borderColor: '#D6CFC7',
  },
  statusCircle: {
    alignItems: 'center',
    borderColor: '#B8AA9D',
    borderRadius: 12,
    borderWidth: 2,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  pendingCircle: {
    borderColor: '#B8AA9D',
  },
  completedCircle: {
    backgroundColor: '#2F6B43',
    borderColor: '#2F6B43',
  },
  missedCircle: {
    backgroundColor: '#A5482B',
    borderColor: '#A5482B',
  },
  lockedCircle: {
    backgroundColor: '#7D746B',
    borderColor: '#7D746B',
  },
  statusSymbol: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#1F1A17',
    fontSize: 16,
    fontWeight: '700',
  },
  meta: {
    color: '#8A8178',
    fontSize: 13,
    marginTop: 4,
  },
  pendingText: {
    color: '#8A8178',
  },
  completedText: {
    color: '#2F6B43',
  },
  missedText: {
    color: '#A5482B',
  },
  lockedText: {
    color: '#6B625A',
  },
  weightBadge: {
    backgroundColor: '#F1ECE6',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pendingBadge: {
    backgroundColor: '#F1ECE6',
  },
  completedBadge: {
    backgroundColor: '#E7F2E9',
  },
  missedBadge: {
    backgroundColor: '#F8E7E0',
  },
  lockedBadge: {
    backgroundColor: '#E8E3DE',
  },
  weightText: {
    color: '#5F574F',
    fontSize: 12,
    fontWeight: '700',
  },
});
