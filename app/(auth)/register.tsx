import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import { signUp } from '../../src/store/slices/authSlice';
import { Button } from '../../src/components/ui/Button';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';

type Role = 'USER' | 'BUSINESS_OWNER';

export default function RegisterScreen() {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(s => s.auth);
  const [fullName, setFullName] = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole]         = useState<Role>('USER');

  async function handleRegister() {
    if (!fullName || !email || !password) { Alert.alert('Hata', 'Lütfen tüm alanları doldurun'); return; }
    if (password.length < 6) { Alert.alert('Hata', 'Şifre en az 6 karakter olmalıdır'); return; }
    try {
      await dispatch(signUp({ email, password, fullName, role })).unwrap();
    } catch (e: any) {
      Alert.alert('Kayıt Başarısız', e.message ?? 'Bir şeyler ters gitti');
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Geri</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Hesap Oluştur</Text>
        <Text style={styles.subtitle}>LocalConnect'e katıl</Text>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Ad Soyad</Text>
            <TextInput style={styles.input} value={fullName} onChangeText={setFullName}
              placeholder="Ahmet Yılmaz" placeholderTextColor={Colors.slate400} />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>E-posta</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail}
              placeholder="siz@ornek.com" placeholderTextColor={Colors.slate400}
              keyboardType="email-address" autoCapitalize="none" />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Şifre</Text>
            <TextInput style={styles.input} value={password} onChangeText={setPassword}
              placeholder="En az 6 karakter" placeholderTextColor={Colors.slate400} secureTextEntry />
          </View>

          {/* Role selector */}
          <View style={styles.field}>
            <Text style={styles.label}>Ben bir...</Text>
            <View style={styles.roleRow}>
              {(['USER', 'BUSINESS_OWNER'] as Role[]).map(r => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRole(r)}
                  style={[styles.roleBtn, role === r && styles.roleBtnActive]}
                >
                  <Text style={[styles.roleBtnText, role === r && styles.roleBtnTextActive]}>
                    {r === 'USER' ? '👤 Kullanıcı' : '🏪 İşletme Sahibi'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Button label="Hesap Oluştur" onPress={handleRegister} loading={isLoading} fullWidth size="lg" />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Zaten hesabın var mı?</Text>
          <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
            <Text style={styles.footerLink}> Giriş Yap</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:     { flex: 1, backgroundColor: Colors.backgroundLight },
  container:{ flexGrow: 1, padding: Spacing['2xl'] },
  backBtn:  { marginBottom: Spacing.lg },
  backText: { color: Colors.primary, fontSize: Typography.base },
  title:    { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: Colors.slate900 },
  subtitle: { fontSize: Typography.base, color: Colors.slate500, marginTop: 4, marginBottom: Spacing['2xl'] },
  form:     { gap: Spacing.lg },
  field:    { gap: Spacing.xs },
  label:    { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate700 },
  input: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.slate200,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontSize: Typography.base, color: Colors.slate900,
  },
  roleRow:         { flexDirection: 'row', gap: Spacing.sm },
  roleBtn:         { flex: 1, padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1.5, borderColor: Colors.slate200, alignItems: 'center' },
  roleBtnActive:   { borderColor: Colors.primary, backgroundColor: Colors.primaryMuted },
  roleBtnText:     { fontSize: Typography.sm, fontWeight: Typography.medium, color: Colors.slate600 },
  roleBtnTextActive:{ color: Colors.primary, fontWeight: Typography.semibold },
  footer:     { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing['2xl'] },
  footerText: { color: Colors.slate500 },
  footerLink: { color: Colors.primary, fontWeight: Typography.semibold },
});
