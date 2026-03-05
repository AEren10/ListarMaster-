import { Tabs } from 'expo-router';
import { Colors } from '../../src/theme';
import { View, Text } from 'react-native';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    home: '⊞', favorites: '♡', profile: '◉',
  };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 22, color: focused ? Colors.primary : Colors.slate400 }}>
        {icons[name] ?? '●'}
      </Text>
    </View>
  );
}

export default function UserLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.slate400,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.primaryBorder,
          paddingBottom: 8,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="home"
        options={{ title: 'Ana Sayfa', tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} /> }} />
      <Tabs.Screen name="favorites/index"
        options={{ title: 'Favoriler', tabBarIcon: ({ focused }) => <TabIcon name="favorites" focused={focused} /> }} />
      <Tabs.Screen name="profile/index"
        options={{ title: 'Profil', tabBarIcon: ({ focused }) => <TabIcon name="profile" focused={focused} /> }} />
      {/* Hidden screens - not shown in tab bar */}
      <Tabs.Screen name="business/[id]" options={{ href: null }} />
      <Tabs.Screen name="profile/edit"  options={{ href: null }} />
    </Tabs>
  );
}
