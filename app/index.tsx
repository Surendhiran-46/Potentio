import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HabitCard } from '@/src/components/HabitCard';
import { mockHabitSections } from '@/src/constants/mockHabits';
import type { HabitStatus } from '@/src/types/habit';

const nextStatus: Record<Exclude<HabitStatus, 'locked'>, HabitStatus> = {
  pending: 'completed',
  completed: 'missed',
  missed: 'pending',
};

export default function HomeScreen() {
  const [habitSections, setHabitSections] = useState(mockHabitSections);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const habits = habitSections.flatMap((section) => section.habits);
  const totalWeight = habits.reduce((total, habit) => total + habit.weight, 0);
  const completedWeight = habits.reduce((total, habit) => {
    return habit.status === 'completed' ? total + habit.weight : total;
  }, 0);
  const dailyScore = totalWeight === 0 ? 0 : Math.round((completedWeight / totalWeight) * 100);

  function handleHabitPress(sectionId: string, habitId: string) {
    setHabitSections((currentSections) =>
      currentSections.map((section) => {
        if (section.id !== sectionId) {
          return section;
        }

        return {
          ...section,
          habits: section.habits.map((habit) => {
            if (habit.id !== habitId || habit.status === 'locked') {
              return habit;
            }

            return {
              ...habit,
              status: nextStatus[habit.status],
            };
          }),
        };
      })
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Daily Operating System</Text>
          <Text style={styles.title}>Potentio</Text>
          <Text style={styles.subtitle}>Designed to unlock your full potential</Text>
        </View>

        <View style={styles.datePill}>
          <Text style={styles.date}>{today}</Text>
        </View>
      </View>

      <View style={styles.scoreCard}>
        <View>
          <Text style={styles.cardLabel}>Daily Score</Text>
          <Text style={styles.score}>{dailyScore}%</Text>
        </View>

        <View style={styles.scoreDetails}>
          <Text style={styles.cardText}>Weighted completion</Text>
          <Text style={styles.cardText}>{completedWeight} / {totalWeight} pts</Text>
        </View>
      </View>

      {habitSections.map((section) => (
        <View key={section.id} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionMeta}>{section.habits.length} habits</Text>
          </View>

          <View style={styles.habitList}>
            {section.habits.map((habit) => (
              <Pressable
                key={habit.id}
                accessibilityRole="button"
                accessibilityState={{ disabled: habit.status === 'locked' }}
                disabled={habit.status === 'locked'}
                onPress={() => handleHabitPress(section.id, habit.id)}
                style={({ pressed }) => [
                  styles.habitPressable,
                  pressed && habit.status !== 'locked' && styles.habitPressed,
                ]}>
                <HabitCard title={habit.title} status={habit.status} weight={habit.weight} />
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F3EF',
  },
  content: {
    padding: 20,
    paddingTop: 64,
    paddingBottom: 36,
  },
  header: {
    gap: 20,
    marginBottom: 24,
  },
  eyebrow: {
    color: '#8B7564',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  title: {
    color: '#171412',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitle: {
    color: '#5F574F',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 8,
  },
  datePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E0D8',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  date: {
    color: '#5F574F',
    fontSize: 14,
    fontWeight: '700',
  },
  scoreCard: {
    alignItems: 'flex-end',
    backgroundColor: '#171412',
    borderRadius: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
    padding: 24,
  },
  cardLabel: {
    color: '#C8BDAF',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  score: {
    color: '#FFFFFF',
    fontSize: 56,
    fontWeight: '700',
    marginTop: 12,
  },
  scoreDetails: {
    alignItems: 'flex-end',
    gap: 6,
    paddingBottom: 8,
  },
  cardText: {
    color: '#D7D0C7',
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    marginBottom: 26,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#171412',
    fontSize: 20,
    fontWeight: '700',
  },
  sectionMeta: {
    color: '#8A8178',
    fontSize: 13,
    fontWeight: '700',
  },
  habitList: {
    gap: 12,
  },
  habitPressable: {
    borderRadius: 18,
  },
  habitPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
