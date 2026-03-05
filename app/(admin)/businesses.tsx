import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../src/lib/supabase';
import { useAppSelector } from '../../src/hooks';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { SearchBar } from '../../src/components/ui/SearchBar';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';
import type { Business } from '../../src/types';

const STATUS_LABELS: Record<string, string> = {
  APPROVED: 'Onaylı', PENDING: 'Beklemede', REJECTED: 'Reddedildi', SUSPENDED: 'Askıya Alındı',
};

export default function AdminBusinessesScreen() {
  const { user }   = useAppSelector(s => s.auth);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  async function load(q = '') {
    let query = supabase.from('businesses').select('*, category:categories(name)').order('created_at', { ascending: false });
    if (q) query = query.ilike('name', `%${q}%`);
    const { data } = await query;
    setBusinesses((data ?? []) as Business[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function toggleSuspend(biz: Business) {
    const newStatus = biz.status === 'SUSPENDED' ? 'APPROVED' : 'SUSPENDED';
    const action = newStatus === 'SUSPENDED' ? 'Askıya Al' : 'Yeniden Aktifleştir';
    Alert.alert(action, `"${biz.name}" ${newStatus === 'SUSPENDED' ? 'askıya alınacak' : 'yeniden aktifleştirilecek'}. Devam edilsin mi?`, [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Onayla', style: 'destructive',
        onPress: async () => {
          await supabase.from('businesses').update({ status: newStatus }).eq('id', biz.id);
          await supabase.from('audit_logs').insert({ admin_id: user!.id, action: `${newStatus}_BUSINESS`, target_type: 'business', target_id: biz.id });
          setBusinesses(bs => bs.map(b => b.id === biz.id ? { ...b, status: newStatus } : b));
        },
      },
    ]);
  }

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.primary} /></View>;

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Tüm İşletmeler</Text>
      <View style={styles.px}>
        <SearchBar value={search} onChangeText={q => { setSearch(q); load(q); }} placeholder="İşletme ara..." />
      </View>
      <FlatList
        data={businesses}
        keyExtractor={b => b.id}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.row}>
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.meta}>{item.category?.name ?? '—'} · {item.city ?? '—'}</Text>
                <Text style={styles.stats}>★ {item.rating?.toFixed(1)} · {item.review_count} yorum</Text>
              </View>
              <Badge
                label={STATUS_LABELS[item.status] ?? item.status}
                variant={item.status === 'APPROVED' ? 'success' : item.status === 'PENDING' ? 'warning' : 'error'}
              />
            </View>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => toggleSuspend(item)}
                style={[styles.actionBtn, item.status === 'SUSPENDED' ? styles.reinstateBtn : styles.suspendBtn]}>
                <Text style={styles.actionText}>{item.status === 'SUSPENDED' ? '▶ Aktifleştir' : '⏸ Askıya Al'}</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🏪</Text>
            <Text style={styles.emptyTitle}>İşletme bulunamadı</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.backgroundLight },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title:  { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900, padding: Spacing.lg, paddingBottom: Spacing.sm },
  px:     { paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm },
  list:   { paddingHorizontal: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing['4xl'] },
  card:   { padding: Spacing.md, gap: Spacing.sm },
  row:    { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  info:   { flex: 1, gap: 2 },
  name:   { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.slate900 },
  meta:   { fontSize: Typography.xs, color: Colors.slate500 },
  stats:  { fontSize: Typography.xs, color: Colors.slate400 },
  actions:{ flexDirection: 'row', justifyContent: 'flex-end' },
  actionBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.lg },
  suspendBtn:  { backgroundColor: Colors.amber100 },
  reinstateBtn:{ backgroundColor: Colors.emerald100 },
  actionText: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate800 },
  empty:  { alignItems: 'center', padding: Spacing['3xl'], marginTop: Spacing['4xl'] },
  emptyIcon:  { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate700 },
});
