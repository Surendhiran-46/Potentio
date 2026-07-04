import { StyleSheet, Text, View } from 'react-native';

import type { Habit } from '@/src/types/habit';

type HabitCardProps = Pick<Habit, 'title' | 'status' | 'weight' | 'availableFromTime' | 'dueByTime'> & {
  isOverdue?: boolean;
};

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

export function HabitCard({ title, status, weight, availableFromTime, dueByTime, isOverdue }: HabitCardProps) {
  const hasSchedule = availableFromTime && dueByTime;
  const displayStatus = isOverdue ? 'missed' : status;
  const label = isOverdue ? 'Overdue' : statusLabels[status];

  return (
    <View style={[styles.card, styles[`${displayStatus}Card`], isOverdue && styles.overdueBorder]}>
      <View style={[styles.statusCircle, styles[`${displayStatus}Circle`]]}>
        {isOverdue ? <Text style={styles.statusSymbol}>!</Text> : statusSymbols[status] ? <Text style={styles.statusSymbol}>{statusSymbols[status]}</Text> : null}
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        {hasSchedule ? (
          <Text style={styles.scheduleText}>
            {`${availableFromTime} – ${dueByTime}`}
          </Text>
        ) : null}
        <Text style={[styles.meta, styles[`${displayStatus}Text`], isOverdue && styles.overdueText]}>{label}</Text>
      </View>

      <View style={[styles.weightBadge, styles[`${displayStatus}Badge`], isOverdue && styles.overdueBadge]}>
        <Text style={[styles.weightText, styles[`${displayStatus}Text`], isOverdue && styles.overdueText]}>{weight} pts</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#171514',
    borderColor: '#292522',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  pendingCard: {
    borderColor: '#292522',
  },
  completedCard: {
    borderColor: '#254D34',
  },
  missedCard: {
    backgroundColor: '#211511',
    borderColor: '#6F2F1E',
  },
  lockedCard: {
    backgroundColor: '#151413',
    borderColor: '#332F2C',
  },
  overdueBorder: {
    borderColor: '#8B4513',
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
    borderColor: '#756D66',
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
    backgroundColor: '#5B544E',
    borderColor: '#5B544E',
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
    color: '#F5EFE7',
    fontSize: 16,
    fontWeight: '700',
  },
  scheduleText: {
    color: '#6F665E',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  meta: {
    color: '#8E8680',
    fontSize: 13,
    marginTop: 4,
  },
  pendingText: {
    color: '#8E8680',
  },
  completedText: {
    color: '#78B887',
  },
  missedText: {
    color: '#E7A58C',
  },
  lockedText: {
    color: '#756D66',
  },
  overdueText: {
    color: '#D4A07A',
  },
  weightBadge: {
    backgroundColor: '#211E1B',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pendingBadge: {
    backgroundColor: '#211E1B',
  },
  completedBadge: {
    backgroundColor: '#17281D',
  },
  missedBadge: {
    backgroundColor: '#2A1812',
  },
  lockedBadge: {
    backgroundColor: '#211F1D',
  },
  overdueBadge: {
    backgroundColor: '#2A1F15',
  },
  weightText: {
    color: '#8E8680',
    fontSize: 12,
    fontWeight: '700',
  },
});
