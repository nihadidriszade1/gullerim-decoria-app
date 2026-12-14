import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandSwitch } from '@/components/BrandSwitch';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { useCart } from '@/context/CartContext';
import { AZERBAIJAN_CITIES, BAKU_DISTRICTS } from '@/data/fallbackCatalog';
import { createHostedCheckoutSession, isBrandApiConfigured } from '@/services/api';
import { BRANDS } from '@/theme/brands';
import { BrandId, OrderRecord, PaymentMethodId } from '@/types/store';
import { formatPrice, openExternalUrl } from '@/utils/format';

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ brand?: string }>();
  const { activeBrand } = useBrand();
  const brandId: BrandId =
    params.brand === 'gullerim' || params.brand === 'decoria'
      ? params.brand
      : activeBrand;
  const brand = BRANDS[brandId];

  const { getBrandSummary, clearBrandCart } = useCart();
  const { user, savedAddress, saveAddress, addOrder } = useAuth();

  const summary = getBrandSummary(brandId);

  const [fullName, setFullName] = useState(
    savedAddress.fullName || user?.name || ''
  );
  const [phone, setPhone] = useState(savedAddress.phone || user?.phone || '+994 ');
  const [email, setEmail] = useState(savedAddress.email || user?.email || '');
  const [city, setCity] = useState(savedAddress.city || 'Bakı');
  const [district, setDistrict] = useState(savedAddress.district || 'Nərimanov');
  const [streetAddress, setStreetAddress] = useState(
    savedAddress.streetAddress || ''
  );
  const [zipCode, setZipCode] = useState(savedAddress.zipCode || 'AZ1000');
  const [needTaxInvoice, setNeedTaxInvoice] = useState(false);
  const [companyName, setCompanyName] = useState(savedAddress.companyName || '');
  const [taxId, setTaxId] = useState(savedAddress.taxId || '');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(
    brand.paymentMethods.find((m) => m.isDefault)?.id || 'atb_bank'
  );
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  const handlePlaceOrder = async () => {
    if (summary.items.length === 0) {
      Alert.alert('Səbət boşdur', 'Sifariş üçün ən azı bir məhsul əlavə edin.');
      return;
    }
    if (!fullName.trim() || phone.replace(/\D/g, '').length < 9 || !email.trim()) {
      Alert.alert(
        'Məlumat əksikdir',
        'Ad/Soyad, əlaqə telefonu və e-poçt ünvanı mütləqdir.'
      );
      return;
    }
    if (!streetAddress.trim() || !zipCode.trim()) {
      Alert.alert(
        'Ünvan əksikdir',
        'Çatdırılma ünvanı və poçt indeksini (məs. AZ1000) daxil edin.'
      );
      return;
    }
    if (!agreedTerms) {
      Alert.alert('Şərtlər', 'Davam etmək üçün istifadə şərtlərini təsdiqləyin.');
      return;
    }

    setSubmitting(true);
    try {
      const address = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city,
        district: city === 'Bakı' ? district : city,
        streetAddress: streetAddress.trim(),
        zipCode: zipCode.trim(),
        companyName: needTaxInvoice ? companyName.trim() : undefined,
        taxId: needTaxInvoice ? taxId.trim() : undefined,
      };
      saveAddress(address);

      let checkoutUrl: string | undefined;
      let isLive = false;

      if (isBrandApiConfigured(brandId)) {
        try {
          const remote = await createHostedCheckoutSession(brandId, {
            items: summary.items.map((it) => ({
              productId: it.product.remoteId ?? it.product.id,
              qty: it.quantity,
            })),
            address,
            paymentMethod,
            note,
            token: user?.brandTokens?.[brandId],
          });
          checkoutUrl = remote.checkoutUrl;
          isLive = Boolean(remote.remoteOrderId);
        } catch {
          // Graceful fallback to local recorded order + WhatsApp handoff
        }
      }

      const orderCode = `#${brandId === 'gullerim' ? 'GL' : 'DC'}-${Math.floor(
        100000 + Math.random() * 900000
      )}`;

      const record: OrderRecord = {
        id: `ord-${Date.now()}`,
        code: orderCode,
        brand: brandId,
        createdAt: new Date().toISOString(),
        status: 'Gözləmədədir',
        paymentMethod,
        paymentStatus: 'Gözləmədədir',
        items: summary.items,
        subtotal: summary.subtotal,
        shippingFee: summary.shippingFee,
        discount: summary.discount,
        total: summary.total,
        address,
        note: note.trim() || undefined,
        paymentUrl: checkoutUrl,
        source: isLive ? 'live_api' : 'local_demo',
      };

      addOrder(record);
      clearBrandCart(brandId);
      setCompletedOrder(record);

      // If live Botble ATB Bank hosted checkout URL was created, open in-app browser
      if (checkoutUrl && paymentMethod === 'atb_bank') {
        await WebBrowser.openBrowserAsync(checkoutUrl);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    const whatsappConfirm = () => {
      const phoneClean = brand.contact.whatsappOrder.replace(/[^\d]/g, '');
      const itemsText = completedOrder.items
        .map(
          (i) =>
            `• ${i.product.name}${i.variant ? ` (${i.variant.label})` : ''} x${i.quantity}`
        )
        .join('\n');
      const msg = [
        `Salam! ${brand.displayName} mobil tətbiqindən yeni sifariş (${completedOrder.code}):`,
        itemsText,
        `Yekun: ${formatPrice(completedOrder.total)}`,
        `Ödəniş: ${
          brand.paymentMethods.find((m) => m.id === completedOrder.paymentMethod)
            ?.title
        }`,
        `Ünvan: ${completedOrder.address.city}, ${completedOrder.address.district}, ${completedOrder.address.streetAddress} (${completedOrder.address.zipCode})`,
        `Ad / Tel: ${completedOrder.address.fullName} / ${completedOrder.address.phone}`,
      ].join('\n');
      openExternalUrl(`https://wa.me/${phoneClean}?text=${encodeURIComponent(msg)}`);
    };

    return (
      <View
        style={[
          styles.successWrap,
          { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View
          style={[
            styles.successCircle,
            { backgroundColor: brand.colors.primarySoft },
          ]}
        >
          <Ionicons
            name="checkmark-circle"
            size={64}
            color={brand.colors.primary}
          />
        </View>
        <Text style={styles.successTitle}>Sifarişiniz qeydə alındı!</Text>
        <Text style={styles.successCode}>Sifariş kodu: {completedOrder.code}</Text>
        <Text style={styles.successSub}>
          {brand.displayName} komandası ən qısa zamanda {completedOrder.address.phone}{' '}
          nömrəsi ilə əlaqə saxlayacaq.
        </Text>

        <View style={styles.successSummary}>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Mağaza</Text>
            <Text style={styles.sumVal}>{brand.displayName}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Çatdırılma</Text>
            <Text style={styles.sumVal}>{brand.shipping.estimatedDays}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Yekun məbləğ</Text>
            <Text style={[styles.sumVal, { fontSize: 16 }]}>
              {formatPrice(completedOrder.total)}
            </Text>
          </View>
        </View>

        <Pressable onPress={whatsappConfirm} style={styles.waConfirmBtn}>
          <Ionicons name="logo-whatsapp" size={19} color="#FFFFFF" />
          <Text style={styles.waConfirmText}>WhatsApp ilə sürətli təsdiqlə</Text>
        </Pressable>

        <Pressable
          onPress={() => router.replace('/(tabs)')}
          style={[
            styles.doneBtn,
            { backgroundColor: brand.colors.primary },
          ]}
        >
          <Text style={styles.doneBtnText}>Ana səhifəyə qayıt</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Modal Header */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top, 12) + 6 },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color="#0E3149" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Sifarişin rəsmiləşdirilməsi</Text>
          <Text style={[styles.headerStore, { color: brand.colors.primary }]}>
            {brand.displayName} • {summary.itemCount} məhsul
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Customer & Delivery Details */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>1. Əlaqə və çatdırılma ünvanı</Text>

          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Ad və Soyad *"
            placeholderTextColor="#94A3B8"
            style={styles.input}
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Telefon (+994 50 123 45 67) *"
            placeholderTextColor="#94A3B8"
            keyboardType="phone-pad"
            style={styles.input}
          />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="E-poçt ünvanı *"
            placeholderTextColor="#94A3B8"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Şəhər / Region</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {AZERBAIJAN_CITIES.map((c) => {
              const selected = city === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCity(c)}
                  style={[
                    styles.selectChip,
                    selected && {
                      backgroundColor: brand.colors.primary,
                      borderColor: brand.colors.primary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.selectChipText,
                      selected && { color: '#FFFFFF' },
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {city === 'Bakı' && (
            <>
              <Text style={styles.fieldLabel}>Rayon</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {BAKU_DISTRICTS.map((d) => {
                  const selected = district === d;
                  return (
                    <Pressable
                      key={d}
                      onPress={() => setDistrict(d)}
                      style={[
                        styles.selectChip,
                        selected && {
                          backgroundColor: brand.colors.primary,
                          borderColor: brand.colors.primary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectChipText,
                          selected && { color: '#FFFFFF' },
                        ]}
                      >
                        {d}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </>
          )}

          <TextInput
            value={streetAddress}
            onChangeText={setStreetAddress}
            placeholder="Küçə, bina, mənzil *"
            placeholderTextColor="#94A3B8"
            style={styles.input}
          />

          <TextInput
            value={zipCode}
            onChangeText={setZipCode}
            placeholder="Poçt indeksi (məs. AZ1000) *"
            placeholderTextColor="#94A3B8"
            autoCapitalize="characters"
            style={styles.input}
          />

          {/* Corporate Tax Invoice toggle (enabled on both sites) */}
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Şirkət üçün Qaimə-Faktura</Text>
            <BrandSwitch
              value={needTaxInvoice}
              onValueChange={setNeedTaxInvoice}
              activeColor={brand.colors.primary}
            />
          </View>

          {needTaxInvoice && (
            <View style={{ gap: 10 }}>
              <TextInput
                value={companyName}
                onChangeText={setCompanyName}
                placeholder="Şirkət adı"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />
              <TextInput
                value={taxId}
                onChangeText={setTaxId}
                placeholder="VÖEN"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                style={styles.input}
              />
            </View>
          )}

          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder={
              brandId === 'gullerim'
                ? 'Sifariş qeydi (təbrik kartı mətni, çatdırılma saatı...)'
                : 'Sifariş qeydi (nərd üzərinə ad yazısı, hədiyyə qablaşdırması...)'
            }
            placeholderTextColor="#94A3B8"
            multiline
            style={[styles.input, { height: 74, textAlignVertical: 'top' }]}
          />
        </View>

        {/* Payment Method Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>2. Ödəniş üsulu</Text>
          {brand.paymentMethods.map((method) => {
            const selected = paymentMethod === method.id;
            return (
              <Pressable
                key={method.id}
                onPress={() => setPaymentMethod(method.id)}
                style={[
                  styles.paymentOption,
                  selected && {
                    borderColor: brand.colors.primary,
                    backgroundColor: brand.colors.primarySoft,
                  },
                ]}
              >
                <View
                  style={[
                    styles.radioOuter,
                    selected && { borderColor: brand.colors.primary },
                  ]}
                >
                  {selected && (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: brand.colors.primary },
                      ]}
                    />
                  )}
                </View>
                <Ionicons
                  name={method.icon as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={selected ? brand.colors.primaryDark : '#475569'}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.paymentTitle}>{method.title}</Text>
                  <Text style={styles.paymentSub}>{method.subtitle}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Order Totals */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>3. Sifariş xülasəsi</Text>
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>Məhsullar ({summary.itemCount})</Text>
            <Text style={styles.sumVal}>{formatPrice(summary.subtotal)}</Text>
          </View>
          {summary.discount > 0 && (
            <View style={styles.sumRow}>
              <Text style={[styles.sumLabel, { color: '#1F7A4D' }]}>Endirim</Text>
              <Text style={[styles.sumVal, { color: '#1F7A4D' }]}>
                -{formatPrice(summary.discount)}
              </Text>
            </View>
          )}
          <View style={styles.sumRow}>
            <Text style={styles.sumLabel}>{brand.shipping.label}</Text>
            <Text style={styles.sumVal}>
              {summary.shippingFee === 0
                ? 'Pulsuz'
                : formatPrice(summary.shippingFee)}
            </Text>
          </View>
          <View style={[styles.sumRow, styles.sumTotalRow]}>
            <Text style={styles.totalText}>Yekun ödəniş</Text>
            <Text style={[styles.totalAmount, { color: brand.colors.primaryDark }]}>
              {formatPrice(summary.total)}
            </Text>
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.termsText}>
              İstifadə şərtləri və məxfilik siyasəti ilə razıyam
            </Text>
            <BrandSwitch
              value={agreedTerms}
              onValueChange={setAgreedTerms}
              activeColor={brand.colors.primary}
            />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Submit Button */}
      <View
        style={[
          styles.footerBar,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <Pressable
          onPress={handlePlaceOrder}
          disabled={submitting}
          style={[
            styles.submitBtn,
            { backgroundColor: brand.colors.primary, opacity: submitting ? 0.7 : 1 },
          ]}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text style={styles.submitText}>
                Sifarişi təsdiqlə • {formatPrice(summary.total)}
              </Text>
              <Ionicons name="checkmark-circle" size={19} color="#FFFFFF" />
            </>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8F9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#0E3149' },
  headerStore: { fontSize: 12.5, fontWeight: '700', marginTop: 1 },
  scrollContent: { padding: 16, paddingBottom: 110, gap: 14 },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5ECE8',
    gap: 10,
  },
  sectionTitle: { fontSize: 15.5, fontWeight: '800', color: '#0E3149' },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#475569',
    marginTop: 2,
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
  chipRow: { gap: 8, paddingVertical: 2 },
  selectChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  selectChipText: { fontSize: 12.5, fontWeight: '700', color: '#334155' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 4,
  },
  toggleLabel: { fontSize: 13.5, fontWeight: '700', color: '#0E3149' },
  termsText: { flex: 1, fontSize: 12.5, color: '#475569', fontWeight: '600' },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  paymentTitle: { fontSize: 14, fontWeight: '800', color: '#0E3149' },
  paymentSub: { fontSize: 12, color: '#64748B', marginTop: 1 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sumLabel: { fontSize: 13.5, color: '#64748B', fontWeight: '600' },
  sumVal: { fontSize: 13.5, color: '#0E3149', fontWeight: '700' },
  sumTotalRow: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  totalText: { fontSize: 15.5, fontWeight: '800', color: '#0E3149' },
  totalAmount: { fontSize: 18, fontWeight: '900' },
  footerBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  submitText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800' },
  successWrap: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  successCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: { fontSize: 22, fontWeight: '900', color: '#0E3149' },
  successCode: { fontSize: 15, fontWeight: '800', color: '#334155' },
  successSub: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  successSummary: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    marginVertical: 8,
  },
  waConfirmBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0DC152',
    paddingVertical: 14,
    borderRadius: 14,
  },
  waConfirmText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  doneBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  doneBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
