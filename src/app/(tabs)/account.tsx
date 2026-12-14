import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WhatsAppSheetModal } from '@/components/WhatsAppSheetModal';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { useCart } from '@/context/CartContext';
import { useCatalog } from '@/context/CatalogContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { BRANDS } from '@/theme/brands';
import { formatPrice, openExternalUrl } from '@/utils/format';

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const { brandConfig } = useBrand();
  const { user, orders, quotes, savedAddress, signOut } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { applyPromoCode } = useCart();
  const { showToast } = useToast();
  const { syncStatus, refreshCatalog, refreshing } = useCatalog();
  const [waVisible, setWaVisible] = useState(false);

  return (
    <View
      style={[styles.container, { backgroundColor: brandConfig.colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 10) + 8,
            borderBottomColor: brandConfig.colors.border,
          },
        ]}
      >
        <Text style={styles.headerTitle}>Hesabım</Text>
        <Text style={styles.headerSub}>Güllərim MMC • Vahid müştəri kabineti</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Card */}
        <View style={styles.card}>
          {user ? (
            <View style={styles.profileRow}>
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: brandConfig.colors.primarySoft },
                ]}
              >
                <Text
                  style={[
                    styles.avatarText,
                    { color: brandConfig.colors.primaryDark },
                  ]}
                >
                  {user.name.slice(0, 1).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
                {user.isDemo && (
                  <Text style={styles.demoTag}>Lokal Demo Hesab</Text>
                )}
              </View>
              <Pressable onPress={() => signOut()} style={styles.logoutBtn}>
                <Ionicons name="log-out-outline" size={18} color="#D92D20" />
              </Pressable>
            </View>
          ) : (
            <View style={styles.guestBox}>
              <View style={styles.guestTop}>
                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: brandConfig.colors.primarySoft },
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={24}
                    color={brandConfig.colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.userName}>Qonaq istifadəçi</Text>
                  <Text style={styles.userEmail}>
                    Sifariş izləmə və sürətli ödəniş üçün hesabınıza daxil olun
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => router.push('/auth')}
                style={[
                  styles.authBtn,
                  { backgroundColor: brandConfig.colors.primary },
                ]}
              >
                <Text style={styles.authBtnText}>Daxil ol / Qeydiyyat</Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Trendyol-Style 4-Tile Quick Actions Bar */}
        <View style={styles.quickGrid}>
          <Pressable
            onPress={() => router.push('/(tabs)/cart')}
            style={styles.quickTile}
          >
            <Ionicons name="receipt-outline" size={20} color="#0E3149" />
            <Text style={styles.quickVal}>{orders.length}</Text>
            <Text style={styles.quickLabel}>Sifariş</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/wishlist')}
            style={styles.quickTile}
          >
            <Ionicons name="heart-outline" size={20} color="#E5484D" />
            <Text style={styles.quickVal}>{wishlistCount}</Text>
            <Text style={styles.quickLabel}>Seçilmiş</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              applyPromoCode('DECORIA15');
              showToast({
                message: 'DECORIA15 (-15%) kuponu aktivləşdirildi!',
                type: 'success',
                actionLabel: 'Səbət',
                onAction: () => router.push('/(tabs)/cart'),
              });
            }}
            style={styles.quickTile}
          >
            <Ionicons name="pricetag-outline" size={20} color="#F36D1C" />
            <Text style={styles.quickVal}>2</Text>
            <Text style={styles.quickLabel}>Kupon</Text>
          </Pressable>

          <Pressable
            onPress={() => setWaVisible(true)}
            style={styles.quickTile}
          >
            <Ionicons name="logo-whatsapp" size={20} color="#0DC152" />
            <Text style={styles.quickVal}>7/24</Text>
            <Text style={styles.quickLabel}>Dəstək</Text>
          </Pressable>
        </View>

        {/* Orders History with Delivery Timeline */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Sifarişlərim ({orders.length})</Text>
          </View>
          {orders.length === 0 ? (
            <Text style={styles.mutedInfo}>
              Hələ sifarişiniz yoxdur. Hər iki mağazadan qonaq kimi də 1 dəqiqəyə sifariş verə bilərsiniz.
            </Text>
          ) : (
            orders.slice(0, 5).map((order) => {
              const b = BRANDS[order.brand];
              return (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderRow}>
                    <View
                      style={[
                        styles.orderBrandTag,
                        { backgroundColor: b.colors.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.orderBrandText,
                          { color: b.colors.primaryDark },
                        ]}
                      >
                        {b.name}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.orderCode}>{order.code}</Text>
                      <Text style={styles.orderMeta}>
                        {order.items.length || 1} məhsul • {order.address.city}
                      </Text>
                    </View>
                    <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
                  </View>

                  {/* Mini Order Status Timeline */}
                  <View style={styles.timeline}>
                    {['Alındı', 'Hazırlanır', 'Kuryerdə', 'Çatdırıldı'].map(
                      (step, idx) => (
                        <View key={step} style={styles.timelineStep}>
                          <View
                            style={[
                              styles.timelineDot,
                              idx === 0 && { backgroundColor: b.colors.primary },
                            ]}
                          />
                          <Text
                            style={[
                              styles.timelineLabel,
                              idx === 0 && {
                                color: b.colors.primaryDark,
                                fontWeight: '800',
                              },
                            ]}
                          >
                            {step}
                          </Text>
                        </View>
                      )
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Saved Delivery Address */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Çatdırılma Ünvanım</Text>
            <Ionicons name="location" size={18} color={brandConfig.colors.primary} />
          </View>
          <Text style={styles.addressText}>
            {savedAddress.city}, {savedAddress.district} ({savedAddress.zipCode})
            {savedAddress.streetAddress ? `\n${savedAddress.streetAddress}` : ''}
          </Text>
        </View>

        {/* Saved Quote Requests (Gullerim) */}
        {quotes.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Qiymət Təklifi Sorğularım ({quotes.length})
            </Text>
            {quotes.slice(0, 3).map((q) => (
              <View key={q.id} style={styles.quoteRow}>
                <Text style={styles.quoteName} numberOfLines={1}>
                  {q.productName}
                </Text>
                <Text style={styles.quoteMeta}>
                  Say: {q.quantity} • {q.phone}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Live API Integration Status */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Backend API Bağlantısı</Text>
            <Pressable onPress={refreshCatalog} disabled={refreshing}>
              <Text
                style={[styles.syncLink, { color: brandConfig.colors.primary }]}
              >
                {refreshing ? 'Yenilənir...' : 'Sinxronlaşdır'}
              </Text>
            </Pressable>
          </View>

          {(
            [
              {
                brand: 'gullerim' as const,
                endpoint: 'gullerim.az/api/v1 & /api/mobile/v1',
                status: syncStatus.gullerim,
              },
              {
                brand: 'decoria' as const,
                endpoint: 'decoria.az/api/v1 (Botble REST)',
                status: syncStatus.decoria,
              },
            ] as const
          ).map((row) => (
            <View key={row.brand} style={styles.apiRow}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor:
                      row.status === 'live' ? '#2FA870' : '#F59E0B',
                  },
                ]}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.apiBrand}>
                  {BRANDS[row.brand].displayName}
                </Text>
                <Text style={styles.apiEndpoint}>{row.endpoint}</Text>
              </View>
              <View
                style={[
                  styles.apiPill,
                  {
                    backgroundColor:
                      row.status === 'live' ? '#EAF8F1' : '#FEF3C7',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.apiPillText,
                    { color: row.status === 'live' ? '#1F7A4D' : '#B45309' },
                  ]}
                >
                  {row.status === 'live' ? 'Canlı API' : 'Offline Kataloq'}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Support & Store Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dəstək və Mağaza Məlumatları</Text>

          <Pressable onPress={() => setWaVisible(true)} style={styles.actionItem}>
            <View style={[styles.actionIcon, { backgroundColor: '#EAFBF0' }]}>
              <Ionicons name="logo-whatsapp" size={19} color="#0DC152" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>WhatsApp Operatorlar</Text>
              <Text style={styles.actionSub}>
                Güllərim (+994 77 440 10 20) & Decoria (+994 77 200 16 15)
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </Pressable>

          <Pressable
            onPress={() => openExternalUrl('tel:+994772004446')}
            style={styles.actionItem}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FFF2E8' }]}>
              <Ionicons name="call-outline" size={19} color="#F36D1C" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Qaynar Xətt: 077-200-44-46</Text>
              <Text style={styles.actionSub}>28C Əhməd Rəcəbli, Nərimanov, Bakı</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </Pressable>

          <Pressable
            onPress={() =>
              openExternalUrl('https://www.instagram.com/gullerim.az/')
            }
            style={styles.actionItem}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#FCECF0' }]}>
              <Ionicons name="logo-instagram" size={19} color="#E1306C" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>@gullerim.az Instagram</Text>
              <Text style={styles.actionSub}>Yeniliklər və canlı paylaşımlar</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </Pressable>

          <View style={styles.webLinksRow}>
            <Pressable
              onPress={() => openExternalUrl('https://gullerim.az')}
              style={styles.webChip}
            >
              <Ionicons name="globe-outline" size={15} color="#2FA870" />
              <Text style={styles.webChipText}>gullerim.az</Text>
            </Pressable>
            <Pressable
              onPress={() => openExternalUrl('https://decoria.az')}
              style={styles.webChip}
            >
              <Ionicons name="globe-outline" size={15} color="#F36D1C" />
              <Text style={styles.webChipText}>decoria.az</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <WhatsAppSheetModal visible={waVisible} onClose={() => setWaVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#0E3149' },
  headerSub: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  scrollContent: { padding: 16, paddingBottom: 36, gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5ECE8',
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: { fontSize: 15.5, fontWeight: '900', color: '#0E3149' },
  syncLink: { fontSize: 13, fontWeight: '800' },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  guestBox: { gap: 12 },
  guestTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '900' },
  userName: { fontSize: 16, fontWeight: '900', color: '#0E3149' },
  userEmail: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  demoTag: { fontSize: 11, color: '#B45309', fontWeight: '700', marginTop: 2 },
  logoutBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#FEECEC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authBtn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  authBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  quickGrid: {
    flexDirection: 'row',
    gap: 9,
  },
  quickTile: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#E5ECE8',
  },
  quickVal: { fontSize: 14.5, fontWeight: '900', color: '#0E3149' },
  quickLabel: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  addressText: { fontSize: 13.5, color: '#334155', lineHeight: 20, fontWeight: '600' },
  apiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  apiBrand: { fontSize: 13.5, fontWeight: '700', color: '#0E3149' },
  apiEndpoint: { fontSize: 11.5, color: '#64748B' },
  apiPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  apiPillText: { fontSize: 11, fontWeight: '800' },
  mutedInfo: { fontSize: 13, color: '#64748B', lineHeight: 19 },
  orderCard: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 10,
  },
  orderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orderBrandTag: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8 },
  orderBrandText: { fontSize: 11, fontWeight: '800' },
  orderCode: { fontSize: 13.5, fontWeight: '800', color: '#0E3149' },
  orderMeta: { fontSize: 12, color: '#64748B' },
  orderTotal: { fontSize: 14.5, fontWeight: '900', color: '#0E3149' },
  timeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 11,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  timelineStep: { alignItems: 'center', gap: 4 },
  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#CBD5E1',
  },
  timelineLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '600' },
  quoteRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 2,
  },
  quoteName: { fontSize: 13.5, fontWeight: '700', color: '#0E3149' },
  quoteMeta: { fontSize: 12, color: '#64748B' },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: { fontSize: 13.5, fontWeight: '700', color: '#0E3149' },
  actionSub: { fontSize: 11.5, color: '#64748B', marginTop: 1 },
  webLinksRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  webChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  webChipText: { fontSize: 13, fontWeight: '700', color: '#0E3149' },
});
