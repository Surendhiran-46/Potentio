import { Tabs } from 'expo-router';
import { Text } from 'react-native';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    'house.fill': '⬡',
    'clock.fill': '◷',
    'gearshape.fill': '⚙',
  };

  return (
    <Text
      style={{
        color: focused ? '#F2EDE6' : '#756D66',
        fontSize: 20,
        lineHeight: 24,
      }}>
      {icons[name] ?? '•'}
    </Text>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F2EDE6',
        tabBarInactiveTintColor: '#756D66',
        tabBarStyle: {
          backgroundColor: '#11100F',
          borderTopColor: '#24211F',
          height: 72,
          paddingBottom: 12,
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon name="house.fill" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ focused }) => <TabIcon name="clock.fill" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => <TabIcon name="gearshape.fill" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
