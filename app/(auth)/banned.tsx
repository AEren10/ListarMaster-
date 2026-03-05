import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../../src/components/ui/Button';
import { useAppDispatch } from '../../src/hooks';
import { signOut } from '../../src/store/slices/authSlice';
import { Colors, Typography, Spacing } from '../../src/theme';

export default function BannedScreen() {
  const dispatch = useAppDispatch();
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🚫</Text>
      <Text style={styles.title}>Hesap Askıya Alındı</Text>
      <Text style={styles.body}>Hesabınız topluluk kurallarını ihlal ettiği için askıya alınmıştır. Bunun bir hata olduğunu düşünüyorsanız lütfen destek ekibiyle iletişime geçin.</Text>
      <Button label="Çıkış Yap" onPress={() => dispatch(signOut())} variant="outline" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundLight, alignItems: 'center', justifyContent: 'center', padding: Spacing['3xl'] },
  icon:  { fontSize: 64, marginBottom: Spacing.lg },
  title: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900, marginBottom: Spacing.md, textAlign: 'center' },
  body:  { fontSize: Typography.base, color: Colors.slate500, textAlign: 'center', lineHeight: 22, marginBottom: Spacing['2xl'] },
});
