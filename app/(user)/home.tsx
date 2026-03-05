import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, FlatList,
  RefreshControl, TouchableOpacity, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppDispatch, useAppSelector } from '../../src/hooks';
import {
  fetchBusinesses, fetchCategories,
  setSelectedCategory, setSearchQuery,
} from '../../src/store/slices/businessSlice';
import { SearchBar } from '../../src/components/ui/SearchBar';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../src/theme';

/* ─── Mock data ───────────────────────────────────────────────────────────── */
interface CardItem {
  id: string; name: string; desc: string; city: string;
  rating: number; reviewCount: number; emoji: string;
  bg: string; accent: string; cat: string;
  imageUrl?: string | null;
}

const MOCK_POPULAR: CardItem[] = [
  { id: 'mock-1', name: 'Café Aroma',         desc: 'Özel kavurma kahveler ve taze pastalar',  city: 'İstanbul', rating: 4.8, reviewCount: 142, emoji: '☕', bg: '#FFF3E0', accent: '#E65100', cat: 'Kafe' },
  { id: 'mock-2', name: 'FitLife Spor',       desc: '200+ makine, kişisel antrenör, grup dersleri', city: 'Ankara', rating: 4.9, reviewCount: 318, emoji: '💪', bg: '#E3F2FD', accent: '#1565C0', cat: 'Spor' },
  { id: 'mock-3', name: 'TechFix Çözümleri', desc: 'Aynı gün servis, tüm cihazlar',            city: 'İzmir',    rating: 4.7, reviewCount: 86,  emoji: '💻', bg: '#F3E5F5', accent: '#6A1B9A', cat: 'Teknoloji' },
];

const MOCK_TOP: CardItem[] = [
  { id: 'mock-4', name: 'Ev Temizlik Pro',    desc: 'Profesyonel, güvenilir, eco-friendly temizlik', city: 'İstanbul', rating: 5.0, reviewCount: 204, emoji: '🏠', bg: '#E8F5E9', accent: '#2E7D32', cat: 'Ev Hizmetleri' },
  { id: 'mock-5', name: 'Yoga & Wellness',    desc: 'Tüm seviyelere yoga, meditasyon ve holistik sağlık', city: 'İstanbul', rating: 4.9, reviewCount: 173, emoji: '🧘', bg: '#FCE4EC', accent: '#AD1457', cat: 'Sağlık' },
  { id: 'mock-6', name: 'Oto Tamir Merkezi', desc: 'Hızlı, güvenilir araç bakım ve onarım',    city: 'Ankara',   rating: 4.8, reviewCount: 91,  emoji: '🚗', bg: '#E0F2F1', accent: '#00695C', cat: 'Otomotiv' },
];

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const { businesses, categories, searchQuery, selectedCategory } = useAppSelector(s => s.business);
  const { user } = useAppSelector(s => s.auth);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    dispatch(fetchCategories());
    dispatch(fetchBusinesses({ query: searchQuery, categoryId: selectedCategory ?? undefined }));
  }, [searchQuery, selectedCategory]);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    load();
    setRefreshing(false);
  };

  const toCard = (b: any): CardItem => ({
    id: b.id, name: b.name,
    desc: b.description?.slice(0, 60) ?? '',
    city: b.city ?? '',
    rating: b.rating ?? 0,
    reviewCount: b.review_count ?? 0,
    emoji: b.category?.icon ?? '🏪',
    bg: '#F0EBFA', accent: Colors.primary, cat: b.category?.name ?? '',
    imageUrl: b.cover_url ?? b.logo_url ?? null,
  });

  const isFiltering  = searchQuery.trim().length > 0 || selectedCategory !== null;
  const popularReal  = businesses.filter(b => b.is_featured || (b.rating ?? 0) >= 4.5).slice(0, 8);
  const topRatedReal = businesses.filter(b => (b.rating ?? 0) >= 4.7).slice(0, 8);
  const popularData  = (!isFiltering && popularReal.length  === 0) ? MOCK_POPULAR : popularReal.map(toCard);
  const topData      = (!isFiltering && topRatedReal.length === 0) ? MOCK_TOP     : topRatedReal.map(toCard);
  const isMockData   = !isFiltering && popularReal.length === 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >

        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoBg}>
              <Text style={styles.logoText}>LC</Text>
            </View>
            <View>
              <Text style={styles.appName}>LocalConnect</Text>
              <Text style={styles.appSub}>Yerel işletmeleri keşfet</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <Text style={{ fontSize: 17 }}>🔔</Text>
            </TouchableOpacity>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(user?.full_name?.[0] ?? 'U').toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* ── Search ── */}
        <View style={styles.px}>
          <SearchBar
            value={searchQuery}
            onChangeText={q => {
              dispatch(setSearchQuery(q));
              dispatch(fetchBusinesses({ query: q, categoryId: selectedCategory ?? undefined }));
            }}
            placeholder="İşletme veya hizmet ara..."
          />
        </View>

        {/* ── Categories ── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <TouchableOpacity
            style={[styles.chip, !selectedCategory && styles.chipActive]}
            onPress={() => { dispatch(setSelectedCategory(null)); dispatch(fetchBusinesses({ query: searchQuery })); }}
          >
            <Text style={[styles.chipText, !selectedCategory && styles.chipTextActive]}>Tümü</Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.chip, selectedCategory === cat.id && styles.chipActive]}
              onPress={() => { dispatch(setSelectedCategory(cat.id)); dispatch(fetchBusinesses({ query: searchQuery, categoryId: cat.id })); }}
            >
              <Text style={[styles.chipText, selectedCategory === cat.id && styles.chipTextActive]}>
                {cat.icon ? `${cat.icon} ` : ''}{cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Hero ── */}
        <View style={styles.px}>
          <LinearGradient
            colors={['#5200cc', '#7B2FFF']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            {/* decorative circles */}
            <View style={styles.heroCircle1} />
            <View style={styles.heroCircle2} />
            <View style={styles.heroContent}>
              <Text style={styles.heroLabel}>🌟 Türkiye Geneli</Text>
              <Text style={styles.heroTitle}>Yerel İşletmelerle{'\n'}Bağlantı Kur</Text>
              <Text style={styles.heroSub}>Çevrenizdeki en iyi hizmetleri keşfedin</Text>
              <TouchableOpacity style={styles.heroCta} onPress={() => { dispatch(setSelectedCategory(null)); dispatch(fetchBusinesses({})); }}>
                <Text style={styles.heroCtaText}>Hizmet Bul →</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>

        {/* ── Empty search state ── */}
        {isFiltering && popularData.length === 0 && (
          <View style={styles.emptySearch}>
            <Text style={styles.emptySearchIcon}>🔍</Text>
            <Text style={styles.emptySearchTitle}>Sonuç bulunamadı</Text>
            <Text style={styles.emptySearchText}>
              {searchQuery.trim() ? `"${searchQuery}" için eşleşme yok.` : 'Bu kategoride işletme bulunamadı.'}
            </Text>
          </View>
        )}

        {/* ── Popular Businesses ── */}
        {popularData.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Popüler İşletmeler</Text>
              {isMockData && <Text style={styles.mockNote}>Örnek veriler</Text>}
            </View>
            <TouchableOpacity style={styles.seeAllBtn}>
              <Text style={styles.seeAll}>Tümünü Gör</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            horizontal
            data={popularData}
            keyExtractor={b => b.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.popCard}
                activeOpacity={0.85}
                onPress={() => router.push(`/(user)/business/${item.id}` as any)}
              >
                {/* Visual area */}
                <View style={[styles.popVisual, { backgroundColor: item.bg }]}>
                  {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                  ) : (
                    <View style={[styles.popEmojiWrap, { backgroundColor: item.bg }]}>
                      <Text style={styles.popEmoji}>{item.emoji}</Text>
                    </View>
                  )}
                  {/* Gradient overlay */}
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.4)']}
                    style={styles.popGradient}
                    pointerEvents="none"
                  />
                  {/* Category chip */}
                  <View style={styles.popCatChip}>
                    <Text style={styles.popCatText}>{item.cat}</Text>
                  </View>
                  {/* Rating */}
                  <View style={styles.popRatingBadge}>
                    <Text style={styles.popRatingStar}>★</Text>
                    <Text style={styles.popRatingVal}>{item.rating.toFixed(1)}</Text>
                  </View>
                </View>
                {/* Info */}
                <View style={styles.popInfo}>
                  <Text style={styles.popName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.popDesc} numberOfLines={2}>{item.desc}</Text>
                  <View style={styles.popFooter}>
                    <Text style={styles.popCity}>📍 {item.city}</Text>
                    <Text style={styles.popReviews}>{item.reviewCount} yorum</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.popList}
            showsHorizontalScrollIndicator={false}
          />
        </View>
        )}

        {/* ── Top Rated ── */}
        {topData.length > 0 && (
        <View style={[styles.section, { paddingBottom: Spacing['4xl'] }]}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>En Çok Değerlendirilenler</Text>
              <Text style={styles.sectionSub}>Kullanıcı yorumlarına göre</Text>
            </View>
            <TouchableOpacity style={styles.seeAllBtn}>
              <Text style={styles.seeAll}>Tümünü Gör</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.px}>
            {topData.map(item => (
              <TouchableOpacity
                key={item.id}
                style={styles.topCard}
                activeOpacity={0.85}
                onPress={() => router.push(`/(user)/business/${item.id}` as any)}
              >
                {/* Thumb */}
                <View style={[styles.topThumb, { backgroundColor: item.bg }]}>
                  {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                  ) : (
                    <Text style={styles.topEmoji}>{item.emoji}</Text>
                  )}
                  <View style={[styles.topAccentBar, { backgroundColor: item.accent }]} />
                </View>
                {/* Info */}
                <View style={styles.topInfo}>
                  <View style={styles.topTopRow}>
                    <View style={[styles.topCatPill, { backgroundColor: item.accent + '18' }]}>
                      <Text style={[styles.topCatText, { color: item.accent }]}>{item.cat}</Text>
                    </View>
                    <View style={styles.topRatingRow}>
                      <Text style={styles.topStar}>★</Text>
                      <Text style={styles.topRating}>{item.rating.toFixed(1)}</Text>
                    </View>
                  </View>
                  <Text style={styles.topName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.topDesc} numberOfLines={1}>{item.desc}</Text>
                  <Text style={styles.topMeta}>📍 {item.city} · {item.reviewCount} yorum</Text>
                </View>
                <View style={styles.topArrow}>
                  <Text style={styles.topArrowText}>›</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F4F9' },
  px:   { paddingHorizontal: Spacing.lg },

  /* Header */
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  logoRow:     { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBg:      { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  logoText:    { color: Colors.white, fontWeight: '800', fontSize: 14, letterSpacing: 0.5 },
  appName:     { fontSize: Typography.base, fontWeight: '800', color: Colors.slate900, lineHeight: 18 },
  appSub:      { fontSize: 11, color: Colors.slate400, lineHeight: 15 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  iconBtn:     { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.slate100, ...Shadow.sm },
  avatar:      { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primaryMuted, borderWidth: 2, borderColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText:  { fontSize: Typography.sm, fontWeight: '800', color: Colors.primary },

  /* Chips */
  chips:        { paddingHorizontal: Spacing.lg, paddingVertical: 10, gap: 8 },
  chip:         { paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1.5, borderColor: Colors.slate200, backgroundColor: Colors.white },
  chipActive:   { borderColor: Colors.primary, backgroundColor: Colors.primaryMuted },
  chipText:     { fontSize: 13, fontWeight: '500', color: Colors.slate600 },
  chipTextActive:{ color: Colors.primary, fontWeight: '700' },

  /* Hero */
  hero:        { borderRadius: 20, padding: Spacing.xl, minHeight: 180, marginBottom: Spacing.xl, overflow: 'hidden' },
  heroCircle1: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.06)', top: -60, right: -40 },
  heroCircle2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.06)', bottom: -30, right: 60 },
  heroContent: { gap: 6 },
  heroLabel:   { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.7)', letterSpacing: 0.3 },
  heroTitle:   { fontSize: 24, fontWeight: '800', color: Colors.white, lineHeight: 32, marginTop: 2 },
  heroSub:     { fontSize: 13, color: 'rgba(255,255,255,0.7)', lineHeight: 18, marginBottom: 8 },
  heroCta:     { alignSelf: 'flex-start', backgroundColor: Colors.white, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 12 },
  heroCtaText: { color: Colors.primary, fontWeight: '800', fontSize: 13 },

  /* Section */
  section:       { marginBottom: Spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, marginBottom: 14 },
  sectionTitle:  { fontSize: Typography.lg, fontWeight: '800', color: Colors.slate900 },
  sectionSub:    { fontSize: 11, color: Colors.slate400, marginTop: 2 },
  seeAllBtn:     { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: Colors.primaryMuted },
  seeAll:        { fontSize: 12, fontWeight: '700', color: Colors.primary },
  mockNote:      { fontSize: 11, color: Colors.slate400, fontStyle: 'italic', marginTop: 1 },

  /* Popular cards */
  popList:    { paddingHorizontal: Spacing.lg, gap: 16, paddingRight: Spacing.lg },
  popCard:    { width: 245, backgroundColor: Colors.white, borderRadius: 20, overflow: 'hidden', ...Shadow.lg },

  popVisual:  { width: '100%', height: 180, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  popGradient:{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 90 },
  popCatChip: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.92)' },
  popCatText: { fontSize: 10, fontWeight: '700', color: Colors.slate800 },
  popEmojiWrap: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', ...Shadow.sm },
  popEmoji:   { fontSize: 42 },
  popRatingBadge: { position: 'absolute', bottom: 10, right: 10, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, ...Shadow.sm },
  popRatingStar:  { fontSize: 12, color: '#F59E0B' },
  popRatingVal:   { fontSize: 12, fontWeight: '800', color: Colors.slate900 },

  popInfo:    { padding: 14, gap: 5 },
  popName:    { fontSize: 15, fontWeight: '800', color: Colors.slate900 },
  popDesc:    { fontSize: 12, color: Colors.slate500, lineHeight: 17 },
  popFooter:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  popCity:    { fontSize: 11, color: Colors.slate400, fontWeight: '500' },
  popReviews: { fontSize: 11, color: Colors.slate400 },

  /* Top Rated */
  topCard:    { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 20, padding: 14, marginBottom: 12, ...Shadow.md },
  topThumb:   { width: 88, height: 88, borderRadius: 18, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  topEmoji:   { fontSize: 38 },
  topAccentBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 4 },

  topInfo:    { flex: 1, marginLeft: 14, gap: 3 },
  topTopRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topCatPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  topCatText: { fontSize: 10, fontWeight: '700' },
  topRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  topStar:    { fontSize: 12, color: '#F59E0B' },
  topRating:  { fontSize: 12, fontWeight: '800', color: Colors.slate900 },
  topName:    { fontSize: 15, fontWeight: '800', color: Colors.slate900 },
  topDesc:    { fontSize: 12, color: Colors.slate500, lineHeight: 17 },
  topMeta:    { fontSize: 11, color: Colors.slate400, marginTop: 2 },

  topArrow:      { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primaryMuted, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  topArrowText:  { fontSize: 20, color: Colors.primary, fontWeight: '700', marginTop: -2 },

  /* Empty search */
  emptySearch:      { alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing['3xl'], paddingHorizontal: Spacing.xl },
  emptySearchIcon:  { fontSize: 48, marginBottom: Spacing.md },
  emptySearchTitle: { fontSize: Typography.lg, fontWeight: '700', color: Colors.slate700, marginBottom: Spacing.sm },
  emptySearchText:  { fontSize: Typography.sm, color: Colors.slate400, textAlign: 'center' },
});
