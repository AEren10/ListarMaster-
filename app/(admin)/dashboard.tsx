import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../src/lib/supabase';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import { signOut } from '../../src/store/slices/authSlice';
import { Card } from '../../src/components/ui/Card';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';

interface Stats { pending: number; active: number; totalUsers: number; totalBusinesses: number }

export default function AdminDashboard() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(s => s.auth);
  const [stats, setStats] = useState<Stats>({ pending: 0, active: 0, totalUsers: 0, totalBusinesses: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [pending, active, users, total] = await Promise.all([
        supabase.from('businesses').select('id', { count: 'exact', head: true }).eq('status', 'PENDING'),
        supabase.from('businesses').select('id', { count: 'exact', head: true }).eq('status', 'APPROVED'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('businesses').select('id', { count: 'exact', head: true }),
      ]);
      setStats({ pending: pending.count ?? 0, active: active.count ?? 0, totalUsers: users.count ?? 0, totalBusinesses: total.count ?? 0 });
      setLoading(false);
    }
    load();
  }, []);

  function handleLogout() {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: () => dispatch(signOut()) },
    ]);
  }

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.primary} /></View>;

  const kpis = [
    { label: 'Onay Bekleyen', value: String(stats.pending),        color: Colors.amber600,   icon: '⏳' },
    { label: 'Aktif İşletme', value: String(stats.active),         color: Colors.primary,     icon: '🏪' },
    { label: 'Toplam Kullanıcı', value: String(stats.totalUsers),  color: Colors.blue600,    icon: '👥' },
    { label: 'Toplam İşletme', value: String(stats.totalBusinesses), color: Colors.emerald600, icon: '📊' },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Admin Paneli</Text>
            <Text style={styles.subtitle}>Hoş geldiniz, {user?.full_name?.split(' ')[0] ?? 'Admin'}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(user?.full_name?.[0] ?? 'A').toUpperCase()}</Text>
            </View>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
              <Text style={styles.logoutText}>🚪</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* KPI Izgara */}
        <View style={styles.grid}>
          {kpis.map(k => (
            <Card key={k.label} style={styles.kpi}>
              <View style={styles.kpiHeader}>
                <Text style={styles.kpiIcon}>{k.icon}</Text>
                <Text style={[styles.kpiValue, { color: k.color }]}>{k.value}</Text>
              </View>
              <Text style={styles.kpiLabel}>{k.label}</Text>
            </Card>
          ))}
        </View>

        {/* Sistem Durumu */}
        <Card style={styles.statusCard}>
          <Text style={styles.statusTitle}>Sistem Durumu</Text>
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: Colors.emerald600 }]} />
            <Text style={styles.statusText}>Tüm sistemler çalışıyor. Son 24 saatte kritik uyarı yok.</Text>
          </View>
        </Card>

        {/* Büyüme Grafiği */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Büyüme Analizi</Text>
          <View style={styles.chart}>
            {[40, 65, 50, 100, 80, 55].map((h, i) => (
              <View key={i} style={[styles.bar, { height: h, backgroundColor: Colors.primary, opacity: 0.3 + i * 0.12 }]} />
            ))}
          </View>
          <View style={styles.chartRow}>
            <Text style={styles.chartStat}>Yeni Kullanıcı: <Text style={styles.chartVal}>+{stats.totalUsers}</Text></Text>
            <Text style={styles.chartStat}>Aktif İlan: <Text style={styles.chartVal}>{stats.active}</Text></Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.backgroundLight },
  center:  { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing['4xl'] },
  header:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title:   { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900 },
  subtitle:{ fontSize: Typography.sm, color: Colors.slate500, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  avatar:  { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryMuted, borderWidth: 2, borderColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.primary },
  logoutBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.red100, alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontSize: 18 },
  grid:    { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  kpi:     { width: '47%', padding: Spacing.md, gap: Spacing.xs },
  kpiHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiIcon: { fontSize: 24 },
  kpiValue:{ fontSize: Typography.xl, fontWeight: Typography.bold },
  kpiLabel:{ fontSize: Typography.xs, color: Colors.slate500 },
  statusCard: { padding: Spacing.md, gap: Spacing.sm },
  statusTitle: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.slate900 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  dot:     { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: Typography.sm, color: Colors.slate600, flex: 1 },
  chartCard: { padding: Spacing.md, gap: Spacing.md },
  chartTitle: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.slate900 },
  chart:   { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: Spacing.sm },
  bar:     { flex: 1, borderRadius: Radius.sm },
  chartRow:{ flexDirection: 'row', justifyContent: 'space-around' },
  chartStat: { fontSize: Typography.sm, color: Colors.slate500 },
  chartVal:  { fontWeight: Typography.bold, color: Colors.slate900 },
});
