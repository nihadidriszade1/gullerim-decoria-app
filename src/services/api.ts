import { BRANDS } from '@/theme/brands';
import {
  BrandId,
  Category,
  CustomerAddress,
  OrderRecord,
  PaymentMethodId,
  Product,
  ProductVariant,
  UserProfile,
} from '@/types/store';

interface BrandApiConfig {
  baseUrl: string;
  apiKey: string;
  headerName: 'X-API-KEY' | 'X-API-Key';
  mode: 'botble' | 'mobile';
}

export function getBrandApiConfig(brand: BrandId): BrandApiConfig {
  if (brand === 'decoria') {
    return {
      baseUrl: (
        process.env.EXPO_PUBLIC_DECORIA_API_URL || 'https://decoria.az/api/v1'
      ).replace(/\/$/, ''),
      apiKey: process.env.EXPO_PUBLIC_DECORIA_API_KEY || '',
      headerName: 'X-API-KEY',
      mode: 'botble',
    };
  }

  const gullerimMode =
    process.env.EXPO_PUBLIC_GULLERIM_API_MODE === 'mobile' ? 'mobile' : 'botble';

  if (gullerimMode === 'mobile') {
    return {
      baseUrl: (
        process.env.EXPO_PUBLIC_GULLERIM_MOBILE_API_URL ||
        'https://gullerim.az/api/mobile/v1'
      ).replace(/\/$/, ''),
      apiKey: process.env.EXPO_PUBLIC_GULLERIM_MOBILE_API_KEY || '',
      headerName: 'X-API-Key',
      mode: 'mobile',
    };
  }

  return {
    baseUrl: (
      process.env.EXPO_PUBLIC_GULLERIM_API_URL || 'https://gullerim.az/api/v1'
    ).replace(/\/$/, ''),
    apiKey: process.env.EXPO_PUBLIC_GULLERIM_API_KEY || '',
    headerName: 'X-API-KEY',
    mode: 'botble',
  };
}

export function isBrandApiConfigured(brand: BrandId): boolean {
  const cfg = getBrandApiConfig(brand);
  return cfg.apiKey.trim().length > 0;
}

async function apiFetch<T>(
  brand: BrandId,
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: Record<string, unknown>;
    token?: string;
    timeoutMs?: number;
  } = {}
): Promise<T> {
  const cfg = getBrandApiConfig(brand);
  if (!cfg.apiKey) {
    throw new Error(`API_KEY_MISSING:${brand}`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 9000);

  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      [cfg.headerName]: cfg.apiKey,
    };
    if (options.body) {
      headers['Content-Type'] = 'application/json';
    }
    if (options.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }

    const res = await fetch(`${cfg.baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const msg =
        (json && (json.message || json.error)) || `HTTP ${res.status} (${brand})`;
      throw new Error(String(msg));
    }
    return json as T;
  } finally {
    clearTimeout(timeout);
  }
}

// ============================================================
// Botble CMS v7.6 / Mobile API Response Normalizers
// ============================================================

interface BotbleImageSizes {
  origin?: string[];
  medium?: string[];
  thumb?: string[];
  'product-thumb'?: string[];
}

interface BotbleProductRaw {
  id: number | string;
  slug: string;
  url?: string;
  name: string;
  sku?: string;
  description?: string;
  content?: string;
  quantity?: number | null;
  is_out_of_stock?: boolean;
  price?: number | string;
  original_price?: number | string;
  reviews_avg?: number | null;
  reviews_count?: number | null;
  images?: string[];
  image_url?: string;
  image_with_sizes?: BotbleImageSizes;
  categories?: { id: number | string; name: string; slug: string }[];
  is_featured?: boolean | number;
}

interface BotbleCategoryRaw {
  id: number | string;
  name: string;
  slug: string;
  parent_id?: number | string | null;
  is_featured?: boolean | number;
}

function stripHtml(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveImages(raw: BotbleProductRaw, brand: BrandId): string[] {
  const candidates: string[] = [];
  if (raw.image_with_sizes?.medium?.length) {
    candidates.push(...raw.image_with_sizes.medium);
  } else if (raw.image_with_sizes?.origin?.length) {
    candidates.push(...raw.image_with_sizes.origin);
  } else if (raw.images?.length) {
    candidates.push(...raw.images);
  } else if (raw.image_url) {
    candidates.push(raw.image_url);
  }

  const base = BRANDS[brand].baseUrl;
  return candidates
    .filter(Boolean)
    .map((img) =>
      img.startsWith('http://') || img.startsWith('https://')
        ? img
        : `${base}/storage/${img.replace(/^\/+/, '')}`
    );
}

function normalizeBotbleProduct(raw: BotbleProductRaw, brand: BrandId): Product {
  const price = Number(raw.price ?? 0);
  const originalPrice = Number(raw.original_price ?? 0);
  const hasDiscount = originalPrice > price && price > 0;
  const images = resolveImages(raw, brand);
  const primaryCat = raw.categories?.[0];

  const badges: Product['badges'] = [];
  if (raw.is_out_of_stock) badges.push('Yoxdur');
  else if (hasDiscount) badges.push('Endirim');

  return {
    id: `${brand}-${raw.id}`,
    remoteId: raw.id,
    slug: raw.slug || String(raw.id),
    brand,
    name: raw.name || 'Məhsul',
    sku: raw.sku || `${brand.toUpperCase()}-${raw.id}`,
    price,
    originalPrice: hasDiscount ? originalPrice : undefined,
    currency: 'AZN',
    categoryId: primaryCat ? `${brand}-cat-${primaryCat.id}` : `${brand}-cat-all`,
    categoryName: primaryCat?.name || BRANDS[brand].name,
    images:
      images.length > 0
        ? images
        : [BRANDS[brand].logoUrl],
    shortDescription:
      stripHtml(raw.description) ||
      `${BRANDS[brand].displayName} rəsmi kataloq məhsulu.`,
    description:
      stripHtml(raw.content) ||
      stripHtml(raw.description) ||
      `${BRANDS[brand].displayName} mağazasından rəsmi zəmanətli məhsul.`,
    inStock: !raw.is_out_of_stock,
    stockQuantity: raw.quantity ?? undefined,
    rating: Number(raw.reviews_avg || 4.8),
    reviewsCount: Number(raw.reviews_count || 0),
    badges,
    expectedDelivery:
      brand === 'gullerim' ? BRANDS.gullerim.shipping.estimatedDays : undefined,
    supportsQuoteRequest: brand === 'gullerim',
    productUrl:
      raw.url || `${BRANDS[brand].baseUrl}/products/${raw.slug || raw.id}`,
    isFeatured: Boolean(raw.is_featured),
    isTrending: true,
  };
}

const EXCLUDED_LEGACY_CATEGORIES = new Set([
  'access control',
  'video musahide sistemleri',
  'card reader',
  'access controller',
  'ac acsesuares',
  'turret and dome',
  'bullet',
]);

function pickCategoryIcon(name: string, brand: BrandId): string {
  const lower = name.toLowerCase();
  if (lower.includes('bitki') || lower.includes('qazon') || lower.includes('torf')) {
    return 'leaf-outline';
  }
  if (lower.includes('ağac') || lower.includes('agac')) return 'flower-outline';
  if (lower.includes('buket') || lower.includes('gül') || lower.includes('gul')) {
    return 'rose-outline';
  }
  if (lower.includes('dibçək') || lower.includes('vaza')) return 'cube-outline';
  if (lower.includes('daş') || lower.includes('tamet')) return 'layers-outline';
  if (lower.includes('alət') || lower.includes('avadanlıq')) return 'construct-outline';
  if (lower.includes('saat') || lower.includes('epoksid')) return 'time-outline';
  if (lower.includes('mebel') || lower.includes('masa') || lower.includes('rəf')) {
    return 'bed-outline';
  }
  if (lower.includes('hədiyyə') || lower.includes('nərd')) return 'gift-outline';
  if (lower.includes('suvenir') || lower.includes('milli')) return 'ribbon-outline';
  if (lower.includes('işıq') || lower.includes('şamdan')) return 'bulb-outline';
  return brand === 'gullerim' ? 'leaf-outline' : 'home-outline';
}

function normalizeCategories(rows: BotbleCategoryRaw[], brand: BrandId): Category[] {
  const roots = rows.filter(
    (c) =>
      (!c.parent_id || Number(c.parent_id) === 0) &&
      !EXCLUDED_LEGACY_CATEGORIES.has(c.name.trim().toLowerCase())
  );
  const childrenByParent = new Map<string, string[]>();
  for (const row of rows) {
    if (row.parent_id && Number(row.parent_id) !== 0) {
      const pid = String(row.parent_id);
      const list = childrenByParent.get(pid) ?? [];
      list.push(row.name);
      childrenByParent.set(pid, list);
    }
  }

  return roots.map((root) => ({
    id: `${brand}-cat-${root.id}`,
    remoteId: root.id,
    slug: root.slug,
    brand,
    name: root.name,
    icon: pickCategoryIcon(root.name, brand),
    subcategories: childrenByParent.get(String(root.id)),
    accentBg: brand === 'gullerim' ? '#EAF8F1' : '#FFF2E8',
  }));
}

// ============================================================
// Public API Operations
// ============================================================

export async function fetchBrandProducts(
  brand: BrandId,
  params?: { page?: number; perPage?: number; query?: string }
): Promise<Product[]> {
  const cfg = getBrandApiConfig(brand);
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.perPage) qs.set('per_page', String(params.perPage));
  if (params?.query) qs.set('q', params.query);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';

  const endpoint =
    cfg.mode === 'mobile'
      ? `/products${suffix}`
      : `/ecommerce/products${suffix}`;

  const res = await apiFetch<{ data?: BotbleProductRaw[] }>(brand, endpoint);
  const list = Array.isArray(res?.data) ? res.data : [];
  // Filter out 0 AZN unpriced draft products discovered during site audit
  return list
    .map((item) => normalizeBotbleProduct(item, brand))
    .filter((p) => p.price > 0);
}

export async function fetchBrandCategories(brand: BrandId): Promise<Category[]> {
  const cfg = getBrandApiConfig(brand);
  const endpoint =
    cfg.mode === 'mobile' ? '/categories' : '/ecommerce/product-categories';

  const res = await apiFetch<{ data?: BotbleCategoryRaw[] }>(brand, endpoint);
  const list = Array.isArray(res?.data) ? res.data : [];
  return normalizeCategories(list, brand);
}

export async function fetchProductDetail(
  brand: BrandId,
  slug: string
): Promise<Product | null> {
  const cfg = getBrandApiConfig(brand);
  const endpoint =
    cfg.mode === 'mobile'
      ? `/products/${encodeURIComponent(slug)}`
      : `/ecommerce/products/${encodeURIComponent(slug)}`;

  const res = await apiFetch<{
    data?: BotbleProductRaw;
    attribute_sets?: {
      id: number;
      title: string;
      attributes?: { id: number; title: string }[];
    }[];
  }>(brand, endpoint);

  if (!res?.data) return null;
  const product = normalizeBotbleProduct(res.data, brand);

  if (res.attribute_sets?.length) {
    const firstSet = res.attribute_sets[0];
    if (firstSet.attributes?.length) {
      const variants: ProductVariant[] = firstSet.attributes.map((attr) => ({
        id: `${product.id}-attr-${attr.id}`,
        label: attr.title,
        attributeName: firstSet.title,
        value: attr.title,
        price: product.price,
        inStock: product.inStock,
      }));
      product.variants = variants;
    }
  }
  return product;
}

export async function loginCustomer(
  brand: BrandId,
  email: string,
  password: string
): Promise<{ token: string; user: Partial<UserProfile> }> {
  const cfg = getBrandApiConfig(brand);
  const endpoint = cfg.mode === 'mobile' ? '/auth/login' : '/login';
  const res = await apiFetch<{
    data?: { token?: string; access_token?: string; user?: { id?: string; name?: string; email?: string; phone?: string } };
    token?: string;
  }>(brand, endpoint, {
    method: 'POST',
    body: { email, password },
  });

  const token = res?.data?.token || res?.data?.access_token || res?.token;
  if (!token) {
    throw new Error('Giriş tokeni alınmadı');
  }
  return {
    token,
    user: {
      id: String(res?.data?.user?.id ?? Date.now()),
      name: res?.data?.user?.name || email.split('@')[0],
      email: res?.data?.user?.email || email,
      phone: res?.data?.user?.phone || '',
    },
  };
}

export async function registerCustomer(
  brand: BrandId,
  payload: { name: string; email: string; phone: string; password: string }
): Promise<{ token?: string }> {
  const cfg = getBrandApiConfig(brand);
  const endpoint = cfg.mode === 'mobile' ? '/auth/register' : '/register';
  const res = await apiFetch<{ data?: { token?: string } }>(brand, endpoint, {
    method: 'POST',
    body: {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      password: payload.password,
      password_confirmation: payload.password,
    },
  });
  return { token: res?.data?.token };
}

export async function createHostedCheckoutSession(
  brand: BrandId,
  payload: {
    items: { productId: string | number; qty: number }[];
    address: CustomerAddress;
    paymentMethod: PaymentMethodId;
    note?: string;
    token?: string;
  }
): Promise<{ checkoutUrl?: string; remoteOrderId?: string }> {
  const cfg = getBrandApiConfig(brand);
  if (!cfg.apiKey) {
    return {};
  }

  // Push items to Botble stateless UUID cart, then return hosted ATB Bank checkout URL
  if (cfg.mode === 'botble') {
    let cartId: string | undefined;
    for (const item of payload.items) {
      const path = cartId ? `/ecommerce/cart/${cartId}` : '/ecommerce/cart';
      const res = await apiFetch<{ id?: string; data?: { id?: string } }>(
        brand,
        path,
        {
          method: 'POST',
          token: payload.token,
          body: { product_id: item.productId, qty: item.qty },
        }
      );
      cartId = res?.id || res?.data?.id || cartId;
    }
    if (cartId) {
      return {
        checkoutUrl: `${cfg.baseUrl}/ecommerce/checkout/cart/${cartId}`,
        remoteOrderId: cartId,
      };
    }
  }

  return {};
}

export async function fetchCustomerOrders(
  brand: BrandId,
  token: string
): Promise<OrderRecord[]> {
  const cfg = getBrandApiConfig(brand);
  const endpoint = cfg.mode === 'mobile' ? '/orders' : '/ecommerce/orders';
  const res = await apiFetch<{
    data?: {
      id: number | string;
      code?: string;
      created_at?: string;
      amount?: number;
      shipping_amount?: number;
      discount_amount?: number;
      sub_total?: number;
      status?: { label?: string } | string;
    }[];
  }>(brand, endpoint, { token });

  const list = Array.isArray(res?.data) ? res.data : [];
  return list.map((o) => ({
    id: `${brand}-ord-${o.id}`,
    code: o.code || `#${o.id}`,
    brand,
    createdAt: o.created_at || new Date().toISOString(),
    status: 'Gözləmədədir',
    paymentMethod: 'atb_bank',
    paymentStatus: 'Gözləmədədir',
    items: [],
    subtotal: Number(o.sub_total ?? o.amount ?? 0),
    shippingFee: Number(o.shipping_amount ?? 0),
    discount: Number(o.discount_amount ?? 0),
    total: Number(o.amount ?? 0),
    address: {
      fullName: '',
      phone: '',
      email: '',
      city: 'Bakı',
      district: '',
      streetAddress: '',
      zipCode: '',
    },
    source: 'live_api',
  }));
}
