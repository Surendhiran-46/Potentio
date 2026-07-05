import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { HabitCard } from '@/src/components/HabitCard';
import { loadHabitDayDetails } from '@/src/database/habitsRepository';
import { ensureActiveDayReady, formatDateLong } from '@/src/features/engine/dayEngine';
import { getCurrentHHMM, isHabitExpired } from '@/src/features/schedule/scheduleEngine';
import { useClock } from '@/src/hooks/useClock';
import { useReactiveStore } from '@/src/store/useReactiveStore';
import type { HabitDayDetails } from '@/src/types/habit';

export default function HistoryDetailScreen() {
  const params = useLocalSearchParams<{ date: string }>();
  const date = params.date;
  const [details, setDetails] = useState<HabitDayDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clock = useClock();
  const { habitsVersion, statusesVersion } = useReactiveStore();
  const nowHHMM = getCurrentHHMM(clock);

  // Only compute expiry for today's date
  const isToday = date === new Date().toISOString().split('T')[0];

  useEffect(() => {
    let isMounted = true;

    async function loadDetails() {
      try {
        await ensureActiveDayReady();
        const dayDetails = await loadHabitDayDetails(date);

        if (isMounted) {
          setDetails(dayDetails);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Day details failed to load');
          console.error('History detail error:', err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDetails();

    return () => {
      isMounted = false;
    };
  }, [date, habitsVersion, statusesVersion]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Link href="/(tabs)/history" style={styles.backLink}>Back to History</Link>

      <View style={styles.header}>
        <Text style={styles.eyebrow}>Read Only</Text>
        <Text style={styles.title}>{formatDateLong(date)}</Text>
        <Text style={styles.subtitle}>Final habit statuses for this day.</Text>
      </View>

      {loading ? <Text style={styles.stateText}>Loading day...</Text> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {details ? (
        <>
          <View style={styles.scoreCard}>
            <Text style={styles.cardLabel}>Score</Text>
            <Text style={styles.score}>{details.score}%</Text>
            <Text style={styles.mutedText}>{details.completedHabits} of {details.totalHabits} habits completed</Text>
          </View>

          {details.sections.map((section) => (
            <View key={section.id} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <Text style={styles.sectionMeta}>{section.habits.length} habits</Text>
              </View>
              <View style={styles.habitList}>
                {section.habits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    title={habit.title}
                    status={habit.status}
                    weight={habit.weight}
                    availableFromTime={habit.availableFromTime}
                    dueByTime={habit.dueByTime}
                    isOverdue={isToday ? isHabitExpired(habit, nowHHMM) : habit.status === 'pending'}
                  />
                ))}
              </View>
            </View>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0E0D0C',
  },
  content: {
    padding: 20,
    paddingTop: 64,
    paddingBottom: 36,
  },
  backLink: {
    color: '#A8917D',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 24,
  },
  header: {
    marginBottom: 22,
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
    fontSize: 34,
    fontWeight: '800',
  },
  subtitle: {
    color: '#A8A09A',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8,
  },
  scoreCard: {
    backgroundColor: '#1A1816',
    borderColor: '#2B2724',
    borderRadius: 28,
    borderWidth: 1,
    marginBottom: 28,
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
    fontSize: 52,
    fontWeight: '800',
    marginTop: 10,
  },
  mutedText: {
    color: '#8E8680',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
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
  stateText: {
    color: '#A8A09A',
    fontSize: 15,
    fontWeight: '700',
  },
  errorText: {
    color: '#E7A58C',
    fontSize: 15,
    fontWeight: '700',
  },
});
