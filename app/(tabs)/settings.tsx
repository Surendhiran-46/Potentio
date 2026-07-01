import { Link } from 'expo-router';
import Constants from 'expo-constants';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function SettingsScreen() {
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Configuration</Text>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Quiet controls for how Potentio will behave as the system matures.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.settingCard}>
          <View>
            <Text style={styles.settingTitle}>Theme</Text>
            <Text style={styles.settingDescription}>Dark-first interface placeholder.</Text>
          </View>
          <Text style={styles.value}>Dark</Text>
        </View>
        <View style={styles.settingCard}>
          <View>
            <Text style={styles.settingTitle}>Day End Time</Text>
            <Text style={styles.settingDescription}>Discipline-day cutoff placeholder.</Text>
          </View>
          <Text style={styles.value}>Not set</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Habits</Text>
        <Link href="/settings/manage-habits" asChild>
          <Pressable style={styles.settingCard}>
            <View>
              <Text style={styles.settingTitle}>Manage Habits</Text>
              <Text style={styles.settingDescription}>Edit habit definitions, weights, and schedule windows.</Text>
            </View>
            <Text style={styles.value}>Edit</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App</Text>
        <View style={styles.settingCard}>
          <View>
            <Text style={styles.settingTitle}>Potentio</Text>
            <Text style={styles.settingDescription}>Local-first habit accountability system.</Text>
          </View>
          <Text style={styles.value}>v{version}</Text>
        </View>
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
    fontSize: 40,
    fontWeight: '800',
  },
  subtitle: {
    color: '#A8A09A',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    color: '#F5EFE7',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  settingCard: {
    alignItems: 'center',
    backgroundColor: '#171514',
    borderColor: '#292522',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    padding: 18,
  },
  settingTitle: {
    color: '#F5EFE7',
    fontSize: 16,
    fontWeight: '800',
  },
  settingDescription: {
    color: '#8E8680',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 6,
    maxWidth: 210,
  },
  value: {
    color: '#A8917D',
    fontSize: 13,
    fontWeight: '800',
  },
});
