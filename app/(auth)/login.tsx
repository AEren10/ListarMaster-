import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import { signIn } from '../../src/store/slices/authSlice';
import { Button } from '../../src/components/ui/Button';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(s => s.auth);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  async function handleLogin() {
    if (!email || !password) { Alert.alert('Hata', 'Lütfen tüm alanları doldurun'); return; }
    try {
      await dispatch(signIn({ email, password })).unwrap();
    } catch (e: any) {
      Alert.alert('Giriş Başarısız', e.message ?? 'Geçersiz bilgiler');
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logoWrap}>
          <View style={styles.logoBg}>
            <Text style={styles.logoIcon}>⬡</Text>
          </View>
          <Text style={styles.logoText}>LocalConnect</Text>
          <Text style={styles.subtitle}>Yerel işletmeleri keşfet</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>E-posta</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="siz@ornek.com"
              placeholderTextColor={Colors.slate400}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          <View style={styles.field}>
            <View style={styles.passwordHeader}>
              <Text style={styles.label}>Şifre</Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                <Text style={styles.forgotLink}>Şifremi unuttum?</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={Colors.slate400}
              secureTextEntry
            />
          </View>
          <Button label="Giriş Yap" onPress={handleLogin} loading={isLoading} fullWidth size="lg" />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Hesabın yok mu?</Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.footerLink}> Kayıt Ol</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.backgroundLight },
  container: { flexGrow: 1, justifyContent: 'center', padding: Spacing['2xl'] },
  logoWrap: { alignItems: 'center', marginBottom: Spacing['3xl'] },
  logoBg: {
    width: 72, height: 72, backgroundColor: Colors.primary,
    borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md,
  },
  logoIcon:  { fontSize: 36, color: Colors.white },
  logoText:  { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: Colors.primary },
  subtitle:  { fontSize: Typography.base, color: Colors.slate500, marginTop: 4 },
  form:      { gap: Spacing.lg },
  field:     { gap: Spacing.xs },
  label:     { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate700 },
  input: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.slate200,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontSize: Typography.base, color: Colors.slate900,
  },
  footer:        { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing['2xl'] },
  footerText:    { color: Colors.slate500 },
  footerLink:    { color: Colors.primary, fontWeight: Typography.semibold },
  passwordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  forgotLink:    { fontSize: Typography.sm, color: Colors.primary, fontWeight: Typography.medium },
});
