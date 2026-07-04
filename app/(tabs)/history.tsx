import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { loadRecentHabitSummaries } from '@/src/database/habitsRepository';
import { ensureActiveDayReady, formatDateShort, getRecentDatesWindow } from '@/src/features/engine/dayEngine';
import { useReactiveStore } from '@/src/store/useReactiveStore';
import type { HabitDaySummary } from '@/src/types/habit';

export default function HistoryScreen() {
  const [summaries, setSummaries] = useState<HabitDaySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { habitsVersion, statusesVersion } = useReactiveStore();

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      async function loadHistory() {
        try {
          await ensureActiveDayReady();
          const dates = getRecentDatesWindow(7);
          const recentSummaries = await loadRecentHabitSummaries(dates);

          if (isMounted) {
            setSummaries(recentSummaries);
            setError(null);
          }
        } catch (err) {
          if (isMounted) {
            setError(err instanceof Error ? err.message : 'History failed to load');
            console.error('History error:', err);
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      }

      loadHistory();

      return () => {
        isMounted = false;
      };
    }, [habitsVersion, statusesVersion])
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Last 7 Days</Text>
        <Text style={styles.title}>History</Text>
        <Text style={styles.subtitle}>Review recent daily completion without editing past records.</Text>
      </View>

      {loading ? <Text style={styles.stateText}>Loading history...</Text> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.list}>
        {summaries.map((summary) => (
          <Link key={summary.date} href={`/history/${summary.date}`} asChild>
            <Pressable style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
              <View>
                <Text style={styles.date}>{formatDateShort(summary.date)}</Text>
                <Text style={styles.meta}>{summary.completedHabits} of {summary.totalHabits} habits completed</Text>
              </View>
              <View style={styles.scoreBadge}>
                <Text style={styles.score}>{summary.score}%</Text>
              </View>
            </Pressable>
          </Link>
        ))}
      </View>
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
    fontSize: 40,
    fontWeight: '800',
  },
  subtitle: {
    color: '#A8A09A',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8,
  },
  list: {
    gap: 12,
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#171514',
    borderColor: '#292522',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 18,
  },
  cardPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  date: {
    color: '#F5EFE7',
    fontSize: 17,
    fontWeight: '800',
  },
  meta: {
    color: '#8E8680',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 6,
  },
  scoreBadge: {
    backgroundColor: '#211E1B',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  score: {
    color: '#F5EFE7',
    fontSize: 16,
    fontWeight: '800',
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
