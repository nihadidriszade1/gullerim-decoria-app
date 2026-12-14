import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductCard } from '@/components/ProductCard';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { useCart } from '@/context/CartContext';
import { useCatalog } from '@/context/CatalogContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { BRANDS } from '@/theme/brands';
import { ProductReview, ProductVariant } from '@/types/store';
import {
  buildWhatsAppProductUrl,
  formatPrice,
  getDiscountPercent,
  openExternalUrl,
} from '@/utils/format';

export default function ProductDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProductById, getProductsByBrand } = useCatalog();
  const { setActiveBrand } = useBrand();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const { user, savedAddress, addQuoteRequest } = useAuth();

  const product = id ? getProductById(id) : undefined;
  const defaultVariant =
    product?.variants?.find((v) => v.price === product.price) ??
    product?.variants?.[0];
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | undefined>(
    defaultVariant
  );
  const [quantity, setQuantity] = useState(1);
  const [zoomVisible, setZoomVisible] = useState(false);

  // Interactive User Reviews
  const [localReviews, setLocalReviews] = useState<ProductReview[]>([]);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewAuthor, setReviewAuthor] = useState(user?.name || '');
  const [reviewComment, setReviewComment] = useState('');

  // Request Quote Modal (Gullerim FOB Request Quote)
  const [quoteModalVisible, setQuoteModalVisible] = useState(false);
  const [quoteName, setQuoteName] = useState(user?.name || savedAddress.fullName || '');
  const [quotePhone, setQuotePhone] = useState(
    user?.phone || savedAddress.phone || '+994 '
  );
  const [quoteEmail, setQuoteEmail] = useState(
    user?.email || savedAddress.email || ''
  );
  const [quoteQty, setQuoteQty] = useState('10');
  const [quoteMessage, setQuoteMessage] = useState('');

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return getProductsByBrand(product.brand)
      .filter((p) => p.id !== product.id)
      .slice(0, 4);
  }, [product, getProductsByBrand]);

  if (!product) {
    return (
      <View style={[styles.notFound, { paddingTop: insets.top + 40 }]}>
        <Ionicons name="alert-circle-outline" size={48} color="#94A3B8" />
        <Text style={styles.notFoundTitle}>Məhsul tapılmadı</Text>
        <Pressable onPress={() => router.back()} style={styles.backFallbackBtn}>
          <Text style={styles.backFallbackText}>Geri qayıt</Text>
        </Pressable>
      </View>
    );
  }

  const brand = BRANDS[product.brand];
  const activeVariant =
    selectedVariant && product.variants?.some((v) => v.id === selectedVariant.id)
      ? selectedVariant
      : defaultVariant;
  const activePrice = activeVariant ? activeVariant.price : product.price;
  const activeOriginal = activeVariant?.originalPrice ?? product.originalPrice;
  const activeSku = activeVariant?.sku || product.sku;
  const discount = getDiscountPercent(activePrice, activeOriginal);
  const liked = isWishlisted(product.id);
  const allReviews = [...localReviews, ...(product.reviews ?? [])];

  const handleAddToCart = () => {
    addToCart(product, activeVariant, quantity);
    showToast({
      message: `${quantity} ədəd səbətinizə əlavə edildi`,
      type: 'success',
      actionLabel: 'Səbətə keç',
      onAction: () => router.push('/(tabs)/cart'),
    });
  };

  const handleBuyNow = () => {
    addToCart(product, activeVariant, quantity);
    router.push({
      pathname: '/checkout',
      params: { brand: product.brand },
    });
  };

  const handleWhatsAppOrder = () => {
    const url = buildWhatsAppProductUrl(brand, product, activeVariant, quantity);
    openExternalUrl(url);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${product.name} — ${formatPrice(activePrice)}\n${product.productUrl}`,
      });
    } catch {
      // ignore cancel
    }
  };

  const handleSubmitReview = () => {
    if (!reviewComment.trim()) {
      Alert.alert('Rəy yazın', 'Zəhmət olmasa məhsul haqqında fikrinizi qeyd edin.');
      return;
    }
    setLocalReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: reviewAuthor.trim() || 'Müştəri',
        rating: reviewRating,
        date: 'İndi',
        comment: reviewComment.trim(),
        verified: true,
      },
      ...prev,
    ]);
    setReviewComment('');
    setReviewModalVisible(false);
    showToast({
      message: 'Rəyiniz dərc olundu! Təşəkkür edirik.',
      type: 'success',
    });
  };

  const handleSubmitQuote = () => {
    if (!quoteName.trim() || !quotePhone.trim()) {
      Alert.alert(
        'Məlumat əksikdir',
        'Zəhmət olmasa adınızı və telefon nömrənizi daxil edin.'
      );
      return;
    }
    addQuoteRequest({
      id: `qr-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      brand: product.brand,
      name: quoteName.trim(),
      phone: quotePhone.trim(),
      email: quoteEmail.trim(),
      quantity: Math.max(1, Number(quoteQty) || 1),
      message: quoteMessage.trim(),
      createdAt: new Date().toISOString(),
    });
    setQuoteModalVisible(false);
    showToast({
      message: 'Qiymət təklifi sorğunuz qeydə alındı!',
      type: 'success',
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: brand.colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-Bleed Hero Gallery with Tap-to-Zoom */}
        <Pressable onPress={() => setZoomVisible(true)} style={styles.heroWrap}>
          <Image
            source={{ uri: product.images[0] }}
            style={styles.heroImage}
            contentFit="cover"
            transition={250}
          />

          {/* Floating Nav Bar */}
          <View style={[styles.topControls, { top: Math.max(insets.top, 12) + 6 }]}>
            <Pressable onPress={() => router.back()} style={styles.circleBtn}>
              <Ionicons name="arrow-back" size={20} color="#0E3149" />
            </Pressable>

            <View style={styles.topRight}>
              <Pressable onPress={handleShare} style={styles.circleBtn}>
                <Ionicons name="share-social-outline" size={19} color="#0E3149" />
              </Pressable>
              <Pressable
                onPress={() => {
                  toggleWishlist(product.id);
                  showToast({
                    message: liked
                      ? 'Seçilmişlərdən çıxarıldı'
                      : 'Seçilmişlərə əlavə edildi',
                    type: 'info',
                    durationMs: 1500,
                  });
                }}
                style={styles.circleBtn}
              >
                <Ionicons
                  name={liked ? 'heart' : 'heart-outline'}
                  size={20}
                  color={liked ? '#E5484D' : '#0E3149'}
                />
              </Pressable>
            </View>
          </View>

          {/* Bottom-left Store Pill + Bottom-right Zoom Hint */}
          <View style={[styles.storeBadge, { backgroundColor: brand.colors.primary }]}>
            <Ionicons
              name={product.brand === 'gullerim' ? 'leaf' : 'sparkles'}
              size={12}
              color="#FFFFFF"
            />
            <Text style={styles.storeBadgeText}>{brand.displayName}</Text>
          </View>

          <View style={styles.zoomHint}>
            <Ionicons name="expand-outline" size={14} color="#FFFFFF" />
            <Text style={styles.zoomHintText}>Böyüt</Text>
          </View>
        </Pressable>

        {/* Details Sheet */}
        <View style={styles.detailsSheet}>
          {/* Social Proof Urgency Bar */}
          {product.soldCount && product.soldCount > 20 && (
            <View style={styles.socialProofBar}>
              <Ionicons name="flame" size={15} color="#EA580C" />
              <Text style={styles.socialProofText}>
                Populyar seçim: indiyədək <Text style={{ fontWeight: '900' }}>{product.soldCount}+</Text> dəfə sifariş edilib
              </Text>
            </View>
          )}

          <View style={styles.metaLine}>
            <Text style={[styles.categoryLabel, { color: brand.colors.primary }]}>
              {product.categoryName}
            </Text>
            <Text style={styles.skuLabel}>SKU: {activeSku}</Text>
          </View>

          <Text style={styles.title}>{product.name}</Text>

          <View style={styles.ratingStockRow}>
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={15} color="#F59E0B" />
              <Text style={styles.ratingValue}>{product.rating.toFixed(1)}</Text>
              <Text style={styles.ratingCount}>
                ({product.reviewsCount + localReviews.length} dəyərləndirmə)
              </Text>
            </View>
            <View
              style={[
                styles.stockPill,
                {
                  backgroundColor: product.inStock ? '#EAF8F1' : '#FEECEC',
                },
              ]}
            >
              <View
                style={[
                  styles.stockDot,
                  { backgroundColor: product.inStock ? '#2FA870' : '#E5484D' },
                ]}
              />
              <Text
                style={[
                  styles.stockText,
                  { color: product.inStock ? '#1F7A4D' : '#B42318' },
                ]}
              >
                {product.inStock ? 'Stokda var' : 'Stokda yoxdur'}
              </Text>
            </View>
          </View>

          {/* Price Block */}
          <View style={styles.priceRow}>
            <Text style={[styles.priceMain, { color: brand.colors.heading }]}>
              {formatPrice(activePrice)}
            </Text>
            {activeOriginal && activeOriginal > activePrice && (
              <Text style={styles.priceOld}>{formatPrice(activeOriginal)}</Text>
            )}
            {discount !== null && (
              <View style={styles.discountChip}>
                <Text style={styles.discountText}>-{discount}%</Text>
              </View>
            )}
          </View>

          {/* Trust Micro-Chips Strip */}
          <View style={styles.trustRow}>
            <View style={styles.trustChip}>
              <Ionicons name="shield-checkmark-outline" size={14} color="#1F7A4D" />
              <Text style={styles.trustChipText}>ATB 3D Secure</Text>
            </View>
            <View style={styles.trustChip}>
              <Ionicons name="ribbon-outline" size={14} color="#0E3149" />
              <Text style={styles.trustChipText}>Rəsmi Zəmanət</Text>
            </View>
            <View style={styles.trustChip}>
              <Ionicons name="flash-outline" size={14} color="#EA580C" />
              <Text style={styles.trustChipText}>Sürətli Kuryer</Text>
            </View>
          </View>

          {/* Expected Delivery Banner */}
          <View
            style={[
              styles.deliveryBanner,
              {
                backgroundColor: brand.colors.primarySoft,
                borderColor: brand.colors.primaryMuted,
              },
            ]}
          >
            <View
              style={[
                styles.deliveryIconCircle,
                { backgroundColor: brand.colors.primary },
              ]}
            >
              <Ionicons name="car-outline" size={16} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.deliveryTitle}>Təxmini çatdırılma</Text>
              <Text
                style={[styles.deliveryValue, { color: brand.colors.primaryDark }]}
              >
                {product.expectedDelivery || brand.shipping.estimatedDays}
              </Text>
            </View>
            {product.freeShipping && (
              <View style={styles.freeTag}>
                <Text style={styles.freeTagText}>PULSUZ</Text>
              </View>
            )}
          </View>

          {/* Variants Selector */}
          {product.variants && product.variants.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionLabel}>
                {product.variants[0].attributeName}:{' '}
                <Text style={{ color: brand.colors.primary }}>
                  {activeVariant?.label}
                </Text>
              </Text>
              <View style={styles.variantGrid}>
                {product.variants.map((variant) => {
                  const selected = activeVariant?.id === variant.id;
                  return (
                    <Pressable
                      key={variant.id}
                      onPress={() => setSelectedVariant(variant)}
                      style={[
                        styles.variantChip,
                        selected && {
                          borderColor: brand.colors.primary,
                          backgroundColor: brand.colors.primarySoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.variantTitle,
                          selected && { color: brand.colors.primaryDark },
                        ]}
                      >
                        {variant.label}
                      </Text>
                      <Text style={styles.variantPrice}>
                        {formatPrice(variant.price)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {/* Quantity Stepper */}
          <View style={styles.qtyRow}>
            <Text style={styles.sectionLabel}>Say seçimi (maks. 15)</Text>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                style={styles.stepBtn}
              >
                <Ionicons name="remove" size={18} color="#0E3149" />
              </Pressable>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <Pressable
                onPress={() => setQuantity((q) => Math.min(15, q + 1))}
                style={styles.stepBtn}
              >
                <Ionicons name="add" size={18} color="#0E3149" />
              </Pressable>
            </View>
          </View>

          {/* Direct Action Pills: WhatsApp Order + Request Quote */}
          <View style={styles.specialActions}>
            <Pressable onPress={handleWhatsAppOrder} style={styles.whatsappBtn}>
              <Ionicons name="logo-whatsapp" size={19} color="#FFFFFF" />
              <Text style={styles.whatsappBtnText}>WhatsApp-la dərhal sifariş et</Text>
            </Pressable>

            {product.supportsQuoteRequest && (
              <Pressable
                onPress={() => setQuoteModalVisible(true)}
                style={[styles.quoteBtn, { borderColor: brand.colors.primary }]}
              >
                <Ionicons
                  name="document-text-outline"
                  size={18}
                  color={brand.colors.primary}
                />
                <Text
                  style={[styles.quoteBtnText, { color: brand.colors.primary }]}
                >
                  Qiymət təklifi al (Topdan / Korporativ)
                </Text>
              </Pressable>
            )}
          </View>

          {/* Official Store / Seller Card (Trendyol Signature!) */}
          <View style={styles.sellerCard}>
            <View
              style={[
                styles.sellerIcon,
                { backgroundColor: brand.colors.primarySoft },
              ]}
            >
              <Ionicons
                name={product.brand === 'gullerim' ? 'leaf' : 'sparkles'}
                size={20}
                color={brand.colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.sellerNameRow}>
                <Text style={styles.sellerName}>{brand.displayName}</Text>
                <Ionicons name="checkmark-circle" size={15} color="#2563EB" />
                <View style={styles.sellerScorePill}>
                  <Text style={styles.sellerScoreText}>9.8</Text>
                </View>
              </View>
              <Text style={styles.sellerMeta}>
                Güllərim MMC Rəsmi Mağaza • {brand.catalogCountLabel}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setActiveBrand(product.brand);
                router.push({
                  pathname: '/(tabs)/catalog',
                  params: { scope: product.brand },
                });
              }}
              style={[
                styles.visitStoreBtn,
                { borderColor: brand.colors.primary },
              ]}
            >
              <Text
                style={[styles.visitStoreText, { color: brand.colors.primary }]}
              >
                Mağaza
              </Text>
            </Pressable>
          </View>

          {/* Description */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeading}>Məhsul haqqında</Text>
            <Text style={styles.descriptionText}>{product.description}</Text>
          </View>

          {/* Specifications */}
          {product.specs && product.specs.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>Xüsusiyyətlər</Text>
              <View style={styles.specCard}>
                {product.specs.map((spec, idx) => (
                  <View
                    key={spec.label}
                    style={[
                      styles.specRow,
                      idx < product.specs!.length - 1 && styles.specRowBorder,
                    ]}
                  >
                    <Text style={styles.specLabel}>{spec.label}</Text>
                    <Text style={styles.specValue}>{spec.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Customer Reviews Section */}
          <View style={styles.sectionBlock}>
            <View style={styles.reviewsHeader}>
              <View>
                <Text style={styles.sectionHeading}>Müştəri rəyləri</Text>
                <Text style={styles.reviewsSub}>
                  ★ {product.rating.toFixed(1)} • {product.reviewsCount + localReviews.length} dəyərləndirmə
                </Text>
              </View>
              <Pressable
                onPress={() => setReviewModalVisible(true)}
                style={[
                  styles.writeReviewBtn,
                  { backgroundColor: brand.colors.primarySoft },
                ]}
              >
                <Ionicons
                  name="create-outline"
                  size={15}
                  color={brand.colors.primaryDark}
                />
                <Text
                  style={[
                    styles.writeReviewText,
                    { color: brand.colors.primaryDark },
                  ]}
                >
                  Rəy yaz
                </Text>
              </Pressable>
            </View>

            {allReviews.length === 0 ? (
              <Text style={styles.noReviewsText}>
                İlk rəyi siz yazın və digər alıcılara kömək edin.
              </Text>
            ) : (
              allReviews.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={styles.reviewTop}>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Ionicons
                          key={n}
                          name={n <= rev.rating ? 'star' : 'star-outline'}
                          size={13}
                          color="#F59E0B"
                        />
                      ))}
                    </View>
                    <Text style={styles.reviewDate}>{rev.date}</Text>
                  </View>
                  <Text style={styles.reviewComment}>{rev.comment}</Text>
                  <View style={styles.reviewAuthorRow}>
                    <Text style={styles.reviewAuthor}>{rev.author}</Text>
                    {rev.verified && (
                      <View style={styles.verifiedBadge}>
                        <Ionicons name="checkmark-circle" size={12} color="#1F7A4D" />
                        <Text style={styles.verifiedText}>Təsdiqlənmiş alış</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>Oxşar məhsullar</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12, paddingTop: 4 }}
              >
                {relatedProducts.map((rel) => (
                  <ProductCard key={rel.id} product={rel} compact />
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Purchase Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: Math.max(insets.bottom, 12),
            borderTopColor: brand.colors.border,
          },
        ]}
      >
        <View>
          <Text style={styles.bottomTotalLabel}>Cəmi ({quantity} ədəd)</Text>
          <Text style={styles.bottomTotalValue}>
            {formatPrice(activePrice * quantity)}
          </Text>
        </View>

        <View style={styles.bottomBtns}>
          <Pressable
            onPress={handleAddToCart}
            disabled={!product.inStock}
            style={[
              styles.addCartBtn,
              {
                borderColor: brand.colors.primary,
                backgroundColor: '#FFFFFF',
              },
            ]}
          >
            <Ionicons
              name="bag-add-outline"
              size={18}
              color={brand.colors.primary}
            />
            <Text style={[styles.addCartText, { color: brand.colors.primary }]}>
              Səbətə at
            </Text>
          </Pressable>

          <Pressable
            onPress={handleBuyNow}
            disabled={!product.inStock}
            style={[
              styles.buyNowBtn,
              { backgroundColor: brand.colors.primary },
            ]}
          >
            <Text style={styles.buyNowText}>İndi Al</Text>
          </Pressable>
        </View>
      </View>

      {/* Fullscreen Image Zoom Modal */}
      <Modal
        visible={zoomVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomVisible(false)}
      >
        <View style={styles.zoomBackdrop}>
          <Pressable
            onPress={() => setZoomVisible(false)}
            style={[styles.zoomClose, { top: Math.max(insets.top, 16) + 8 }]}
          >
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </Pressable>
          <Image
            source={{ uri: product.images[0] }}
            style={styles.zoomImage}
            contentFit="contain"
          />
          <Text style={styles.zoomCaption}>{product.name}</Text>
        </View>
      </Modal>

      {/* Write Review Modal */}
      <Modal
        visible={reviewModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReviewModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setReviewModalVisible(false)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Məhsulu dəyərləndir</Text>
              <Pressable onPress={() => setReviewModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </Pressable>
            </View>
            <View style={styles.starPicker}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable key={star} onPress={() => setReviewRating(star)}>
                  <Ionicons
                    name={star <= reviewRating ? 'star' : 'star-outline'}
                    size={32}
                    color="#F59E0B"
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              value={reviewAuthor}
              onChangeText={setReviewAuthor}
              placeholder="Adınız"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
            <TextInput
              value={reviewComment}
              onChangeText={setReviewComment}
              placeholder="Məhsul keyfiyyəti və çatdırılma haqqında rəyiniz..."
              placeholderTextColor="#94A3B8"
              multiline
              style={[styles.input, { height: 84, textAlignVertical: 'top' }]}
            />
            <Pressable
              onPress={handleSubmitReview}
              style={[
                styles.submitQuoteBtn,
                { backgroundColor: brand.colors.primary },
              ]}
            >
              <Text style={styles.submitQuoteText}>Rəyi dərc et</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Request Quote Modal */}
      <Modal
        visible={quoteModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setQuoteModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setQuoteModalVisible(false)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Qiymət təklifi al</Text>
              <Pressable onPress={() => setQuoteModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </Pressable>
            </View>
            <Text style={styles.modalSub}>{product.name}</Text>

            <TextInput
              value={quoteName}
              onChangeText={setQuoteName}
              placeholder="Ad və Soyad *"
              style={styles.input}
              placeholderTextColor="#94A3B8"
            />
            <TextInput
              value={quotePhone}
              onChangeText={setQuotePhone}
              placeholder="Telefon (+994...) *"
              keyboardType="phone-pad"
              style={styles.input}
              placeholderTextColor="#94A3B8"
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput
                value={quoteEmail}
                onChangeText={setQuoteEmail}
                placeholder="E-poçt"
                keyboardType="email-address"
                style={[styles.input, { flex: 2 }]}
                placeholderTextColor="#94A3B8"
              />
              <TextInput
                value={quoteQty}
                onChangeText={setQuoteQty}
                placeholder="Say"
                keyboardType="numeric"
                style={[styles.input, { flex: 1 }]}
                placeholderTextColor="#94A3B8"
              />
            </View>
            <TextInput
              value={quoteMessage}
              onChangeText={setQuoteMessage}
              placeholder="Əlavə qeyd (ölçü, çatdırılma ünvanı, layihə detalları...)"
              multiline
              numberOfLines={3}
              style={[styles.input, { height: 78, textAlignVertical: 'top' }]}
              placeholderTextColor="#94A3B8"
            />

            <Pressable
              onPress={handleSubmitQuote}
              style={[
                styles.submitQuoteBtn,
                { backgroundColor: brand.colors.primary },
              ]}
            >
              <Text style={styles.submitQuoteText}>Sorğunu göndər</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  notFoundTitle: { fontSize: 18, fontWeight: '800', color: '#0E3149' },
  backFallbackBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#0E3149',
  },
  backFallbackText: { color: '#FFFFFF', fontWeight: '700' },
  heroWrap: {
    height: 360,
    backgroundColor: '#EEF2F5',
    position: 'relative',
  },
  heroImage: { width: '100%', height: '100%' },
  topControls: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRight: { flexDirection: 'row', gap: 8 },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  storeBadge: {
    position: 'absolute',
    bottom: 28,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  storeBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  zoomHint: {
    position: 'absolute',
    bottom: 28,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(14,49,73,0.68)',
  },
  zoomHintText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  detailsSheet: {
    marginTop: -18,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFFFFF',
    padding: 18,
    gap: 14,
  },
  socialProofBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
  },
  socialProofText: { fontSize: 12, color: '#9A3412', fontWeight: '600', flex: 1 },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryLabel: { fontSize: 13, fontWeight: '800' },
  skuLabel: { fontSize: 12, color: '#8B96A2', fontWeight: '600' },
  title: { fontSize: 20, fontWeight: '900', color: '#0E3149', lineHeight: 26 },
  ratingStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingPill: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingValue: { fontSize: 14, fontWeight: '900', color: '#0E3149' },
  ratingCount: { fontSize: 12.5, color: '#64748B' },
  stockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stockDot: { width: 7, height: 7, borderRadius: 4 },
  stockText: { fontSize: 12, fontWeight: '800' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  priceMain: { fontSize: 27, fontWeight: '900' },
  priceOld: {
    fontSize: 16,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  discountChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#FEECEC',
  },
  discountText: { color: '#E5484D', fontSize: 12.5, fontWeight: '900' },
  trustRow: {
    flexDirection: 'row',
    gap: 6,
  },
  trustChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  trustChipText: { fontSize: 10.5, fontWeight: '700', color: '#334155' },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  deliveryIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryTitle: { fontSize: 11.5, color: '#475569', fontWeight: '600' },
  deliveryValue: { fontSize: 13.5, fontWeight: '800', marginTop: 1 },
  freeTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#0E3149',
  },
  freeTagText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  sectionBlock: { gap: 9 },
  sectionLabel: { fontSize: 14, fontWeight: '800', color: '#0E3149' },
  sectionHeading: { fontSize: 16.5, fontWeight: '900', color: '#0E3149' },
  variantGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  variantChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    minWidth: 84,
    alignItems: 'center',
  },
  variantTitle: { fontSize: 13, fontWeight: '800', color: '#0E3149' },
  variantPrice: { fontSize: 11.5, color: '#64748B', marginTop: 2, fontWeight: '600' },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    gap: 12,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0E3149',
    minWidth: 24,
    textAlign: 'center',
  },
  specialActions: { gap: 10 },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0DC152',
    paddingVertical: 13,
    borderRadius: 14,
  },
  whatsappBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
  quoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    backgroundColor: '#FFFFFF',
  },
  quoteBtnText: { fontSize: 13.5, fontWeight: '800' },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 13,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sellerIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sellerName: { fontSize: 14.5, fontWeight: '900', color: '#0E3149' },
  sellerScorePill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    backgroundColor: '#16A34A',
  },
  sellerScoreText: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '900' },
  sellerMeta: { fontSize: 11.5, color: '#64748B', marginTop: 2 },
  visitStoreBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1.5,
    backgroundColor: '#FFFFFF',
  },
  visitStoreText: { fontSize: 12, fontWeight: '800' },
  descriptionText: { fontSize: 14, color: '#475569', lineHeight: 21 },
  specCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 12,
  },
  specRowBorder: { borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  specLabel: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  specValue: {
    fontSize: 13,
    color: '#0E3149',
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  reviewsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewsSub: { fontSize: 12, color: '#64748B', fontWeight: '600', marginTop: 1 },
  writeReviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  writeReviewText: { fontSize: 12.5, fontWeight: '800' },
  noReviewsText: { fontSize: 13, color: '#64748B' },
  reviewCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  starsRow: { flexDirection: 'row', gap: 2 },
  reviewDate: { fontSize: 11.5, color: '#94A3B8' },
  reviewComment: { fontSize: 13.5, color: '#1E293B', lineHeight: 19 },
  reviewAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  reviewAuthor: { fontSize: 12, fontWeight: '800', color: '#475569' },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  verifiedText: { fontSize: 11, fontWeight: '700', color: '#1F7A4D' },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  bottomTotalLabel: { fontSize: 11.5, color: '#64748B', fontWeight: '600' },
  bottomTotalValue: { fontSize: 18.5, fontWeight: '900', color: '#0E3149' },
  bottomBtns: { flexDirection: 'row', gap: 8 },
  addCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 13,
    borderWidth: 1.5,
  },
  addCartText: { fontSize: 13.5, fontWeight: '800' },
  buyNowBtn: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyNowText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },
  zoomBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 16, 26, 0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  zoomClose: {
    position: 'absolute',
    right: 18,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  zoomImage: { width: '100%', height: '72%' },
  zoomCaption: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 14,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 49, 73, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 34,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontSize: 18, fontWeight: '900', color: '#0E3149' },
  modalSub: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  starPicker: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0E3149',
  },
  submitQuoteBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitQuoteText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
