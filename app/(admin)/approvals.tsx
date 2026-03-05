import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../src/lib/supabase';
import { useAppSelector } from '../../src/hooks';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';
import type { Business } from '../../src/types';

function ApprovalItem({ item, onApprove, onReject }: { item: Business; onApprove: (id: string) => void; onReject: (id: string) => void }) {
  return (
    <Card style={styles.item}>
      <View style={styles.itemRow}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>🏪</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>{item.city ?? '—'} · Gönderildi {new Date(item.created_at).toLocaleDateString('tr-TR')}</Text>
          {item.description && <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>}
        </View>
      </View>
      <View style={styles.actions}>
        <Badge label="Beklemede" variant="warning" />
        <View style={styles.btns}>
          <TouchableOpacity onPress={() => onReject(item.id)} style={[styles.btn, styles.btnReject]}>
            <Text style={styles.btnText}>✕ Reddet</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onApprove(item.id)} style={[styles.btn, styles.btnApprove]}>
            <Text style={styles.btnText}>✓ Onayla</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );
}

export default function ApprovalsScreen() {
  const { user } = useAppSelector(s => s.auth);
  const [pending, setPending] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('businesses')
      .select('*')
      .eq('status', 'PENDING')
      .order('created_at', { ascending: true });
    setPending((data ?? []) as Business[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleApprove(id: string) {
    Alert.alert('Onayla', 'Bu işletme ilanını onaylamak istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Onayla', onPress: async () => {
          await supabase.from('businesses').update({ status: 'APPROVED' }).eq('id', id);
          await supabase.from('audit_logs').insert({ admin_id: user!.id, action: 'APPROVE_BUSINESS', target_type: 'business', target_id: id });
          setPending(p => p.filter(b => b.id !== id));
        },
      },
    ]);
  }

  async function handleReject(id: string) {
    Alert.alert('Reddet', 'Bu işletme ilanını reddetmek istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Reddet', style: 'destructive', onPress: async () => {
          await supabase.from('businesses').update({ status: 'REJECTED' }).eq('id', id);
          await supabase.from('audit_logs').insert({ admin_id: user!.id, action: 'REJECT_BUSINESS', target_type: 'business', target_id: id });
          setPending(p => p.filter(b => b.id !== id));
        },
      },
    ]);
  }

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.primary} /></View>;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>İlan Onayları</Text>
        {pending.length > 0 && (
          <View style={styles.countBadge}><Text style={styles.countText}>{pending.length}</Text></View>
        )}
      </View>
      <FlatList
        data={pending}
        keyExtractor={b => b.id}
        renderItem={({ item }) => <ApprovalItem item={item} onApprove={handleApprove} onReject={handleReject} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>✓</Text>
            <Text style={styles.emptyTitle}>Harika, hepsi tamam!</Text>
            <Text style={styles.emptyText}>Şu an bekleyen onay talebi bulunmuyor.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.backgroundLight },
  center:  { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header:  { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.lg },
  title:   { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900 },
  countBadge: { backgroundColor: Colors.red500, borderRadius: Radius.full, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  countText:  { color: Colors.white, fontSize: Typography.xs, fontWeight: Typography.bold },
  list:    { paddingHorizontal: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing['4xl'] },
  item:    { padding: Spacing.md, gap: Spacing.md },
  itemRow: { flexDirection: 'row', gap: Spacing.md },
  iconBox: { width: 52, height: 52, borderRadius: Radius.lg, backgroundColor: Colors.primaryMuted, alignItems: 'center', justifyContent: 'center' },
  icon:    { fontSize: 24 },
  info:    { flex: 1, gap: 4 },
  name:    { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.slate900 },
  meta:    { fontSize: Typography.xs, color: Colors.slate400 },
  desc:    { fontSize: Typography.sm, color: Colors.slate600 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  btns:    { flexDirection: 'row', gap: Spacing.sm },
  btn:     { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.lg },
  btnApprove: { backgroundColor: Colors.emerald600 },
  btnReject:  { backgroundColor: Colors.red500 },
  btnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: Typography.semibold },
  empty:   { alignItems: 'center', padding: Spacing['3xl'], marginTop: Spacing['4xl'] },
  emptyIcon:  { fontSize: 64, color: Colors.emerald600, marginBottom: Spacing.md },
  emptyTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate700, marginBottom: Spacing.sm },
  emptyText:  { fontSize: Typography.base, color: Colors.slate400, textAlign: 'center' },
});
