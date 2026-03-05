import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  TextInput,
  ActivityIndicator,
  Modal,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { useAppDispatch, useAppSelector } from "../../../src/hooks";
import { fetchBusinessById } from "../../../src/store/slices/businessSlice";
import {
  fetchReviews,
  createReview,
} from "../../../src/store/slices/reviewSlice";
import { fetchServices } from "../../../src/store/slices/serviceSlice";
import { supabase } from "../../../src/lib/supabase";
import { Badge } from "../../../src/components/ui/Badge";
import { Button } from "../../../src/components/ui/Button";
import {
  Colors,
  Typography,
  Spacing,
  Radius,
  Shadow,
} from "../../../src/theme";
import type { OpeningHours } from "../../../src/types";

const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;
const DAY_LABELS: Record<string, string> = {
  monday: "Pzt",
  tuesday: "Sal",
  wednesday: "Çar",
  thursday: "Per",
  friday: "Cum",
  saturday: "Cmt",
  sunday: "Paz",
};

function getOpenStatus(hours: any): { open: boolean; label: string } {
  if (!hours) return { open: false, label: "Saatler belirtilmemiş" };
  const dayNames = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  const today = dayNames[new Date().getDay()];
  const dh = hours[today];
  if (!dh || dh.closed) return { open: false, label: "Bugün kapalı" };
  const now = new Date().getHours() * 60 + new Date().getMinutes();
  const [oh, om] = dh.open.split(":").map(Number);
  const [ch, cm] = dh.close.split(":").map(Number);
  const isOpen = now >= oh * 60 + om && now < ch * 60 + cm;
  return {
    open: isOpen,
    label: isOpen
      ? `Açık · ${dh.close}'de kapanıyor`
      : `Kapalı · ${dh.open}'de açılıyor`,
  };
}

export default function BusinessDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { selectedBusiness } = useAppSelector((s) => s.business);
  const { reviews, isLoading: reviewsLoading } = useAppSelector(
    (s) => s.reviews,
  );
  const { services } = useAppSelector((s) => s.services);
  const { user } = useAppSelector((s) => s.auth);

  const [isFav, setIsFav] = useState(false);
  const [favId, setFavId] = useState<string | null>(null);
  const [favLoading, setFavLoading] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    setNotFound(false);
    dispatch(fetchBusinessById(id))
      .unwrap()
      .catch(() => setNotFound(true));
    dispatch(fetchReviews(id));
    dispatch(fetchServices(id));
    checkFav();
  }, [id]);

  async function checkFav() {
    if (!user || !id) return;
    const { data } = await supabase
      .from("favorites")
      .select("id")
      .eq("user_id", user.id)
      .eq("business_id", id)
      .maybeSingle();
    if (data) {
      setIsFav(true);
      setFavId(data.id);
    }
  }

  async function toggleFav() {
    if (!user || !id) return;
    setFavLoading(true);
    try {
      if (isFav && favId) {
        await supabase.from("favorites").delete().eq("id", favId);
        setIsFav(false);
        setFavId(null);
      } else {
        const { data } = await supabase
          .from("favorites")
          .insert({ user_id: user.id, business_id: id })
          .select("id")
          .single();
        setIsFav(true);
        setFavId(data?.id ?? null);
      }
    } catch {}
    setFavLoading(false);
  }

  async function submitReview() {
    if (!user || !id) return;
    setSubmitting(true);
    try {
      await dispatch(
        createReview({
          businessId: id,
          userId: user.id,
          rating,
          content: content || undefined,
        }),
      ).unwrap();
      setShowReview(false);
      setContent("");
      setRating(5);
    } catch (e: any) {
      Alert.alert("Hata", e.message ?? "Yorum gönderilemedi");
    }
    setSubmitting(false);
  }

  const biz = selectedBusiness;

  if (notFound) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity
          style={[styles.backBtnStatic, { marginTop: insets.top + 8 }]}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <View style={styles.loading}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🏪</Text>
          <Text
            style={{
              fontSize: Typography.lg,
              fontWeight: Typography.bold,
              color: Colors.slate900,
              marginBottom: 8,
            }}
          >
            İşletme bulunamadı
          </Text>
          <Text
            style={{
              fontSize: Typography.sm,
              color: Colors.slate400,
              textAlign: "center",
            }}
          >
            Bu ilan kaldırılmış ya da henüz mevcut değil.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!biz) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const hours = biz.opening_hours as OpeningHours | null;
  const openStatus = getOpenStatus(hours);

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          {biz.cover_url || biz.logo_url ? (
            <Image
              source={{ uri: biz.cover_url ?? biz.logo_url! }}
              style={styles.heroImage}
            />
          ) : (
            <View style={[styles.heroImage, styles.heroPlaceholder]}>
              <Text style={styles.heroPlaceholderText}>🏪</Text>
            </View>
          )}
          <View style={styles.heroOverlay} pointerEvents="none" />
          {/* Back */}
          <TouchableOpacity
            style={[styles.backBtn, { top: insets.top + 8 }]}
            onPress={() => router.back()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>
          {/* Fav */}
          <TouchableOpacity
            style={[styles.favBtn, { top: insets.top + 8 }]}
            onPress={toggleFav}
            disabled={favLoading}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.favIcon}>{isFav ? "♥" : "♡"}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {/* Title row */}
          <View style={styles.titleRow}>
            <View style={styles.titleLeft}>
              <Text style={styles.name}>{biz.name}</Text>
              {biz.is_verified && (
                <Text style={styles.verified}>✓ Doğrulandı</Text>
              )}
            </View>
            {biz.is_featured && <Badge label="Öne Çıkan" variant="primary" />}
          </View>

          {/* Open / Closed status */}
          <View style={styles.openRow}>
            <View
              style={[
                styles.openDot,
                {
                  backgroundColor: openStatus.open
                    ? Colors.emerald600
                    : Colors.red500,
                },
              ]}
            />
            <Text
              style={[
                styles.openLabel,
                { color: openStatus.open ? Colors.emerald600 : Colors.red500 },
              ]}
            >
              {openStatus.label}
            </Text>
          </View>

          {/* Category + Rating */}
          <View style={styles.metaRow}>
            {biz.category && (
              <Text style={styles.category}>
                {biz.category.icon ?? "🏷"} {biz.category.name}
              </Text>
            )}
            <View style={styles.ratingRow}>
              <Text style={styles.star}>★</Text>
              <Text style={styles.ratingVal}>
                {biz.rating?.toFixed(1) ?? "—"}
              </Text>
              <Text style={styles.reviewCount}>({biz.review_count} yorum)</Text>
            </View>
          </View>

          {/* City */}
          {(biz.city || biz.district) && (
            <Text style={styles.location}>
              📍 {[biz.district, biz.city].filter(Boolean).join(", ")}
            </Text>
          )}

          {/* Action buttons */}
          <View style={styles.actions}>
            {biz.phone && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => Linking.openURL(`tel:${biz.phone}`)}
              >
                <Text style={styles.actionIcon}>📞</Text>
                <Text style={styles.actionLabel}>Ara</Text>
              </TouchableOpacity>
            )}
            {biz.website && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => Linking.openURL(biz.website!)}
              >
                <Text style={styles.actionIcon}>🌐</Text>
                <Text style={styles.actionLabel}>Web Sitesi</Text>
              </TouchableOpacity>
            )}
            {biz.email && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => Linking.openURL(`mailto:${biz.email}`)}
              >
                <Text style={styles.actionIcon}>✉️</Text>
                <Text style={styles.actionLabel}>E-posta</Text>
              </TouchableOpacity>
            )}
            {biz.address && (
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() =>
                  Linking.openURL(
                    `https://maps.google.com/?q=${encodeURIComponent([biz.address, biz.city].filter(Boolean).join(", "))}`,
                  )
                }
              >
                <Text style={styles.actionIcon}>🗺</Text>
                <Text style={styles.actionLabel}>Harita</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Description */}
          {biz.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Hakkında</Text>
              <Text style={styles.description}>{biz.description}</Text>
            </View>
          )}

          {/* Address */}
          {biz.address && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Adres</Text>
              <Text style={styles.addressText}>
                {biz.address}
                {biz.district ? `, ${biz.district}` : ""}
                {biz.city ? `, ${biz.city}` : ""}
              </Text>
            </View>
          )}

          {/* Services */}
          {services.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Hizmetler</Text>
              {services.map((svc: any) => (
                <View key={svc.id} style={styles.serviceRow}>
                  <View style={styles.serviceLeft}>
                    <Text style={styles.serviceName}>{svc.name}</Text>
                    {svc.description && (
                      <Text style={styles.serviceDesc}>{svc.description}</Text>
                    )}
                    {svc.duration_minutes && (
                      <Text style={styles.serviceMeta}>
                        ⏱ {svc.duration_minutes} min
                      </Text>
                    )}
                  </View>
                  {svc.price != null && (
                    <Text style={styles.servicePrice}>
                      {svc.price > 0
                        ? `₺${svc.price}${svc.price_unit ? `/${svc.price_unit}` : ""}`
                        : "Ücretsiz"}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Opening Hours */}
          {hours && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Çalışma Saatleri</Text>
              {DAYS.map((day) => {
                const dh = hours[day];
                if (!dh) return null;
                return (
                  <View key={day} style={styles.hoursRow}>
                    <Text style={styles.dayLabel}>{DAY_LABELS[day]}</Text>
                    <Text
                      style={[styles.hoursText, dh.closed && styles.closedText]}
                    >
                      {dh.closed ? "Kapalı" : `${dh.open} – ${dh.close}`}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          {/* Reviews */}
          <View style={styles.section}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.sectionTitle}>
                Yorumlar ({reviews.length})
              </Text>
              <TouchableOpacity
                onPress={() => setShowReview(true)}
                style={styles.addReviewBtn}
              >
                <Text style={styles.addReviewText}>+ Yorum Yaz</Text>
              </TouchableOpacity>
            </View>

            {reviewsLoading && (
              <ActivityIndicator
                color={Colors.primary}
                style={{ marginVertical: Spacing.md }}
              />
            )}

            {reviews.length === 0 && !reviewsLoading && (
              <View style={styles.emptyReviews}>
                <Text style={styles.emptyReviewsText}>
                  Henüz yorum yok. İlk yorumu sen yap!
                </Text>
              </View>
            )}

            {reviews.map((review: any) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View style={styles.reviewAvatar}>
                    <Text style={styles.reviewAvatarText}>
                      {(review.user?.full_name?.[0] ?? "U").toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.reviewMeta}>
                    <Text style={styles.reviewName}>
                      {review.user?.full_name ?? "Anonim"}
                    </Text>
                    <View style={styles.reviewStars}>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Text
                          key={i}
                          style={{
                            fontSize: 12,
                            color:
                              i <= review.rating
                                ? Colors.yellow500
                                : Colors.slate200,
                          }}
                        >
                          ★
                        </Text>
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewDate}>
                    {new Date(review.created_at).toLocaleDateString()}
                  </Text>
                </View>
                {review.content && (
                  <Text style={styles.reviewContent}>{review.content}</Text>
                )}
                {review.replies?.map((reply) => (
                  <View key={reply.id} style={styles.replyBox}>
                    <Text style={styles.replyOwner}>Sahip yanıtladı:</Text>
                    <Text style={styles.replyContent}>{reply.content}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Add Review Modal */}
      <Modal
        visible={showReview}
        animationType="slide"
        transparent
        presentationStyle="overFullScreen"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Yorum Yaz</Text>
            <Text style={styles.modalSubtitle}>{biz.name}</Text>

            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((i) => (
                <TouchableOpacity key={i} onPress={() => setRating(i)}>
                  <Text
                    style={{
                      fontSize: 36,
                      color: i <= rating ? Colors.yellow500 : Colors.slate200,
                    }}
                  >
                    ★
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.reviewInput}
              placeholder="Deneyiminizi paylaşın (isteğe bağlı)..."
              placeholderTextColor={Colors.slate400}
              multiline
              numberOfLines={4}
              value={content}
              onChangeText={setContent}
              textAlignVertical="top"
            />

            <View style={styles.modalActions}>
              <Button
                label="İptal"
                variant="ghost"
                onPress={() => setShowReview(false)}
                style={{ flex: 1 }}
              />
              <Button
                label="Gönder"
                onPress={submitReview}
                loading={submitting}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.backgroundLight },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  backBtnStatic: {
    margin: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  openRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  openDot: { width: 8, height: 8, borderRadius: 4 },
  openLabel: { fontSize: Typography.sm, fontWeight: "600" },

  hero: { height: 240, position: "relative" },
  heroImage: { width: "100%", height: "100%" },
  heroPlaceholder: {
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  heroPlaceholderText: { fontSize: 64 },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  backBtn: {
    position: "absolute",
    top: Spacing.lg,
    left: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
    ...Shadow.md,
  },
  backIcon: {
    fontSize: 24,
    color: Colors.slate900,
    fontWeight: Typography.bold,
    marginTop: -2,
  },
  favBtn: {
    position: "absolute",
    top: Spacing.lg,
    right: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
    ...Shadow.md,
  },
  favIcon: { fontSize: 22, color: Colors.red500 },

  body: { padding: Spacing.lg, gap: Spacing.lg },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleLeft: { flex: 1, gap: 2 },
  name: {
    fontSize: Typography["2xl"],
    fontWeight: Typography.bold,
    color: Colors.slate900,
  },
  verified: {
    fontSize: Typography.sm,
    color: Colors.emerald600,
    fontWeight: Typography.semibold,
  },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  category: { fontSize: Typography.base, color: Colors.slate600 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  star: { fontSize: Typography.base, color: Colors.yellow500 },
  ratingVal: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.slate900,
  },
  reviewCount: { fontSize: Typography.sm, color: Colors.slate500 },

  location: { fontSize: Typography.base, color: Colors.slate600 },

  actions: { flexDirection: "row", gap: Spacing.sm, flexWrap: "wrap" },
  actionBtn: {
    flex: 1,
    minWidth: 70,
    alignItems: "center",
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    gap: Spacing.xs,
    ...Shadow.sm,
  },
  actionIcon: { fontSize: 22 },
  actionLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.primary,
  },

  section: { gap: Spacing.md },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.slate900,
  },
  description: {
    fontSize: Typography.base,
    color: Colors.slate600,
    lineHeight: 22,
  },
  addressText: { fontSize: Typography.base, color: Colors.slate600 },

  serviceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate100,
    ...Shadow.sm,
  },
  serviceLeft: { flex: 1, gap: 2 },
  serviceName: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.slate900,
  },
  serviceDesc: { fontSize: Typography.sm, color: Colors.slate500 },
  serviceMeta: { fontSize: Typography.xs, color: Colors.slate400 },
  servicePrice: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },

  hoursRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate100,
  },
  dayLabel: {
    fontSize: Typography.base,
    color: Colors.slate700,
    fontWeight: Typography.medium,
    width: 40,
  },
  hoursText: { fontSize: Typography.base, color: Colors.slate600 },
  closedText: { color: Colors.red500 },

  reviewsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addReviewBtn: {
    backgroundColor: Colors.primaryMuted,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  addReviewText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.primary,
  },
  emptyReviews: { alignItems: "center", paddingVertical: Spacing.xl },
  emptyReviewsText: { color: Colors.slate400, fontSize: Typography.base },

  reviewCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.slate100,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  reviewTop: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewAvatarText: {
    fontSize: Typography.base,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  reviewMeta: { flex: 1 },
  reviewName: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.slate800,
  },
  reviewStars: { flexDirection: "row" },
  reviewDate: { fontSize: Typography.xs, color: Colors.slate400 },
  reviewContent: {
    fontSize: Typography.sm,
    color: Colors.slate600,
    lineHeight: 20,
  },
  replyBox: {
    backgroundColor: Colors.slate50,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    gap: 2,
  },
  replyOwner: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  replyContent: { fontSize: Typography.sm, color: Colors.slate600 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius["2xl"],
    borderTopRightRadius: Radius["2xl"],
    padding: Spacing["2xl"],
    gap: Spacing.lg,
  },
  modalTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.slate900,
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: Typography.base,
    color: Colors.slate500,
    textAlign: "center",
    marginTop: -Spacing.sm,
  },
  starsRow: { flexDirection: "row", justifyContent: "center", gap: Spacing.sm },
  reviewInput: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.slate200,
    padding: Spacing.md,
    fontSize: Typography.base,
    color: Colors.slate900,
    minHeight: 100,
  },
  modalActions: { flexDirection: "row", gap: Spacing.md },
});
