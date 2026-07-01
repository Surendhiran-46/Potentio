import { Link, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { loadAllHabitDefinitions, sectionTitles } from '@/src/database/habitsRepository';
import type { HabitDefinition } from '@/src/types/habit';

export default function ManageHabitsScreen() {
  const [habits, setHabits] = useState<HabitDefinition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllHabitDefinitions()
      .then(setHabits)
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ headerShown: false }} />
      <Link href="/(tabs)/settings" style={styles.backLink}>Back to Settings</Link>

      <View style={styles.header}>
        <Text style={styles.eyebrow}>Definition Management</Text>
        <Text style={styles.title}>Manage Habits</Text>
        <Text style={styles.subtitle}>View and edit your habit definitions. Changes apply immediately.</Text>
      </View>

      {loading ? (
        <Text style={styles.stateText}>Loading habits...</Text>
      ) : (
        habits.map((habit) => (
          <Link
            key={habit.id}
            href={`/settings/edit-habit?id=${habit.id}`}
            asChild
          >
            <Pressable style={styles.habitRow}>
              <View style={styles.habitInfo}>
                <Text style={styles.habitTitle}>{habit.title}</Text>
                <Text style={styles.habitMeta}>
                  {sectionTitles[habit.sectionId] ?? habit.sectionId} · {habit.weight} pts
                </Text>
                {habit.availableFromTime && habit.dueByTime ? (
                  <Text style={styles.habitSchedule}>
                    {habit.availableFromTime} – {habit.dueByTime}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          </Link>
        ))
      )}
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
    fontSize: 34,
    fontWeight: '800',
  },
  subtitle: {
    color: '#A8A09A',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8,
  },
  stateText: {
    color: '#A8A09A',
    fontSize: 15,
    fontWeight: '700',
  },
  habitRow: {
    alignItems: 'center',
    backgroundColor: '#171514',
    borderColor: '#292522',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    padding: 18,
  },
  habitInfo: {
    flex: 1,
  },
  habitTitle: {
    color: '#F5EFE7',
    fontSize: 16,
    fontWeight: '700',
  },
  habitMeta: {
    color: '#8E8680',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  habitSchedule: {
    color: '#6F665E',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  chevron: {
    color: '#6F665E',
    fontSize: 22,
    fontWeight: '600',
    marginLeft: 12,
  },
});
