import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import * as SystemUI from 'expo-system-ui';
import 'react-native-reanimated';

export default function RootLayout() {
  useEffect(() => {
    SystemUI.setBackgroundColorAsync('#0E0D0C');
  }, []);

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0E0D0C' },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="history/[date]" />
        <Stack.Screen name="settings/manage-habits" />
        <Stack.Screen name="settings/edit-habit" />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}
