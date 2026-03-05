import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../../src/hooks';
import { signOut } from '../../../src/store/slices/authSlice';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../../src/theme';

interface MenuRowProps { label: string; sub?: string; icon: string; onPress: () => void; danger?: boolean }
function MenuRow({ label, sub, icon, onPress, danger }: MenuRowProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.row} activeOpacity={0.7}>
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <View style={styles.rowBody}>
        <Text style={[styles.rowLabel, danger && { color: Colors.error }]}>{label}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      {!danger && <Text style={styles.chevron}>›</Text>}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(s => s.auth);

  function handleSignOut() {
    Alert.alert('Çıkış Yap', 'Çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: () => dispatch(signOut()) },
    ]);
  }

  const initial = (user?.full_name?.[0] ?? 'U').toUpperCase();
  const roleBadge =
    user?.role === 'ADMIN' ? { label: 'Admin', bg: '#FEE2E2', color: '#DC2626' } :
    user?.role === 'BUSINESS_OWNER' ? { label: 'İşletme Sahibi', bg: '#FEF3C7', color: '#D97706' } :
    { label: 'Üye', bg: Colors.primaryMuted, color: Colors.primary };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Top bar ─────────────────────────────────────────── */}
        <View style={styles.topBar}>
          <Text style={styles.pageTitle}>Profil</Text>
        </View>

        {/* ── Identity card ───────────────────────────────────── */}
        <View style={styles.card}>
          <View style={styles.avatarWrap}>
            {user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarLetter}>{initial}</Text>
            )}
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.name}>{user?.full_name ?? 'User'}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={[styles.rolePill, { backgroundColor: roleBadge.bg }]}>
              <Text style={[styles.roleText, { color: roleBadge.color }]}>{roleBadge.label}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/(user)/profile/edit')}>
            <Text style={styles.editBtnText}>Düzenle</Text>
          </TouchableOpacity>
        </View>

        {/* ── Account section ─────────────────────────────────── */}
        <Text style={styles.groupLabel}>Hesap</Text>
        <View style={styles.group}>
          <MenuRow label="Profili Düzenle"  sub="Ad, fotoğraf ve şehrinizi güncelleyin" icon="✏️" onPress={() => router.push('/(user)/profile/edit')} />
          <View style={styles.divider} />
          <MenuRow label="Bildirimler"      sub="Uyarı ve hatırlatıcıları yönetin"      icon="🔔" onPress={() => {}} />
          <View style={styles.divider} />
          <MenuRow label="Gizlilik"         sub="Veri ve görünürlük ayarları"            icon="🔒" onPress={() => {}} />
        </View>

        {/* ── Support section ─────────────────────────────────── */}
        <Text style={styles.groupLabel}>Destek</Text>
        <View style={styles.group}>
          <MenuRow label="Yardım & Destek" sub="SSS ve iletişim" icon="💬" onPress={() => {}} />
          <View style={styles.divider} />
          <MenuRow label="Koşullar & Gizlilik" icon="📄" onPress={() => {}} />
        </View>

        {/* ── Sign out ────────────────────────────────────────── */}
        <View style={[styles.group, { marginBottom: Spacing['4xl'] }]}>
          <MenuRow label="Çıkış Yap" icon="🚪" onPress={handleSignOut} danger />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F7FA' },

  topBar: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  pageTitle: { fontSize: Typography['2xl'], fontWeight: '800', color: Colors.slate900 },

  /* Identity card */
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.xl,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    ...Shadow.sm,
    gap: Spacing.md,
  },
  avatarWrap: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: Colors.primaryMuted,
    borderWidth: 2, borderColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: 60, height: 60, borderRadius: 30 },
  avatarLetter: { fontSize: 24, fontWeight: '800', color: Colors.primary },
  cardBody: { flex: 1, gap: 2 },
  name:  { fontSize: Typography.base, fontWeight: '700', color: Colors.slate900 },
  email: { fontSize: Typography.sm, color: Colors.slate500 },
  rolePill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: Radius.full, marginTop: 4 },
  roleText: { fontSize: 11, fontWeight: '700' },
  editBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.lg, borderWidth: 1.5, borderColor: Colors.primary },
  editBtnText: { fontSize: 13, fontWeight: '700', color: Colors.primary },

  /* Groups */
  groupLabel: {
    fontSize: 11, fontWeight: '700', color: Colors.slate400,
    letterSpacing: 0.8, textTransform: 'uppercase',
    paddingHorizontal: Spacing.lg, marginBottom: 6,
  },
  group: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.slate100,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  divider: { height: 1, backgroundColor: Colors.slate100, marginLeft: 56 },

  /* Row */
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 13 },
  rowIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.md,
  },
  rowIconDanger: { backgroundColor: '#FEE2E2' },
  rowBody: { flex: 1 },
  rowLabel: { fontSize: Typography.base, fontWeight: '600', color: Colors.slate800 },
  rowSub:   { fontSize: 12, color: Colors.slate400, marginTop: 1 },
  chevron:  { fontSize: 20, color: Colors.slate300 },
});
