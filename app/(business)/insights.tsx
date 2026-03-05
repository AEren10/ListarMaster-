import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../src/hooks';
import { Card } from '../../src/components/ui/Card';
import { Colors, Typography, Spacing, Radius } from '../../src/theme';

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  return (
    <View style={styles.progressBg}>
      <View style={[styles.progressFill, { width: `${pct * 100}%` as any, backgroundColor: color }]} />
    </View>
  );
}

export default function InsightsScreen() {
  const { businesses } = useAppSelector(s => s.business);
  const { reviews }    = useAppSelector(s => s.reviews);

  const totalViews    = businesses.reduce((a, b) => a + (b.view_count ?? 0), 0);
  const totalReviews  = reviews.length;
  const avgRating     = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const ratingDist    = [5, 4, 3, 2, 1].map(n => ({ star: n, count: reviews.filter(r => r.rating === n).length }));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Büyüme Analizi</Text>

        {/* KPI'lar */}
        <View style={styles.kpiRow}>
          {[
            { label: 'Toplam Görüntülenme', value: String(totalViews), color: Colors.primary },
            { label: 'Yorum Sayısı',         value: String(totalReviews), color: Colors.blue600 },
            { label: 'Ort. Puan',            value: avgRating.toFixed(1), color: Colors.yellow500 },
          ].map(k => (
            <Card key={k.label} style={styles.kpi}>
              <Text style={styles.kpiLabel}>{k.label}</Text>
              <Text style={[styles.kpiValue, { color: k.color }]}>{k.value}</Text>
            </Card>
          ))}
        </View>

        {/* Aylık Performans Grafiği */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Aylık Performans</Text>
          <View style={styles.chart}>
            {[40, 65, 50, 100, 80, 55].map((h, i) => (
              <View key={i} style={[styles.bar, { height: h, opacity: 0.3 + i * 0.15, backgroundColor: Colors.primary }]} />
            ))}
          </View>
          <View style={styles.chartLabels}>
            {['Eki', 'Kas', 'Ara', 'Oca', 'Şub', 'Mar'].map(m => (
              <Text key={m} style={styles.chartLabel}>{m}</Text>
            ))}
          </View>
        </Card>

        {/* Puan Dağılımı */}
        <Card style={styles.ratingCard}>
          <Text style={styles.chartTitle}>Puan Dağılımı</Text>
          {ratingDist.map(({ star, count }) => (
            <View key={star} style={styles.ratingRow}>
              <Text style={styles.star}>{star}★</Text>
              <ProgressBar value={count} max={totalReviews || 1} color={Colors.yellow500} />
              <Text style={styles.ratingCount}>{count}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.backgroundLight },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing['4xl'] },
  title:   { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900 },
  kpiRow:  { flexDirection: 'row', gap: Spacing.sm },
  kpi:     { flex: 1, padding: Spacing.md, alignItems: 'center', gap: 4 },
  kpiLabel:{ fontSize: Typography.xs, color: Colors.slate500, textAlign: 'center' },
  kpiValue:{ fontSize: Typography.xl, fontWeight: Typography.bold },
  chartCard:{ padding: Spacing.md, gap: Spacing.md },
  chartTitle: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.slate900 },
  chart:   { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: Spacing.sm },
  bar:     { flex: 1, borderRadius: Radius.sm },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-around' },
  chartLabel:  { fontSize: Typography.xs, color: Colors.slate400 },
  ratingCard:  { padding: Spacing.md, gap: Spacing.sm },
  ratingRow:   { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  star:        { fontSize: Typography.sm, color: Colors.yellow500, width: 24 },
  progressBg:  { flex: 1, height: 8, backgroundColor: Colors.slate100, borderRadius: Radius.full, overflow: 'hidden' },
  progressFill:{ height: '100%', borderRadius: Radius.full },
  ratingCount: { fontSize: Typography.xs, color: Colors.slate400, width: 24, textAlign: 'right' },
});
