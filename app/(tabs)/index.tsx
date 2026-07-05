import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { HabitCard } from '@/src/components/HabitCard';
import { loadHabitSectionsForDate, updateHabitStatus } from '@/src/database/habitsRepository';
import { ensureActiveDayReady, getActiveDayDate, getActiveDayDisplay } from '@/src/features/engine/dayEngine';
import { calculateHabitSummary, nextHabitStatus } from '@/src/features/habits/habitLogic';
import { determineFocus, getCurrentHHMM, isHabitExpired } from '@/src/features/schedule/scheduleEngine';
import { useClock } from '@/src/hooks/useClock';
import { markStatusesChanged } from '@/src/store/useReactiveStore';
import { useReactiveStore } from '@/src/store/useReactiveStore';
import type { HabitSection } from '@/src/types/habit';
import { useMemo, useState } from 'react';

export default function HomeScreen() {
  const [habitSections, setHabitSections] = useState<HabitSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeDate = getActiveDayDate();
  const displayDate = getActiveDayDisplay();
  const clock = useClock();
  const { statusesVersion, habitsVersion } = useReactiveStore();

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      async function loadDashboard() {
        try {
          const resolvedDate = await ensureActiveDayReady();
          const sections = await loadHabitSectionsForDate(resolvedDate);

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
    }, [statusesVersion, habitsVersion])
  );

  const nowHHMM = useMemo(() => getCurrentHHMM(clock), [clock]);

  const allHabits = useMemo(
    () => habitSections.flatMap((section) => section.habits),
    [habitSections]
  );

  const summary = useMemo(() => calculateHabitSummary(habitSections), [habitSections]);
  const remainingHabits = summary.totalHabits - summary.completedHabits;
  const focus = useMemo(() => determineFocus(allHabits, nowHHMM), [allHabits, nowHHMM]);

  async function handleHabitPress(sectionId: string, habitId: string) {
    const currentHabit = allHabits.find((habit) => habit.id === habitId);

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
      await updateHabitStatus(habitId, newStatus, activeDate);
      markStatusesChanged();
    } catch (err) {
      console.error('Failed to update habit status:', err);
    }
  }

  function handleFocusHabitPress() {
    if (focus.type !== 'current') return;

    for (const section of habitSections) {
      const found = section.habits.find((h) => h.id === focus.habit.id);
      if (found) {
        handleHabitPress(section.id, focus.habit.id);
        return;
      }
    }
  }

  function renderFocusCard() {
    switch (focus.type) {
      case 'current':
        return (
          <Pressable
            onPress={handleFocusHabitPress}
            style={({ pressed }) => [styles.focusCard, pressed && styles.focusCardPressed]}>
            <Text style={styles.focusEyebrow}>Current Focus</Text>
            <Text style={styles.focusTitle}>{focus.habit.title}</Text>
            {focus.habit.availableFromTime && focus.habit.dueByTime ? (
              <Text style={styles.focusWindow}>{`${focus.habit.availableFromTime} – ${focus.habit.dueByTime}`}</Text>
            ) : null}
          </Pressable>
        );
      case 'upcoming':
        return (
          <View style={styles.focusCard}>
            <Text style={styles.focusEyebrow}>Upcoming</Text>
            <Text style={styles.focusTitle}>{focus.habit.title}</Text>
            {focus.habit.availableFromTime ? (
              <Text style={styles.focusWindow}>{`Available at ${focus.habit.availableFromTime}`}</Text>
            ) : null}
          </View>
        );
      case 'complete':
        return (
          <View style={styles.focusCard}>
            <Text style={styles.focusEyebrow}>Current Focus</Text>
            <Text style={styles.focusTitle}>All done for today</Text>
            <Text style={styles.focusWindow}>Every habit is complete. Good work.</Text>
          </View>
        );
      case 'waiting':
        return focus.habit ? (
          <View style={[styles.focusCard, styles.focusCardOverdue]}>
            <Text style={styles.focusEyebrow}>Overdue</Text>
            <Text style={styles.focusTitle}>{focus.habit.title}</Text>
            <Text style={styles.focusWindow}>This habit's window has passed.</Text>
          </View>
        ) : null;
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
        <Text style={styles.greeting}>{displayDate}</Text>
        <Text style={styles.title}>Potentio</Text>
        <Text style={styles.subtitle}>Discipline day in progress</Text>
      </View>

      {renderFocusCard()}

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
                <HabitCard
                  title={habit.title}
                  status={habit.status}
                  weight={habit.weight}
                  availableFromTime={habit.availableFromTime}
                  dueByTime={habit.dueByTime}
                  isOverdue={isHabitExpired(habit, nowHHMM)}
                />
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
    marginBottom: 20,
  },
  greeting: {
    color: '#A8917D',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  title: {
    color: '#F5EFE7',
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitle: {
    color: '#8E8680',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 4,
  },
  focusCard: {
    backgroundColor: '#1D1A18',
    borderColor: '#A8917D',
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 16,
    padding: 20,
  },
  focusCardOverdue: {
    borderColor: '#8B4513',
  },
  focusCardPressed: {
    opacity: 0.85,
  },
  focusEyebrow: {
    color: '#A8917D',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  focusTitle: {
    color: '#F5EFE7',
    fontSize: 20,
    fontWeight: '800',
  },
  focusWindow: {
    color: '#8E8680',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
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
