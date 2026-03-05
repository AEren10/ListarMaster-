import { Tabs } from 'expo-router';
import { Colors } from '../../src/theme';
import { Text } from 'react-native';

const icons: Record<string, string> = { dashboard: '⊟', approvals: '✓', businesses: '🏪', users: '👥', analytics: '◈' };

export default function AdminLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.slate400,
        tabBarStyle: { backgroundColor: Colors.white, borderTopColor: Colors.primaryBorder, height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="dashboard"   options={{ title: 'Dashboard', tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.dashboard}</Text> }} />
      <Tabs.Screen name="approvals"   options={{ title: 'Approvals', tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.approvals}</Text> }} />
      <Tabs.Screen name="businesses"  options={{ title: 'Businesses',tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.businesses}</Text> }} />
      <Tabs.Screen name="users"       options={{ title: 'Users',     tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.users}</Text> }} />
    </Tabs>
  );
}
