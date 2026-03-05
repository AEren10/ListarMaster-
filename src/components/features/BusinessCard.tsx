import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../theme';
import type { Business } from '../../types';

interface BusinessCardProps {
  business: Business;
  onPress: (id: string) => void;
  variant?: 'horizontal' | 'vertical';
}

export function BusinessCard({ business, onPress, variant = 'vertical' }: BusinessCardProps) {
  const hasImage = !!(business.cover_url || business.logo_url);

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity onPress={() => onPress(business.id)} style={styles.horizontal} activeOpacity={0.82}>
        {/* Image / Placeholder */}
        <View style={styles.hImageWrap}>
          {hasImage ? (
            <Image
              source={{ uri: business.cover_url ?? business.logo_url! }}
              style={styles.hImage}
            />
          ) : (
            <View style={[styles.hImage, styles.hImageFallback]}>
              <Text style={styles.hFallbackEmoji}>
                {business.category?.icon ?? '🏪'}
              </Text>
            </View>
          )}
          {business.is_verified && (
            <View style={styles.hVerifiedBadge}>
              <Text style={styles.hVerifiedIcon}>✓</Text>
            </View>
          )}
        </View>

        {/* Info */}
        <View style={styles.hBody}>
          <View style={styles.hTopRow}>
            <Text style={styles.hName} numberOfLines={1}>{business.name}</Text>
            {business.is_featured && (
              <View style={styles.hFeaturedPill}>
                <Text style={styles.hFeaturedText}>Öne Çıkan</Text>
              </View>
            )}
          </View>
          {(business.description || business.category?.name) ? (
            <Text style={styles.hDesc} numberOfLines={1}>
              {business.description ?? business.category?.name}
            </Text>
          ) : null}
          <View style={styles.hFooter}>
            <View style={styles.hRatingRow}>
              <Text style={styles.hStar}>★</Text>
              <Text style={styles.hRatingVal}>{business.rating?.toFixed(1) ?? '—'}</Text>
              {business.review_count != null && (
                <Text style={styles.hReviewCount}>({business.review_count})</Text>
              )}
            </View>
            {(business.city || business.district) ? (
              <Text style={styles.hCity} numberOfLines={1}>
                📍 {business.district ?? business.city}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.hArrow}>
          <Text style={styles.hArrowText}>›</Text>
        </View>
      </TouchableOpacity>
    );
  }

  /* ── Vertical variant ── */
  return (
    <TouchableOpacity onPress={() => onPress(business.id)} style={styles.vertical} activeOpacity={0.82}>
      {/* Image area */}
      <View style={styles.vImageWrap}>
        {hasImage ? (
          <Image
            source={{ uri: business.cover_url ?? business.logo_url! }}
            style={styles.vImage}
          />
        ) : (
          <View style={[styles.vImage, styles.vImageFallback]}>
            <Text style={styles.vFallbackEmoji}>
              {business.category?.icon ?? '🏪'}
            </Text>
          </View>
        )}

        {/* Gradient overlay at bottom */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.45)']}
          style={styles.vGradient}
          pointerEvents="none"
        />

        {/* Category pill — top left */}
        {business.category?.name && (
          <View style={styles.vCatPill}>
            <Text style={styles.vCatText} numberOfLines={1}>
              {business.category.icon ? `${business.category.icon} ` : ''}{business.category.name}
            </Text>
          </View>
        )}

        {/* Rating — top right */}
        <View style={styles.vRatingBadge}>
          <Text style={styles.vRatingStar}>★</Text>
          <Text style={styles.vRatingVal}>{business.rating?.toFixed(1) ?? '—'}</Text>
        </View>

        {/* Featured badge — bottom left on gradient */}
        {business.is_featured && (
          <View style={styles.vFeaturedBadge}>
            <Text style={styles.vFeaturedText}>✦ Öne Çıkan</Text>
          </View>
        )}

        {/* Verified — bottom right */}
        {business.is_verified && (
          <View style={styles.vVerifiedBadge}>
            <Text style={styles.vVerifiedText}>✓</Text>
          </View>
        )}
      </View>

      {/* Body */}
      <View style={styles.vBody}>
        <Text style={styles.vName} numberOfLines={1}>{business.name}</Text>
        {(business.description || business.category?.name) ? (
          <Text style={styles.vDesc} numberOfLines={2}>
            {business.description ?? business.category?.name}
          </Text>
        ) : null}
        <View style={styles.vFooter}>
          <Text style={styles.vCity} numberOfLines={1}>
            📍 {[business.district, business.city].filter(Boolean).join(', ') || '—'}
          </Text>
          {business.review_count != null && (
            <Text style={styles.vReviews}>{business.review_count} yorum</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  /* ── Horizontal ── */
  horizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate100,
    ...Shadow.md,
  },

  hImageWrap: { position: 'relative' },
  hImage: {
    width: 86,
    height: 86,
    borderRadius: Radius.lg,
    backgroundColor: Colors.slate100,
  },
  hImageFallback: {
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hFallbackEmoji: { fontSize: 32 },
  hVerifiedBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.emerald600,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  hVerifiedIcon: { fontSize: 11, color: Colors.white, fontWeight: '800' },

  hBody: { flex: 1, gap: 4 },
  hTopRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hName: {
    flex: 1,
    fontSize: Typography.md,
    fontWeight: '700',
    color: Colors.slate900,
  },
  hFeaturedPill: {
    backgroundColor: Colors.primaryMuted,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  hFeaturedText: { fontSize: 10, fontWeight: '700', color: Colors.primary },

  hDesc: { fontSize: Typography.sm, color: Colors.slate500, lineHeight: 17 },

  hFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  hRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  hStar: { fontSize: 13, color: '#F59E0B' },
  hRatingVal: { fontSize: 13, fontWeight: '700', color: Colors.slate800 },
  hReviewCount: { fontSize: 11, color: Colors.slate400 },
  hCity: { fontSize: 11, color: Colors.slate500, fontWeight: '500', maxWidth: 120 },

  hArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hArrowText: { fontSize: 18, color: Colors.primary, fontWeight: '700', marginTop: -1 },

  /* ── Vertical ── */
  vertical: {
    width: 230,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadow.lg,
  },

  vImageWrap: { height: 175, position: 'relative' },
  vImage: { width: '100%', height: '100%' },
  vImageFallback: {
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vFallbackEmoji: { fontSize: 52 },

  vGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },

  vCatPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
    maxWidth: 130,
  },
  vCatText: { fontSize: 10, fontWeight: '700', color: Colors.slate800 },

  vRatingBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  vRatingStar: { fontSize: 12, color: '#F59E0B' },
  vRatingVal: { fontSize: 12, fontWeight: '800', color: Colors.slate900 },

  vFeaturedBadge: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: Colors.primary,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  vFeaturedText: { fontSize: 10, fontWeight: '700', color: Colors.white },

  vVerifiedBadge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.emerald600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vVerifiedText: { fontSize: 12, color: Colors.white, fontWeight: '800' },

  vBody: { padding: Spacing.md, gap: 4 },
  vName: {
    fontSize: Typography.md,
    fontWeight: '800',
    color: Colors.slate900,
  },
  vDesc: {
    fontSize: Typography.sm,
    color: Colors.slate500,
    lineHeight: 18,
  },
  vFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  vCity: { fontSize: 11, color: Colors.slate500, flex: 1 },
  vReviews: { fontSize: 11, color: Colors.slate400 },
});
