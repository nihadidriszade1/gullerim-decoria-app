export type BrandId = 'gullerim' | 'decoria';

export type BrandScope = BrandId | 'all';

export interface ProductVariant {
  id: string;
  label: string;
  attributeName: string; // e.g. "Diametr", "Kq", "Hündürlük"
  value: string;
  price: number;
  originalPrice?: number;
  inStock: boolean;
  sku?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified?: boolean;
}

export interface Product {
  id: string;
  remoteId?: number | string;
  slug: string;
  brand: BrandId;
  name: string;
  sku: string;
  price: number;
  originalPrice?: number;
  currency: 'AZN';
  categoryId: string;
  categoryName: string;
  images: string[];
  shortDescription: string;
  description: string;
  inStock: boolean;
  stockQuantity?: number;
  rating: number;
  reviewsCount: number;
  reviews?: ProductReview[];
  soldCount?: number;
  freeShipping?: boolean;
  fastDelivery?: boolean;
  badges?: ('Yeni' | 'Qaynar təklif' | 'Endirim' | 'Trend' | 'Yoxdur')[];
  variants?: ProductVariant[];
  specs?: ProductSpec[];
  expectedDelivery?: string; // Gullerim FOB Expected Delivery Date
  supportsQuoteRequest?: boolean; // Gullerim FOB Request Quote
  productUrl: string;
  isFeatured?: boolean;
  isTrending?: boolean;
}

export interface Category {
  id: string;
  remoteId?: number | string;
  slug: string;
  brand: BrandId;
  name: string;
  icon: string; // Ionicons name
  productCount?: number;
  subcategories?: string[];
  accentBg: string;
}

export interface CartItem {
  key: string; // `${brand}:${productId}:${variantId ?? 'default'}`
  product: Product;
  variant?: ProductVariant;
  quantity: number;
}

export type PaymentMethodId = 'atb_bank' | 'cod' | 'bank_transfer';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  icon: string;
  isDefault?: boolean;
}

export interface CustomerAddress {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  district: string;
  streetAddress: string;
  zipCode: string;
  companyName?: string;
  taxId?: string;
}

export interface OrderRecord {
  id: string;
  code: string;
  brand: BrandId;
  createdAt: string;
  status: 'Gözləmədədir' | 'Təsdiqləndi' | 'Çatdırılır' | 'Tamamlandı' | 'Ləğv edildi';
  paymentMethod: PaymentMethodId;
  paymentStatus: 'Gözləmədədir' | 'Ödənildi';
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  address: CustomerAddress;
  note?: string;
  paymentUrl?: string;
  source: 'live_api' | 'local_demo';
}

export interface QuoteRequest {
  id: string;
  productId: string;
  productName: string;
  brand: BrandId;
  name: string;
  phone: string;
  email: string;
  quantity: number;
  message: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  brandTokens?: Partial<Record<BrandId, string>>;
  isDemo?: boolean;
}

export interface ApiSyncStatus {
  gullerim: 'live' | 'fallback' | 'loading';
  decoria: 'live' | 'fallback' | 'loading';
  lastSyncedAt?: string;
}
