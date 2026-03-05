import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import { fetchMyBusinesses } from '../../src/store/slices/businessSlice';
import { fetchReviews, replyToReview } from '../../src/store/slices/reviewSlice';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';
import type { Review } from '../../src/types';

function ReviewItem({ review, onReply }: { review: Review; onReply: (id: string, text: string) => void }) {
  const [showInput, setShowInput] = useState(false);
  const [reply, setReply] = useState('');

  return (
    <Card style={styles.card}>
      <View style={styles.reviewer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(review.user?.full_name?.[0] ?? 'K').toUpperCase()}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.reviewerName}>{review.user?.full_name ?? 'Anonim'}</Text>
          <Text style={styles.stars}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</Text>
        </View>
        <Text style={styles.date}>{new Date(review.created_at).toLocaleDateString('tr-TR')}</Text>
      </View>
      {review.content && <Text style={styles.content}>"{review.content}"</Text>}

      {review.replies && review.replies.length > 0 && review.replies.map(r => (
        <View key={r.id} style={styles.reply}>
          <Text style={styles.replyLabel}>Yanıtınız:</Text>
          <Text style={styles.replyText}>{r.content}</Text>
        </View>
      ))}

      {!review.replies?.length && (
        showInput ? (
          <View style={styles.replyInput}>
            <TextInput
              value={reply} onChangeText={setReply} placeholder="Yanıt yazın..."
              placeholderTextColor={Colors.slate400} style={styles.input} multiline
            />
            <View style={styles.replyBtns}>
              <Button label="İptal" onPress={() => setShowInput(false)} variant="ghost" size="sm" />
              <Button label="Gönder" onPress={() => { onReply(review.id, reply); setShowInput(false); setReply(''); }} size="sm" />
            </View>
          </View>
        ) : (
          <Button label="Yorumu Yanıtla" onPress={() => setShowInput(true)} variant="outline" size="sm" style={{ marginTop: Spacing.sm }} />
        )
      )}
    </Card>
  );
}

export default function ReviewsScreen() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(s => s.auth);
  const { businesses } = useAppSelector(s => s.business);
  const { reviews, isLoading } = useAppSelector(s => s.reviews);

  useEffect(() => {
    if (user) dispatch(fetchMyBusinesses(user.id));
  }, [user]);

  useEffect(() => {
    if (businesses[0]) dispatch(fetchReviews(businesses[0].id));
  }, [businesses]);

  async function handleReply(reviewId: string, content: string) {
    if (!user || !content.trim()) return;
    try {
      await dispatch(replyToReview({ reviewId, ownerId: user.id, content })).unwrap();
    } catch {
      Alert.alert('Hata', 'Yanıt gönderilemedi');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Yorumlar</Text>
        <Text style={styles.count}>{reviews.length} yorum</Text>
      </View>
      <FlatList
        data={reviews}
        keyExtractor={r => r.id}
        renderItem={({ item }) => <ReviewItem review={item} onReply={handleReply} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>★</Text>
              <Text style={styles.emptyTitle}>Henüz yorum yok</Text>
              <Text style={styles.emptyText}>Müşterilerinizden gelen yorumlar burada görünecek.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: Colors.backgroundLight },
  header: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm, padding: Spacing.lg },
  title:  { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900 },
  count:  { fontSize: Typography.sm, color: Colors.slate500 },
  list:   { paddingHorizontal: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing['4xl'] },
  card:   { padding: Spacing.md, gap: Spacing.sm },
  reviewer:{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primaryMuted, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.primary },
  flex:   { flex: 1 },
  reviewerName: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate900 },
  stars:  { fontSize: Typography.sm, color: Colors.yellow500 },
  date:   { fontSize: Typography.xs, color: Colors.slate400 },
  content:{ fontSize: Typography.sm, color: Colors.slate600, fontStyle: 'italic' },
  reply:  { backgroundColor: Colors.primaryMuted, borderRadius: Radius.lg, padding: Spacing.sm, borderLeftWidth: 3, borderLeftColor: Colors.primary },
  replyLabel: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: Colors.primary, marginBottom: 2 },
  replyText:  { fontSize: Typography.sm, color: Colors.slate700 },
  replyInput: { gap: Spacing.sm },
  input:  { backgroundColor: Colors.slate50, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.slate200, padding: Spacing.sm, fontSize: Typography.sm, color: Colors.slate900, minHeight: 60 },
  replyBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm },
  empty:  { alignItems: 'center', justifyContent: 'center', padding: Spacing['3xl'], marginTop: Spacing['4xl'] },
  emptyIcon:  { fontSize: 64, color: Colors.yellow500, marginBottom: Spacing.md },
  emptyTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate700, marginBottom: Spacing.sm },
  emptyText:  { fontSize: Typography.base, color: Colors.slate400, textAlign: 'center' },
});
