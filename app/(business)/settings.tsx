import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import { signOut } from '../../src/store/slices/authSlice';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';

function SettingsItem({ icon, label, value, onPress, danger }: { icon: string; label: string; value?: string; onPress?: () => void; danger?: boolean }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.item}>
      <Text style={styles.itemIcon}>{icon}</Text>
      <View style={styles.itemBody}>
        <Text style={[styles.itemLabel, danger && { color: Colors.error }]}>{label}</Text>
        {value && <Text style={styles.itemValue}>{value}</Text>}
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

export default function BusinessSettings() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(s => s.auth);

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.title}>Ayarlar</Text>

      {/* Plan Kartı */}
      <View style={styles.planCard}>
        <Text style={styles.planLabel}>Mevcut Plan</Text>
        <Badge label="PREMİUM" variant="primary" />
        <Text style={styles.planDesc}>Sınırsız ilan · Öncelikli destek · Analitik</Text>
        <TouchableOpacity style={styles.upgradeBtn}><Text style={styles.upgradeText}>Planı Yükselt →</Text></TouchableOpacity>
      </View>

      <View style={styles.section}>
        <SettingsItem icon="🏪" label="İşletme Profili"       onPress={() => {}} />
        <SettingsItem icon="🕐" label="Çalışma Saatleri"      onPress={() => {}} />
        <SettingsItem icon="💳" label="Abonelik"              value="Premium" onPress={() => {}} />
        <SettingsItem icon="🔔" label="Bildirimler"           onPress={() => {}} />
        <SettingsItem icon="🔒" label="Hesap Güvenliği"       onPress={() => {}} />
        <SettingsItem icon="📊" label="Analitik Dışa Aktarma" onPress={() => {}} />
        <SettingsItem icon="💬" label="Yardım & Destek"       onPress={() => {}} />
        <SettingsItem icon="🚪" label="Çıkış Yap" danger
          onPress={() => Alert.alert('Çıkış Yap', 'Hesabınızdan çıkmak istiyor musunuz?', [
            { text: 'İptal', style: 'cancel' },
            { text: 'Çıkış Yap', style: 'destructive', onPress: () => dispatch(signOut()) },
          ])}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: Colors.backgroundLight },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900, padding: Spacing.lg },
  planCard: {
    margin: Spacing.lg, backgroundColor: Colors.white, borderRadius: Radius.xl,
    borderWidth: 1, borderColor: Colors.primaryBorder, padding: Spacing.lg, gap: Spacing.sm,
  },
  planLabel:   { fontSize: Typography.sm, color: Colors.slate500 },
  planDesc:    { fontSize: Typography.sm, color: Colors.slate600 },
  upgradeBtn:  { alignSelf: 'flex-start' },
  upgradeText: { color: Colors.primary, fontWeight: Typography.semibold, fontSize: Typography.sm },
  section: {
    backgroundColor: Colors.white, marginHorizontal: Spacing.lg,
    borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.primaryBorder, overflow: 'hidden',
  },
  item:      { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.slate100 },
  itemIcon:  { fontSize: 20, marginRight: Spacing.md },
  itemBody:  { flex: 1 },
  itemLabel: { fontSize: Typography.base, color: Colors.slate800, fontWeight: Typography.medium },
  itemValue: { fontSize: Typography.xs, color: Colors.slate400, marginTop: 2 },
  chevron:   { fontSize: 18, color: Colors.slate400 },
});
