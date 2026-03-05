import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, Switch, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import { createBusiness, fetchCategories } from '../../src/store/slices/businessSlice';
import { ImagePickerField } from '../../src/components/ui/ImagePickerField';
import { Button } from '../../src/components/ui/Button';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';
import type { OpeningHours, DayHours } from '../../src/types';

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'] as const;
const DAY_LABELS: Record<string,string> = {
  monday:'Pazartesi',tuesday:'Salı',wednesday:'Çarşamba',thursday:'Perşembe',
  friday:'Cuma',saturday:'Cumartesi',sunday:'Pazar',
};

const DEFAULT_HOURS: DayHours = { open: '09:00', close: '18:00', closed: false };
function defaultOpeningHours(): OpeningHours {
  return Object.fromEntries(DAYS.map(d => [d, { ...DEFAULT_HOURS }])) as OpeningHours;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

export default function CreateListingScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(s => s.auth);
  const { categories } = useAppSelector(s => s.business);

  const [name, setName]           = useState('');
  const [description, setDesc]    = useState('');
  const [categoryId, setCategory] = useState<string | null>(null);
  const [address, setAddress]     = useState('');
  const [city, setCity]           = useState('');
  const [district, setDistrict]   = useState('');
  const [phone, setPhone]         = useState('');
  const [email, setEmail]         = useState('');
  const [website, setWebsite]     = useState('');
  const [logoUrl, setLogoUrl]     = useState<string | null>(null);
  const [coverUrl, setCoverUrl]   = useState<string | null>(null);
  const [hours, setHours]         = useState<OpeningHours>(defaultOpeningHours());
  const [saving, setSaving]       = useState(false);

  useEffect(() => {
    if (categories.length === 0) dispatch(fetchCategories());
  }, []);

  function updateDay(day: typeof DAYS[number], field: keyof DayHours, value: string | boolean) {
    setHours(prev => ({
      ...prev,
      [day]: { ...(prev[day] ?? DEFAULT_HOURS), [field]: value },
    }));
  }

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Zorunlu', 'İşletme adı zorunludur'); return; }
    if (!user) return;
    setSaving(true);
    try {
      await dispatch(createBusiness({
        owner_id: user.id,
        name: name.trim(),
        description: description.trim() || null,
        category_id: categoryId,
        address: address.trim() || null,
        city: city.trim() || null,
        district: district.trim() || null,
        phone: phone.trim() || null,
        email: email.trim() || null,
        website: website.trim() || null,
        logo_url: logoUrl,
        cover_url: coverUrl,
        opening_hours: hours,
        status: 'PENDING',
        plan: 'FREE',
        is_featured: false,
        is_verified: false,
        rating: 0,
        review_count: 0,
        view_count: 0,
      })).unwrap();
      Alert.alert('Gönderildi!', 'İlanınız inceleme için gönderildi. Onaylandıktan sonra yayına alınacaktır.', [
        { text: 'Tamam', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Hata', e.message ?? 'İlan oluşturulamadı');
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
          <Text style={styles.title}>Yeni İlan</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          {/* Images */}
          <Text style={styles.sectionTitle}>Fotoğraflar</Text>
          <ImagePickerField
            label="Kapak Fotoğrafı"
            value={coverUrl}
            bucket="business-media"
            path={`${userId}/cover_${Date.now()}`}
            onUploaded={setCoverUrl}
            aspect={[16, 9]}
          />
          <ImagePickerField
            label="Logo / Simge"
            value={logoUrl}
            bucket="logos"
            path={`${userId}/logo_${Date.now()}`}
            onUploaded={setLogoUrl}
            aspect={[1, 1]}
          />

          {/* Basic Info */}
          <Text style={styles.sectionTitle}>Temel Bilgiler</Text>
          <Field label="İşletme Adı *">
            <TextInput style={styles.input} value={name} onChangeText={setName}
              placeholder="örn. Ahmet'in Kahvesi" placeholderTextColor={Colors.slate400} />
          </Field>
          <Field label="Açıklama">
            <TextInput style={[styles.input, styles.textarea]} value={description} onChangeText={setDesc}
              placeholder="İşletmenizi tanımlayın..." placeholderTextColor={Colors.slate400}
              multiline numberOfLines={4} textAlignVertical="top" />
          </Field>
          <Field label="Kategori">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
              {categories.map(cat => (
                <TouchableOpacity key={cat.id} onPress={() => setCategory(cat.id)}
                  style={[styles.catChip, categoryId === cat.id && styles.catChipActive]}>
                  <Text style={[styles.catChipText, categoryId === cat.id && styles.catChipTextActive]}>
                    {cat.icon ?? ''} {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Field>

          {/* Location */}
          <Text style={styles.sectionTitle}>Konum</Text>
          <Field label="Adres">
            <TextInput style={styles.input} value={address} onChangeText={setAddress}
              placeholder="Sokak adresi" placeholderTextColor={Colors.slate400} />
          </Field>
          <View style={styles.row2}>
            <View style={styles.flex}>
              <Field label="Şehir">
                <TextInput style={styles.input} value={city} onChangeText={setCity}
                  placeholder="Şehir" placeholderTextColor={Colors.slate400} />
              </Field>
            </View>
            <View style={styles.flex}>
              <Field label="İlçe">
                <TextInput style={styles.input} value={district} onChangeText={setDistrict}
                  placeholder="İlçe" placeholderTextColor={Colors.slate400} />
              </Field>
            </View>
          </View>

          {/* Contact */}
          <Text style={styles.sectionTitle}>İletişim</Text>
          <Field label="Telefon">
            <TextInput style={styles.input} value={phone} onChangeText={setPhone}
              placeholder="+90 555 000 0000" placeholderTextColor={Colors.slate400}
              keyboardType="phone-pad" />
          </Field>
          <Field label="E-posta">
            <TextInput style={styles.input} value={email} onChangeText={setEmail}
              placeholder="isletme@ornek.com" placeholderTextColor={Colors.slate400}
              keyboardType="email-address" autoCapitalize="none" />
          </Field>
          <Field label="Web Sitesi">
            <TextInput style={styles.input} value={website} onChangeText={setWebsite}
              placeholder="https://ornek.com" placeholderTextColor={Colors.slate400}
              autoCapitalize="none" keyboardType="url" />
          </Field>

          {/* Opening Hours */}
          <Text style={styles.sectionTitle}>Çalışma Saatleri</Text>
          {DAYS.map(day => {
            const dh = hours[day] ?? DEFAULT_HOURS;
            return (
              <View key={day} style={styles.dayRow}>
                <Text style={styles.dayName}>{DAY_LABELS[day]}</Text>
                <Switch
                  value={!dh.closed}
                  onValueChange={v => updateDay(day, 'closed', !v)}
                  trackColor={{ true: Colors.primary, false: Colors.slate300 }}
                  thumbColor={Colors.white}
                />
                {!dh.closed && (
                  <View style={styles.timeRow}>
                    <TextInput style={styles.timeInput} value={dh.open}
                      onChangeText={v => updateDay(day, 'open', v)}
                      placeholder="09:00" placeholderTextColor={Colors.slate400} />
                    <Text style={styles.timeSep}>–</Text>
                    <TextInput style={styles.timeInput} value={dh.close}
                      onChangeText={v => updateDay(day, 'close', v)}
                      placeholder="18:00" placeholderTextColor={Colors.slate400} />
                  </View>
                )}
                {dh.closed && <Text style={styles.closedLabel}>Kapalı</Text>}
              </View>
            );
          })}

          <Button label="İncelemeye Gönder" onPress={handleSave} loading={saving} fullWidth size="lg"
            style={{ marginTop: Spacing.md }} />
          <Text style={styles.note}>İlanınız yayına alınmadan önce ekibimiz tarafından incelenecektir.</Text>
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
  form: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing['4xl'] },
  sectionTitle: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.slate900, marginTop: Spacing.md },
  field: { gap: Spacing.xs },
  label: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate700 },
  input: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.slate200,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontSize: Typography.base, color: Colors.slate900,
  },
  textarea: { minHeight: 88, paddingTop: Spacing.sm },
  catScroll: { flexGrow: 0 },
  catChip: {
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs,
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.primaryBorder,
    marginRight: Spacing.xs, backgroundColor: Colors.white,
  },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catChipText: { fontSize: Typography.sm, color: Colors.primary },
  catChipTextActive: { color: Colors.white },
  row2: { flexDirection: 'row', gap: Spacing.md },
  dayRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.white, borderRadius: Radius.lg, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.slate100,
  },
  dayName: { width: 80, fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate700 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, flex: 1 },
  timeInput: {
    flex: 1, backgroundColor: Colors.backgroundLight, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.slate200,
    paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs,
    fontSize: Typography.sm, color: Colors.slate900, textAlign: 'center',
  },
  timeSep: { color: Colors.slate400 },
  closedLabel: { fontSize: Typography.sm, color: Colors.red500, flex: 1 },
  note: { fontSize: Typography.xs, color: Colors.slate400, textAlign: 'center', marginTop: Spacing.xs },
});
