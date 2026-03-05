import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { supabase } from '../../../src/lib/supabase';
import { useAppSelector } from '../../../src/hooks';
import { BusinessCard } from '../../../src/components/features/BusinessCard';
import { Colors, Typography, Spacing } from '../../../src/theme';
import type { Favorite } from '../../../src/types';

export default function FavoritesScreen() {
  const { user }   = useAppSelector(s => s.auth);
  const [items, setItems] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = useCallback(() => {
    if (!user) return;
    setLoading(true);
    supabase
      .from('favorites')
      .select('*, business:businesses(*, category:categories(*))')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => { setItems((data ?? []) as Favorite[]); setLoading(false); });
  }, [user]);

  useFocusEffect(fetchFavorites);

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.primary} /></View>;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Favoriler</Text>
        <Text style={styles.count}>{items.length} kayıtlı</Text>
      </View>
      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>♡</Text>
          <Text style={styles.emptyTitle}>Henüz favori yok</Text>
          <Text style={styles.emptyText}>Beğendiğiniz işletmeleri kaydedin, kolayca bulun.</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={i => i.id}
          renderItem={({ item }) =>
            item.business ? (
              <View style={styles.px}>
                <BusinessCard business={item.business} onPress={id => router.push(`/(user)/business/${id}` as any)} variant="horizontal" />
              </View>
            ) : null
          }
          contentContainerStyle={{ paddingTop: Spacing.md, paddingBottom: Spacing['4xl'], gap: Spacing.sm }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: Colors.backgroundLight },
  px:    { paddingHorizontal: Spacing.lg },
  header:{ padding: Spacing.lg, flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900 },
  count: { fontSize: Typography.sm, color: Colors.slate500 },
  center:{ flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing['3xl'] },
  emptyIcon:  { fontSize: 64, color: Colors.slate300, marginBottom: Spacing.md },
  emptyTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate700, marginBottom: Spacing.sm },
  emptyText:  { fontSize: Typography.base, color: Colors.slate400, textAlign: 'center' },
});
