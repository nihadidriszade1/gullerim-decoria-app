import * as Linking from 'expo-linking';
import { BrandConfig } from '@/theme/brands';
import { Product, ProductVariant } from '@/types/store';

export function formatPrice(amount: number): string {
  const rounded = Number.isInteger(amount) ? amount.toFixed(0) : amount.toFixed(2);
  return `${rounded} ₼`;
}

export function getDiscountPercent(price: number, originalPrice?: number): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function buildWhatsAppProductUrl(
  brand: BrandConfig,
  product: Product,
  variant?: ProductVariant,
  quantity = 1
): string {
  const activePrice = variant ? variant.price : product.price;
  const variantLine = variant ? `\nSeçim (${variant.attributeName}): ${variant.label}` : '';
  const text = [
    `Salam! ${brand.displayName} mobil tətbiqindən sifariş vermək istəyirəm:`,
    `Məhsul: ${product.name}`,
    `SKU: ${product.sku}${variantLine}`,
    `Say: ${quantity} ədəd`,
    `Qiymət: ${formatPrice(activePrice * quantity)}`,
    `Link: ${product.productUrl}`,
  ].join('\n');

  const phone = brand.contact.whatsappOrder.replace(/[^\d]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppSupportUrl(phoneRaw: string, brandName: string): string {
  const phone = phoneRaw.replace(/[^\d]/g, '');
  const text = `Salam! ${brandName} mobil tətbiqindən yazıram, sualım var.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export async function openExternalUrl(url: string): Promise<void> {
  const supported = await Linking.canOpenURL(url);
  if (supported) {
    await Linking.openURL(url);
  }
}
