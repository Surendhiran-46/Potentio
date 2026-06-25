import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HabitCard } from '@/src/components/HabitCard';
import { initializeHabitPersistence, loadTodayHabitSections, updateHabitStatus } from '@/src/database/habitsRepository';
import { calculateHabitSummary, nextHabitStatus } from '@/src/features/habits/habitLogic';
import type { HabitSection } from '@/src/types/habit';

export default function HomeScreen() {
  const [habitSections, setHabitSections] = useState<HabitSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        await initializeHabitPersistence();
        const sections = await loadTodayHabitSections();

        if (isMounted) {
          setHabitSections(sections);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Dashboard failed to load');
          console.error('Dashboard error:', err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const summary = calculateHabitSummary(habitSections);
  const remainingHabits = summary.totalHabits - summary.completedHabits;

  async function handleHabitPress(sectionId: string, habitId: string) {
    const currentHabit = habitSections.flatMap((section) => section.habits).find((habit) => habit.id === habitId);

    if (!currentHabit || currentHabit.status === 'locked') {
      return;
    }

    const newStatus = nextHabitStatus[currentHabit.status];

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
              status: newStatus,
            };
          }),
        };
      })
    );

    try {
      await updateHabitStatus(habitId, newStatus);
    } catch (err) {
      console.error('Failed to update habit status:', err);
    }
  }

  if (loading) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.loadingText}>Loading Potentio...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Daily Operating System</Text>
        <Text style={styles.title}>Potentio</Text>
        <Text style={styles.subtitle}>Designed to unlock your full potential</Text>
        <Text style={styles.date}>{today}</Text>
      </View>

      <View style={styles.scoreCard}>
        <View>
          <Text style={styles.cardLabel}>Daily Score</Text>
          <Text style={styles.score}>{summary.score}%</Text>
        </View>
        <View style={styles.scoreDetails}>
          <Text style={styles.mutedText}>Weighted completion</Text>
          <Text style={styles.mutedText}>{summary.completedWeight} / {summary.totalWeight} pts</Text>
        </View>
      </View>

      <View style={styles.quickStats}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.completedHabits}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{remainingHabits}</Text>
          <Text style={styles.statLabel}>Remaining</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.totalHabits}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
      </View>

      <View style={styles.sectionIntro}>
        <Text style={styles.sectionIntroTitle}>{`Today's Habits`}</Text>
        <Text style={styles.sectionIntroText}>{`Tap a habit to update today's final status.`}</Text>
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
    backgroundColor: '#0E0D0C',
  },
  centerScreen: {
    alignItems: 'center',
    backgroundColor: '#0E0D0C',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    padding: 20,
    paddingTop: 64,
    paddingBottom: 36,
  },
  header: {
    marginBottom: 24,
  },
  eyebrow: {
    color: '#A8917D',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  title: {
    color: '#F5EFE7',
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitle: {
    color: '#A8A09A',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 8,
  },
  date: {
    color: '#D1C6BA',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 18,
  },
  scoreCard: {
    alignItems: 'flex-end',
    backgroundColor: '#1A1816',
    borderColor: '#2B2724',
    borderRadius: 28,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    padding: 24,
  },
  cardLabel: {
    color: '#A8917D',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  score: {
    color: '#F5EFE7',
    fontSize: 58,
    fontWeight: '800',
    marginTop: 10,
  },
  scoreDetails: {
    alignItems: 'flex-end',
    gap: 6,
    paddingBottom: 8,
  },
  mutedText: {
    color: '#8E8680',
    fontSize: 13,
    fontWeight: '700',
  },
  quickStats: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  statCard: {
    backgroundColor: '#171514',
    borderColor: '#292522',
    borderRadius: 20,
    borderWidth: 1,
    flex: 1,
    padding: 16,
  },
  statValue: {
    color: '#F5EFE7',
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    color: '#8E8680',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  sectionIntro: {
    marginBottom: 18,
  },
  sectionIntroTitle: {
    color: '#F5EFE7',
    fontSize: 22,
    fontWeight: '800',
  },
  sectionIntroText: {
    color: '#8E8680',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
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
    color: '#F5EFE7',
    fontSize: 18,
    fontWeight: '800',
  },
  sectionMeta: {
    color: '#756D66',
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
  loadingText: {
    color: '#F5EFE7',
    fontSize: 16,
    fontWeight: '700',
  },
  errorText: {
    color: '#E7A58C',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});
