import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../src/lib/supabase';
import { useAppSelector } from '../../src/hooks';
import { Card } from '../../src/components/ui/Card';
import { Badge } from '../../src/components/ui/Badge';
import { SearchBar } from '../../src/components/ui/SearchBar';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';
import type { Profile } from '../../src/types';

const ROLE_LABELS: Record<string, string> = {
  USER: 'Kullanıcı', BUSINESS_OWNER: 'İşletmeci', ADMIN: 'Admin',
};

export default function AdminUsersScreen() {
  const { user }   = useAppSelector(s => s.auth);
  const [users, setUsers]     = useState<Profile[]>([]);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);

  async function load(q = '') {
    let query = supabase.from('profiles').select('*').neq('id', user!.id).order('created_at', { ascending: false });
    if (q) query = query.ilike('email', `%${q}%`);
    const { data } = await query;
    setUsers((data ?? []) as Profile[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function toggleBan(profile: Profile) {
    const newBan = !profile.is_banned;
    Alert.alert(
      newBan ? 'Kullanıcıyı Engelle' : 'Engeli Kaldır',
      `${profile.email} ${newBan ? 'engellenecek' : 'engeli kaldırılacak'}. Devam edilsin mi?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Onayla', style: 'destructive',
          onPress: async () => {
            await supabase.from('profiles').update({ is_banned: newBan }).eq('id', profile.id);
            await supabase.from('audit_logs').insert({
              admin_id: user!.id, action: newBan ? 'BAN_USER' : 'UNBAN_USER',
              target_type: 'profile', target_id: profile.id,
            });
            setUsers(us => us.map(u => u.id === profile.id ? { ...u, is_banned: newBan } : u));
          },
        },
      ]
    );
  }

  if (loading) return <View style={styles.center}><ActivityIndicator color={Colors.primary} /></View>;

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Kullanıcı Yönetimi</Text>
      <View style={styles.px}>
        <SearchBar value={search} onChangeText={q => { setSearch(q); load(q); }} placeholder="E-posta ile ara..." />
      </View>
      <FlatList
        data={users}
        keyExtractor={u => u.id}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{(item.full_name?.[0] ?? item.email[0]).toUpperCase()}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.full_name ?? 'İsimsiz'}</Text>
                <Text style={styles.email}>{item.email}</Text>
                <Text style={styles.joined}>Katıldı: {new Date(item.created_at).toLocaleDateString('tr-TR')}</Text>
              </View>
              <View style={styles.badges}>
                <Badge label={ROLE_LABELS[item.role] ?? item.role} variant={item.role === 'ADMIN' ? 'error' : item.role === 'BUSINESS_OWNER' ? 'warning' : 'primary'} />
                {item.is_banned && <Badge label="Engelli" variant="error" />}
              </View>
            </View>
            {item.role !== 'ADMIN' && (
              <TouchableOpacity
                onPress={() => toggleBan(item)}
                style={[styles.banBtn, item.is_banned ? styles.unbanBtn : styles.doBanBtn]}
              >
                <Text style={styles.banText}>{item.is_banned ? '✓ Engeli Kaldır' : '⛔ Engelle'}</Text>
              </TouchableOpacity>
            )}
          </Card>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyTitle}>Kullanıcı bulunamadı</Text>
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
  row:    { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primaryMuted, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.primary },
  avatarText: { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.primary },
  info:   { flex: 1, gap: 2 },
  name:   { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.slate900 },
  email:  { fontSize: Typography.xs, color: Colors.slate500 },
  joined: { fontSize: Typography.xs, color: Colors.slate400 },
  badges: { gap: Spacing.xs, alignItems: 'flex-end' },
  banBtn: { alignSelf: 'flex-end', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.lg },
  doBanBtn: { backgroundColor: Colors.red100 },
  unbanBtn: { backgroundColor: Colors.emerald100 },
  banText:  { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate800 },
  empty:  { alignItems: 'center', padding: Spacing['3xl'], marginTop: Spacing['4xl'] },
  emptyIcon:  { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate700 },
});
