import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import { fetchMyBusinesses } from '../../src/store/slices/businessSlice';
import { fetchReviews } from '../../src/store/slices/reviewSlice';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../src/theme';

const MOCK_LISTINGS = [
  { id: 'm1', name: 'The Coffee House - Merkez', address: '123 Ana Cadde, İstanbul', status: 'APPROVED',  updatedAt: '2s önce',  color: '#ede0ff' },
  { id: 'm2', name: 'Bistro de Paris',            address: '456 Meşe Sok, İstanbul', status: 'APPROVED',  updatedAt: '1g önce',  color: '#d0e8ff' },
  { id: 'm3', name: 'Peak Fitness Stüdyo',        address: '789 Park Blv, Ankara',   status: 'PENDING',   updatedAt: '3g önce',  color: '#ffe8d0' },
];

const MOCK_REVIEWS = [
  { id: 'm1', author: 'Ayşe Yılmaz', rating: 5, excerpt: 'The Coffee House\'ta atmosferi çok güzeldi, kesinlikle tavsiye ederim!' },
  { id: 'm2', author: 'Mehmet Kaya', rating: 4, excerpt: 'Bistro de Paris\'te servis harikaydı, mutlaka tekrar geleceğim.' },
];

interface StatCardProps { label: string; value: string; trend: string; trendColor?: string; bgColor: string; iconColor: string }
function StatCard({ label, value, trend, bgColor, iconColor, trendColor = Colors.emerald600 }: StatCardProps) {
  return (
    <View style={[styles.statCard, { backgroundColor: bgColor }]}>
      <Text style={[styles.statValue, { color: iconColor }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statTrend, { color: trendColor }]}>{trend}</Text>
    </View>
  );
}

export default function BusinessDashboard() {
  const dispatch = useAppDispatch();
  const { user }       = useAppSelector(s => s.auth);
  const { businesses } = useAppSelector(s => s.business);
  const { reviews }    = useAppSelector(s => s.reviews);

  useEffect(() => {
    if (!user) return;
    dispatch(fetchMyBusinesses(user.id));
  }, [user]);

  useEffect(() => {
    if (businesses.length > 0) dispatch(fetchReviews(businesses[0].id));
  }, [businesses]);

  const activeBiz  = businesses.filter(b => b.status === 'APPROVED').length;
  const totalViews = businesses.reduce((a, b) => a + (b.view_count ?? 0), 0);
  const viewsLabel = totalViews > 1000 ? `${(totalViews / 1000).toFixed(1)}k` : String(totalViews);

  const listingData = businesses.length > 0
    ? businesses.map((b, i) => ({
        id: b.id, name: b.name,
        address: b.address ?? b.city ?? '',
        status: b.status,
        updatedAt: '',
        color: ['#ede0ff', '#d0e8ff', '#ffe8d0'][i % 3],
      }))
    : MOCK_LISTINGS;

  const reviewData = reviews.length > 0
    ? reviews.slice(0, 2).map(r => ({
        id: r.id,
        author: r.user?.full_name ?? 'Anonymous',
        rating: r.rating,
        excerpt: r.content ?? '',
      }))
    : MOCK_REVIEWS;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoBg}>
              <Text style={styles.logoInitials}>LC</Text>
            </View>
            <View>
              <Text style={styles.appName}>LocalConnect</Text>
              <Text style={styles.portalLabel}>İşletme Paneli</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.bellWrap}>
              <TouchableOpacity style={styles.iconBtn}>
                <Text style={styles.iconEmoji}>🔔</Text>
              </TouchableOpacity>
              <View style={styles.bellDot} />
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(user?.full_name?.[0] ?? 'B').toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* ── Welcome ── */}
        <View style={styles.welcome}>
          <Text style={styles.greeting}>Günaydın, {user?.full_name?.split(' ')[0] ?? 'orada'} 👋</Text>
          <Text style={styles.greetingSub}>İlanlarınızda neler oluyor.</Text>
        </View>

        {/* ── Stats ── */}
        <View style={styles.statsRow}>
          <StatCard
            label="Aktif İlan" value={String(activeBiz || 12)}
            trend="+%2 bu ay" bgColor="#f0e8ff" iconColor={Colors.primary}
          />
          <StatCard
            label="Toplam Yorum" value={String(reviews.length || 482)}
            trend="+%5.4 yeni" bgColor="#e8f0ff" iconColor={Colors.blue600}
          />
          <StatCard
            label="Görüntülenme" value={totalViews > 0 ? viewsLabel : '3.2k'}
            trend="+%12 geçen haftaya göre" bgColor="#ede8ff" iconColor={Colors.purple600}
          />
        </View>

        {/* ── Listing Management ── */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>İlan Yönetimi</Text>
            <TouchableOpacity><Text style={styles.seeAll}>Tümünü Gör</Text></TouchableOpacity>
          </View>
          {listingData.map(item => (
            <View key={item.id} style={styles.listingCard}>
              <View style={[styles.listingThumb, { backgroundColor: item.color }]} />
              <View style={styles.listingInfo}>
                <Text style={styles.listingName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.listingAddr} numberOfLines={1}>{item.address}</Text>
                {item.updatedAt ? <Text style={styles.listingTime}>Güncellendi {item.updatedAt}</Text> : null}
              </View>
              <Badge
                label={item.status === 'APPROVED' ? 'Yayında' : item.status === 'PENDING' ? 'Beklemede' : item.status}
                variant={item.status === 'APPROVED' ? 'success' : item.status === 'PENDING' ? 'warning' : 'error'}
              />
            </View>
          ))}
        </View>

        {/* ── Recent Reviews ── */}
        <View style={[styles.section, { paddingBottom: Spacing['4xl'] }]}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Son Yorumlar</Text>
            <TouchableOpacity><Text style={styles.seeAll}>Tümünü Gör</Text></TouchableOpacity>
          </View>
          {reviewData.map(r => (
            <View key={r.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                <View style={styles.reviewAvatar}>
                  <Text style={styles.reviewAvatarText}>{r.author[0].toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewAuthor}>{r.author}</Text>
                  <Text style={styles.reviewStars}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</Text>
                </View>
              </View>
              {r.excerpt ? <Text style={styles.reviewExcerpt} numberOfLines={2}>"{r.excerpt}"</Text> : null}
            </View>
          ))}
          <TouchableOpacity style={styles.viewAllBtn}>
            <Text style={styles.viewAllBtnText}>Tüm Yorumları Gör</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.backgroundLight },

  /* Header */
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  logoRow:      { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  logoBg:       { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  logoInitials: { color: Colors.white, fontWeight: '800', fontSize: 13 },
  appName:      { fontSize: Typography.base, fontWeight: Typography.bold, color: Colors.primary, lineHeight: 18 },
  portalLabel:  { fontSize: Typography.xs, color: Colors.slate500, lineHeight: 14 },
  headerRight:  { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  bellWrap:     { position: 'relative' },
  iconBtn:      { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadow.sm },
  iconEmoji:    { fontSize: 16 },
  bellDot:      { position: 'absolute', top: 4, right: 4, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF3B30', borderWidth: 1.5, borderColor: Colors.white },
  avatar:       { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primaryMuted, borderWidth: 2, borderColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText:   { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.primary },

  /* Welcome */
  welcome:     { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg },
  greeting:    { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.slate900 },
  greetingSub: { fontSize: Typography.sm, color: Colors.slate500, marginTop: 2 },

  /* Stats */
  statsRow:  { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.lg },
  statCard:  { flex: 1, borderRadius: Radius.xl, padding: Spacing.md, gap: 3 },
  statValue: { fontSize: Typography.xl, fontWeight: Typography.extrabold },
  statLabel: { fontSize: 10, color: Colors.slate600, fontWeight: '500' },
  statTrend: { fontSize: 10, fontWeight: '600' },

  /* Sections */
  section:     { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg, gap: Spacing.sm },
  sectionRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle:{ fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.slate900 },
  seeAll:      { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.primary },

  /* Listings */
  listingCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.sm, gap: Spacing.sm, ...Shadow.sm },
  listingThumb:{ width: 52, height: 52, borderRadius: Radius.lg },
  listingInfo: { flex: 1 },
  listingName: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate900 },
  listingAddr: { fontSize: Typography.xs, color: Colors.slate400, marginTop: 2 },
  listingTime: { fontSize: Typography.xs, color: Colors.slate400, marginTop: 1 },

  /* Reviews */
  reviewCard:      { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.md, gap: Spacing.sm, ...Shadow.sm },
  reviewTop:       { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  reviewAvatar:    { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primaryMuted, alignItems: 'center', justifyContent: 'center' },
  reviewAvatarText:{ fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.primary },
  reviewAuthor:    { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate900 },
  reviewStars:     { fontSize: Typography.sm, color: '#F59E0B', marginTop: 2 },
  reviewExcerpt:   { fontSize: Typography.sm, color: Colors.slate600, fontStyle: 'italic' },
  viewAllBtn:      { borderWidth: 1.5, borderColor: Colors.slate200, borderStyle: 'dashed', borderRadius: Radius.xl, padding: Spacing.md, alignItems: 'center', marginTop: Spacing.xs },
  viewAllBtnText:  { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate500 },
});
