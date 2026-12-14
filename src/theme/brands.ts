import { BrandId, PaymentMethodOption } from '@/types/store';

export interface BrandConfig {
  id: BrandId;
  name: string;
  displayName: string;
  domain: string;
  baseUrl: string;
  tagline: string;
  promoBannerText: string;
  promoBadge: string;
  logoUrl: string;
  colors: {
    primary: string;
    primaryDark: string;
    primarySoft: string;
    primaryMuted: string;
    secondary: string;
    gradientStart: string;
    gradientEnd: string;
    heading: string;
    body: string;
    muted: string;
    surface: string;
    background: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    danger: string;
    success: string;
    whatsapp: string;
  };
  contact: {
    hotline: string;
    whatsappOrder: string;
    whatsappOperators: {
      name: string;
      role: string;
      phone: string;
    }[];
    email: string;
    address: string;
    workingHours: string;
    instagram?: string;
    tawkPropertyId: string;
  };
  shipping: {
    baseFee: number;
    freeOver?: number;
    label: string;
    estimatedDays: string;
  };
  paymentMethods: PaymentMethodOption[];
  catalogCountLabel: string;
}

export const BRANDS: Record<BrandId, BrandConfig> = {
  gullerim: {
    id: 'gullerim',
    name: 'Güllərim',
    displayName: 'Güllərim.az',
    domain: 'gullerim.az',
    baseUrl: 'https://gullerim.az',
    tagline: 'Sevdiklərinizə xüsusi anlar yaşadın',
    promoBannerText: 'Vazalara 50%-ə qədər endirim • Bakı daxili sürətli çatdırılma',
    promoBadge: '1,690+ məhsul',
    logoUrl:
      'https://gullerim.az/storage/logo/bb4a345c-3551-4fef-82cd-093f48a31ad7-removebg-preview.png',
    colors: {
      primary: '#2FA870',
      primaryDark: '#218756',
      primarySoft: '#EAF8F1',
      primaryMuted: '#C9EEDB',
      secondary: '#FDC040',
      gradientStart: '#1D7A4F',
      gradientEnd: '#3BB77E',
      heading: '#0E3149',
      body: '#4C5968',
      muted: '#8B96A2',
      surface: '#FFFFFF',
      background: '#F6F8F7',
      border: '#E5ECE8',
      badgeBg: '#02856E',
      badgeText: '#FFFFFF',
      danger: '#E5484D',
      success: '#2FA870',
      whatsapp: '#0DC152',
    },
    contact: {
      hotline: '+994 77 440 10 20',
      whatsappOrder: '+994774401020',
      whatsappOperators: [
        {
          name: 'Operator 1',
          role: 'Satış və Məsləhət',
          phone: '+994774401020',
        },
        {
          name: 'Operator 2',
          role: 'Satış və Texniki Dəstək',
          phone: '+994774444070',
        },
      ],
      email: 'info@gullerim.az',
      address: 'Bakı, Azərbaycan',
      workingHours: '7/24 Onlayn dəstək',
      instagram: 'https://www.instagram.com/gullerim.az/',
      tawkPropertyId: '68c448fc18ff8e1923001f17',
    },
    shipping: {
      baseFee: 10,
      freeOver: 150,
      label: 'Bakı daxili kuryer çatdırılması',
      estimatedDays: '2–3 iş günü',
    },
    paymentMethods: [
      {
        id: 'atb_bank',
        title: 'ATB Bank (Onlayn Kart)',
        subtitle: 'Visa / Mastercard ilə təhlükəsiz onlayn ödəniş',
        icon: 'card-outline',
        isDefault: true,
      },
      {
        id: 'cod',
        title: 'Çatdırılma zamanı nağd',
        subtitle: 'Sifarişi təhvil alarkən kuryerə ödəyin',
        icon: 'cash-outline',
      },
    ],
    catalogCountLabel: '1,690+ bitki və bağ məhsulu',
  },
  decoria: {
    id: 'decoria',
    name: 'Decoria',
    displayName: 'Decoria.az',
    domain: 'decoria.az',
    baseUrl: 'https://decoria.az',
    tagline: 'Evinizə zövq qatan eksklüziv dekorlar',
    promoBannerText: 'Açılışa özəl 15% endirim • Epoksid saatlar, nərdlər və suvenirlər',
    promoBadge: '755+ məhsul',
    logoUrl: 'https://decoria.az/storage/photo-2026-12-09-15-43-26.jpg',
    colors: {
      primary: '#F36D1C',
      primaryDark: '#D1540B',
      primarySoft: '#FFF2E8',
      primaryMuted: '#FFD9BF',
      secondary: '#0E3149',
      gradientStart: '#C94A08',
      gradientEnd: '#FF7820',
      heading: '#0E3149',
      body: '#4C5968',
      muted: '#8B96A2',
      surface: '#FFFFFF',
      background: '#F9F7F5',
      border: '#EFE7E1',
      badgeBg: '#0E3149',
      badgeText: '#FFFFFF',
      danger: '#E5484D',
      success: '#2FA870',
      whatsapp: '#0DC152',
    },
    contact: {
      hotline: '077-200-44-46',
      whatsappOrder: '+994772001615',
      whatsappOperators: [
        {
          name: 'Decoria Satış',
          role: 'Dekor və Fərdi Sifarişlər',
          phone: '+994772001615',
        },
        {
          name: 'Qaynar Xətt',
          role: 'Müştəri Xidmətləri',
          phone: '+994772004446',
        },
      ],
      email: 'info@gullerim.az',
      address: '28C Əhməd Rəcəbli, Nərimanov, Bakı',
      workingHours: 'Hər gün 09:00 – 21:00',
      tawkPropertyId: '6acfcc036fd69f34cebb33f5',
    },
    shipping: {
      baseFee: 0,
      label: 'Standart çatdırılma (Bakı daxili pulsuz)',
      estimatedDays: '1–3 iş günü',
    },
    paymentMethods: [
      {
        id: 'atb_bank',
        title: 'ATB Bank (Onlayn Kart)',
        subtitle: 'Visa / Mastercard ilə təhlükəsiz onlayn ödəniş',
        icon: 'card-outline',
        isDefault: true,
      },
      {
        id: 'bank_transfer',
        title: 'Bank köçürməsi',
        subtitle: 'Faktura əsasında hesaba köçürmə (korporativ və fərdi)',
        icon: 'business-outline',
      },
    ],
    catalogCountLabel: '755+ dekor və hədiyyə',
  },
};

export const BRAND_LIST: BrandConfig[] = [BRANDS.gullerim, BRANDS.decoria];
