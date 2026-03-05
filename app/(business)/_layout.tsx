import { Tabs } from 'expo-router';
import { Colors } from '../../src/theme';
import { Text } from 'react-native';

const icons: Record<string, string> = { dashboard: '⊟', listings: '≡', reviews: '★', insights: '◈', settings: '⚙' };

export default function BusinessLayout() {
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
      <Tabs.Screen name="dashboard" options={{ title: 'Ana Sayfa', tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.dashboard}</Text> }} />
      <Tabs.Screen name="listings"  options={{ title: 'İlanlar',  tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.listings}</Text> }} />
      <Tabs.Screen name="reviews"   options={{ title: 'Yorumlar', tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.reviews}</Text> }} />
      <Tabs.Screen name="insights"  options={{ title: 'İstatistik', tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.insights}</Text> }} />
      <Tabs.Screen name="settings"  options={{ title: 'Ayarlar', tabBarIcon: ({ focused }) => <Text style={{ fontSize: 20, color: focused ? Colors.primary : Colors.slate400 }}>{icons.settings}</Text> }} />
      {/* Hidden screens - not shown in tab bar */}
      <Tabs.Screen name="create-listing"    options={{ href: null }} />
      <Tabs.Screen name="edit-listing/[id]" options={{ href: null }} />
    </Tabs>
  );
}
