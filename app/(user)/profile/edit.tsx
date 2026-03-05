import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../../src/hooks';
import { updateProfile } from '../../../src/store/slices/authSlice';
import { ImagePickerField } from '../../../src/components/ui/ImagePickerField';
import { Button } from '../../../src/components/ui/Button';
import { Colors, Typography, Spacing, Radius } from '../../../src/theme';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export default function ProfileEditScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(s => s.auth);

  const [fullName, setFullName]   = useState(user?.full_name ?? '');
  const [phone, setPhone]         = useState(user?.phone ?? '');
  const [city, setCity]           = useState(user?.city ?? '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatar_url ?? null);
  const [saving, setSaving]       = useState(false);

  async function handleSave() {
    if (!fullName.trim()) { Alert.alert('Zorunlu', 'Ad soyad zorunludur'); return; }
    setSaving(true);
    try {
      await dispatch(updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        city: city.trim() || null,
        avatar_url: avatarUrl,
      })).unwrap();
      Alert.alert('Kaydedildi!', 'Profiliniz güncellendi.', [
        { text: 'Tamam', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Hata', e.message ?? 'Profil güncellenemedi');
    }
    setSaving(false);
  }

  const userId = user?.id ?? 'unknown';

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Profili Düzenle</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          {/* Avatar */}
          <View style={styles.avatarSection}>
            <ImagePickerField
              label="Profil Fotoğrafı"
              value={avatarUrl}
              bucket="avatars"
              path={`${userId}/avatar`}
              onUploaded={setAvatarUrl}
              aspect={[1, 1]}
            />
          </View>

          {/* Fields */}
          <Field label="Ad Soyad *">
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Adınız soyadınız"
              placeholderTextColor={Colors.slate400}
            />
          </Field>

          <Field label="Telefon">
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="+90 555 000 0000"
              placeholderTextColor={Colors.slate400}
              keyboardType="phone-pad"
            />
          </Field>

          <Field label="Şehir">
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              placeholder="Şehriniz"
              placeholderTextColor={Colors.slate400}
            />
          </Field>

          {/* Email (read-only) */}
          <Field label="E-posta (değiştirilemez)">
            <View style={styles.readonlyField}>
              <Text style={styles.readonlyText}>{user?.email}</Text>
            </View>
          </Field>

          <Button label="Değişiklikleri Kaydet" onPress={handleSave} loading={saving} fullWidth size="lg"
            style={{ marginTop: Spacing.md }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.backgroundLight },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.slate100,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: 28, color: Colors.slate900, fontWeight: Typography.bold },
  title: { fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.slate900 },
  form: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing['4xl'] },
  avatarSection: { alignItems: 'center' },
  field: { gap: Spacing.xs },
  label: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate700 },
  input: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.slate200,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontSize: Typography.base, color: Colors.slate900,
  },
  readonlyField: {
    backgroundColor: Colors.slate50, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.slate200,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  readonlyText: { fontSize: Typography.base, color: Colors.slate400 },
});
