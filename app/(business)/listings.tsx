import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import { fetchMyBusinesses } from '../../src/store/slices/businessSlice';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';
import type { Business } from '../../src/types';

function ListingRow({ item }: { item: Business }) {
  const statusVariant = item.status === 'APPROVED' ? 'success' : item.status === 'PENDING' ? 'warning' : 'error';
  return (
    <Card style={styles.row}>
      <View style={styles.rowContent}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>🏪</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.addr} numberOfLines={1}>{item.address ?? item.city ?? '—'}</Text>
          <Text style={styles.meta}>★ {item.rating?.toFixed(1)} · {item.review_count} yorum · {item.view_count} görüntüleme</Text>
        </View>
        <View style={styles.actions}>
          <Badge label={item.status} variant={statusVariant} />
          <TouchableOpacity
            onPress={() => router.push(`/(business)/edit-listing/${item.id}`)}
            style={styles.editBtn}
          >
            <Text style={styles.editText}>Düzenle</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );
}

export default function ListingsScreen() {
  const dispatch  = useAppDispatch();
  const { user }  = useAppSelector(s => s.auth);
  const { businesses, isLoading } = useAppSelector(s => s.business);

  useEffect(() => {
    if (user) dispatch(fetchMyBusinesses(user.id));
  }, [user]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>İlanlarım</Text>
        <Button label="+ Ekle" onPress={() => router.push('/(business)/create-listing')} size="sm" />
      </View>
      <FlatList
        data={businesses}
        keyExtractor={b => b.id}
        renderItem={({ item }) => <ListingRow item={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🏪</Text>
              <Text style={styles.emptyTitle}>Henüz ilan yok</Text>
              <Text style={styles.emptyText}>"+ Ekle" butonuna basarak ilk ilanınızı oluşturun.</Text>
              <Button label="İlan Oluştur" onPress={() => router.push('/(business)/create-listing')}
                style={{ marginTop: Spacing.lg }} />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.backgroundLight },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg },
  title:  { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900 },
  list:   { paddingHorizontal: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing['4xl'] },
  row:    { padding: Spacing.md },
  rowContent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  iconBox: { width: 52, height: 52, borderRadius: Radius.lg, backgroundColor: Colors.primaryMuted, alignItems: 'center', justifyContent: 'center' },
  icon:    { fontSize: 24 },
  info:    { flex: 1, gap: 2 },
  name:    { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.slate900 },
  addr:    { fontSize: Typography.xs, color: Colors.slate500 },
  meta:    { fontSize: Typography.xs, color: Colors.slate400 },
  actions: { alignItems: 'flex-end', gap: Spacing.xs },
  editBtn: {
    backgroundColor: Colors.primaryMuted, paddingHorizontal: Spacing.sm,
    paddingVertical: 4, borderRadius: Radius.md,
  },
  editText: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: Colors.primary },
  empty:     { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing['3xl'], marginTop: Spacing['4xl'] },
  emptyIcon:  { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate700, marginBottom: Spacing.sm },
  emptyText:  { fontSize: Typography.base, color: Colors.slate400, textAlign: 'center' },
});
