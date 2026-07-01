import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="history/[date]" />
        <Stack.Screen name="settings/manage-habits" />
        <Stack.Screen name="settings/edit-habit" />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}
