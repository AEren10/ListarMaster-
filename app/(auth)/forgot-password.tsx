import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../src/lib/supabase';
import { Button } from '../../src/components/ui/Button';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';

export default function ForgotPasswordScreen() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  async function handleSend() {
    if (!email.trim()) { Alert.alert('Hata', 'Lütfen e-posta adresinizi girin'); return; }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: 'localconnect://reset-password',
    });
    setLoading(false);
    if (error) {
      Alert.alert('Hata', error.message);
    } else {
      setSent(true);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Back */}
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>‹</Text>
          <Text style={styles.backText}>Girişe Dön</Text>
        </TouchableOpacity>

        {/* Icon */}
        <View style={styles.iconWrap}>
          <View style={styles.iconBg}>
            <Text style={styles.icon}>🔑</Text>
          </View>
        </View>

        <Text style={styles.title}>Şifremi Unuttum</Text>

        {sent ? (
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>✓</Text>
            <Text style={styles.successTitle}>E-posta Gönderildi!</Text>
            <Text style={styles.successText}>
              {email} adresine gelen e-postayı kontrol edin.
            </Text>
            <Button label="Girişe Dön" variant="outline" onPress={() => router.replace('/(auth)/login')}
              fullWidth style={{ marginTop: Spacing.lg }} />
          </View>
        ) : (
          <>
            <Text style={styles.subtitle}>
              E-posta adresinizi girin, şifrenizi sıfırlamanız için bir bağlantı gönderelim.
            </Text>
            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>E-posta Adresi</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="siz@ornek.com"
                  placeholderTextColor={Colors.slate400}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoFocus
                />
              </View>
              <Button label="Sıfırlama Bağlantısı Gönder" onPress={handleSend} loading={loading} fullWidth size="lg" />
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.backgroundLight },
  container: { flexGrow: 1, padding: Spacing['2xl'] },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginBottom: Spacing['3xl'] },
  backIcon: { fontSize: 24, color: Colors.primary, fontWeight: Typography.bold },
  backText: { fontSize: Typography.base, color: Colors.primary, fontWeight: Typography.medium },
  iconWrap: { alignItems: 'center', marginBottom: Spacing.xl },
  iconBg: {
    width: 80, height: 80, backgroundColor: Colors.primaryMuted,
    borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontSize: 40 },
  title: { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: Colors.slate900, textAlign: 'center', marginBottom: Spacing.md },
  subtitle: { fontSize: Typography.base, color: Colors.slate500, textAlign: 'center', lineHeight: 22, marginBottom: Spacing['2xl'] },
  form: { gap: Spacing.lg },
  field: { gap: Spacing.xs },
  label: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate700 },
  input: {
    backgroundColor: Colors.white, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.slate200,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontSize: Typography.base, color: Colors.slate900,
  },
  successBox: { alignItems: 'center', gap: Spacing.md },
  successIcon: { fontSize: 48, color: Colors.emerald600 },
  successTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900 },
  successText: { fontSize: Typography.base, color: Colors.slate500, textAlign: 'center', lineHeight: 22 },
});
