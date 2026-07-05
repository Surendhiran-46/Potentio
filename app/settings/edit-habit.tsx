import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { TimePickerField } from '@/src/components/TimePickerField';
import { loadAllHabitDefinitions, updateHabitDefinition } from '@/src/database/habitsRepository';
import { markHabitsChanged } from '@/src/store/useReactiveStore';
import type { HabitDefinition } from '@/src/types/habit';

const SECTIONS = [
  { id: 'morning_routine', title: 'Morning Routine' },
  { id: 'work_meals', title: 'Work & Meals' },
];

export default function EditHabitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [habit, setHabit] = useState<HabitDefinition | null>(null);
  const [title, setTitle] = useState('');
  const [sectionId, setSectionId] = useState('morning_routine');
  const [weight, setWeight] = useState('10');
  const [availableFromTime, setAvailableFromTime] = useState('');
  const [dueByTime, setDueByTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const habits = await loadAllHabitDefinitions();
      const found = habits.find((h) => h.id === id);
      if (found) {
        setHabit(found);
        setTitle(found.title);
        setSectionId(found.sectionId);
        setWeight(String(found.weight));
        setAvailableFromTime(found.availableFromTime ?? '');
        setDueByTime(found.dueByTime ?? '');
      }
      setLoading(false);
    }
    load();
  }, [id]);

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      Alert.alert('Validation', 'Title is required.');
      return;
    }
    const weightNum = parseInt(weight, 10);
    if (Number.isNaN(weightNum) || weightNum < 0) {
      Alert.alert('Validation', 'Weight must be a non-negative number.');
      return;
    }

    setSaving(true);
    try {
      await updateHabitDefinition(id, {
        title: title.trim(),
        sectionId,
        weight: weightNum,
        availableFromTime: availableFromTime.trim() || null,
        dueByTime: dueByTime.trim() || null,
      });
      markHabitsChanged();
      router.back();
    } catch (err) {
      Alert.alert('Error', 'Failed to save habit definition.');
      console.error('Edit habit error:', err);
    } finally {
      setSaving(false);
    }
  }, [id, title, sectionId, weight, availableFromTime, dueByTime]);

  if (loading) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.stateText}>Loading...</Text>
      </View>
    );
  }

  if (!habit) {
    return (
      <View style={styles.centerScreen}>
        <Text style={styles.stateText}>Habit not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ headerShown: false }} />
      <Pressable onPress={() => router.back()} style={styles.backLink}>
        <Text style={styles.backLinkText}>Back</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.eyebrow}>Edit Habit</Text>
        <Text style={styles.title}>{habit.title}</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Habit name"
          placeholderTextColor="#6F665E"
        />

        <Text style={styles.label}>Section</Text>
        <View style={styles.sectionRow}>
          {SECTIONS.map((section) => (
            <Pressable
              key={section.id}
              onPress={() => setSectionId(section.id)}
              style={[styles.sectionOption, sectionId === section.id && styles.sectionOptionActive]}
            >
              <Text style={[styles.sectionOptionText, sectionId === section.id && styles.sectionOptionTextActive]}>
                {section.title}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Weight (points)</Text>
        <TextInput
          style={styles.input}
          value={weight}
          onChangeText={setWeight}
          keyboardType="number-pad"
          placeholder="10"
          placeholderTextColor="#6F665E"
        />

        <View style={styles.timeRow}>
          <View style={styles.timeFieldWrapper}>
            <TimePickerField
              label="Available From"
              value={availableFromTime}
              onChange={setAvailableFromTime}
            />
          </View>
          <View style={styles.timeFieldWrapper}>
            <TimePickerField
              label="Due By"
              value={dueByTime}
              onChange={setDueByTime}
            />
          </View>
        </View>

        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.saveButtonPressed,
            saving && styles.saveButtonDisabled,
          ]}
        >
          <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
        </Pressable>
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
  centerScreen: {
    alignItems: 'center',
    backgroundColor: '#0E0D0C',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  backLink: {
    marginBottom: 24,
  },
  backLinkText: {
    color: '#A8917D',
    fontSize: 14,
    fontWeight: '800',
  },
  header: {
    marginBottom: 28,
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
  form: {
    gap: 6,
  },
  label: {
    color: '#A8A09A',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#171514',
    borderColor: '#292522',
    borderRadius: 14,
    borderWidth: 1,
    color: '#F5EFE7',
    fontSize: 16,
    fontWeight: '600',
    padding: 16,
  },
  sectionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sectionOption: {
    backgroundColor: '#171514',
    borderColor: '#292522',
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    padding: 14,
  },
  sectionOptionActive: {
    borderColor: '#A8917D',
    backgroundColor: '#1D1A18',
  },
  sectionOptionText: {
    color: '#8E8680',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  sectionOptionTextActive: {
    color: '#F5EFE7',
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  timeFieldWrapper: {
    flex: 1,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: '#A8917D',
    borderRadius: 999,
    marginTop: 28,
    padding: 18,
  },
  saveButtonPressed: {
    opacity: 0.85,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#0E0D0C',
    fontSize: 16,
    fontWeight: '800',
  },
  stateText: {
    color: '#A8A09A',
    fontSize: 15,
    fontWeight: '700',
  },
});
