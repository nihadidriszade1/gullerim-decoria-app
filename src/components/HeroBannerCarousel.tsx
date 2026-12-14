import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useBrand } from '@/context/BrandContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

interface HeroSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  promoCode?: string;
  image: string;
  gradient: [string, string];
  onPressType: 'catalog' | 'product' | 'sale';
  targetId?: string;
}

const SLIDES: Record<'gullerim' | 'decoria', HeroSlide[]> = {
  gullerim: [
    {
      id: 'gl-s1',
      tag: 'MÖVSÜM KAMPANİYASI',
      title: 'Vazalara 50%-ə qədər\nBöyük Endirim',
      subtitle: 'Vietnam keramikası, saxsı dibçəklər və interyer bitkiləri',
      ctaLabel: 'Endirimlərə bax',
      promoCode: 'GULLERIM10',
      image: 'https://gullerim.az/storage/dibcek-garden-pot/fqn-104-400x400.jpg',
      gradient: ['#114E32', '#2FA870'],
      onPressType: 'sale',
    },
    {
      id: 'gl-s2',
      tag: 'EYNİ GÜN ÇATDIRILMA',
      title: 'Sevdiklərinizə Təzə\nGül Buketləri',
      subtitle: 'Təbrik kartı hədiyyə • Bakı daxili sürətli kuryer',
      ctaLabel: 'Buket seç',
      image: 'https://gullerim.az/storage/buketler/5314531668545106450-400x400.jpg',
      gradient: ['#881337', '#E11D48'],
      onPressType: 'product',
      targetId: 'gl-104',
    },
    {
      id: 'gl-s3',
      tag: 'LANDŞAFT & TOPDAN',
      title: 'Dekorativ Daşlar\n1.00 ₼-dən başlayaraq',
      subtitle: 'Həyət və bağ dizaynı üçün topdan qiymət təklifi alın',
      ctaLabel: 'Qiymət təklifi al',
      image: 'https://gullerim.az/storage/daslar/dekorativ-das/img-2444-400x400.jpg',
      gradient: ['#0E3149', '#2563EB'],
      onPressType: 'product',
      targetId: 'gl-102',
    },
  ],
  decoria: [
    {
      id: 'dc-s1',
      tag: 'AÇILIŞA ÖZƏL • -15%',
      title: 'Əl İşi Epoksid Saat\nvə Eksklüziv Dekorlar',
      subtitle: 'Bakı daxili pulsuz çatdırılma • Kod: DECORIA15',
      ctaLabel: 'İndi kəşf et',
      promoCode: 'DECORIA15',
      image:
        'https://decoria.az/storage/artrezin-az/gemini-generated-image-f7ode8f7ode8f7od.webp',
      gradient: ['#9A3412', '#F36D1C'],
      onPressType: 'catalog',
    },
    {
      id: 'dc-s2',
      tag: 'VIP HƏDİYYƏLƏR',
      title: 'Fərdi Ad Yazılı\nEpoksid Nərd Dəstləri',
      subtitle: 'Həkimlər, rəhbərlər və özəl günlər üçün əl işi sənət',
      ctaLabel: 'Məhsula bax',
      image:
        'https://decoria.az/storage/nerd-muxtaroglu/gemini-generated-image-ocghvcocghvcocgh.webp',
      gradient: ['#0F172A', '#334155'],
      onPressType: 'product',
      targetId: 'dc-201',
    },
    {
      id: 'dc-s3',
      tag: 'MİLLİ İRS',
      title: 'Bakı Abidələri və\nXalça Naxışlı Suvenirlər',
      subtitle: 'Məxməri hədiyyə qutusu + stend daxildir',
      ctaLabel: 'Suvenirlərə bax',
      image: 'https://decoria.az/storage/photo-38-2026-10-24-23-23-27.webp',
      gradient: ['#7C2D12', '#D97706'],
      onPressType: 'product',
      targetId: 'dc-203',
    },
  ],
};

export function HeroBannerCarousel() {
  const { width } = useWindowDimensions();
  const { activeBrand } = useBrand();
  const { applyPromoCode } = useCart();
  const { showToast } = useToast();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevBrand, setPrevBrand] = useState(activeBrand);

  const slides = SLIDES[activeBrand];
  const cardWidth = Math.min(width, 460) - 32;

  if (prevBrand !== activeBrand) {
    setPrevBrand(activeBrand);
    setActiveIndex(0);
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ x: 0, animated: false });
  }, [activeBrand]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % slides.length;
        scrollRef.current?.scrollTo({ x: next * (cardWidth + 12), animated: true });
        return next;
      });
    }, 4800);
    return () => clearInterval(timer);
  }, [cardWidth, slides.length]);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / (cardWidth + 12));
    setActiveIndex(Math.max(0, Math.min(slides.length - 1, idx)));
  };

  const handlePressSlide = (slide: HeroSlide) => {
    if (slide.onPressType === 'product' && slide.targetId) {
      router.push(`/product/${slide.targetId}`);
      return;
    }
    if (slide.onPressType === 'sale') {
      router.push({
        pathname: '/(tabs)/catalog',
        params: { scope: activeBrand, onSale: '1' },
      });
      return;
    }
    router.push({
      pathname: '/(tabs)/catalog',
      params: { scope: activeBrand },
    });
  };

  return (
    <View style={styles.wrap}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled={false}
        decelerationRate="fast"
        snapToInterval={cardWidth + 12}
        snapToAlignment="start"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onMomentumScrollEnd={handleScrollEnd}
      >
        {slides.map((slide) => (
          <Pressable
            key={slide.id}
            onPress={() => handlePressSlide(slide)}
            style={({ pressed }) => [
              styles.cardOuter,
              { width: cardWidth, opacity: pressed ? 0.96 : 1 },
            ]}
          >
            <LinearGradient
              colors={slide.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.card}
            >
              <View style={styles.leftCol}>
                <View style={styles.tagPill}>
                  <Text style={styles.tagText}>{slide.tag}</Text>
                </View>

                <Text style={styles.title}>{slide.title}</Text>
                <Text style={styles.subtitle} numberOfLines={2}>
                  {slide.subtitle}
                </Text>

                <View style={styles.actionsRow}>
                  <View style={styles.ctaPill}>
                    <Text style={styles.ctaText}>{slide.ctaLabel}</Text>
                    <Ionicons name="arrow-forward" size={14} color="#0E3149" />
                  </View>

                  {slide.promoCode && (
                    <Pressable
                      onPress={() => {
                        applyPromoCode(slide.promoCode!);
                        showToast({
                          message: `${slide.promoCode} promokodu səbətinizə tətbiq olundu!`,
                          type: 'success',
                        });
                      }}
                      style={styles.codePill}
                    >
                      <Ionicons name="pricetag" size={11} color="#FFFFFF" />
                      <Text style={styles.codeText}>{slide.promoCode}</Text>
                    </Pressable>
                  )}
                </View>
              </View>

              <View style={styles.imageFrame}>
                <Image
                  source={{ uri: slide.image }}
                  style={styles.thumb}
                  contentFit="cover"
                  transition={250}
                />
              </View>
            </LinearGradient>
          </Pressable>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.dots}>
        {slides.map((s, idx) => (
          <View
            key={s.id}
            style={[
              styles.dot,
              idx === activeIndex ? styles.dotActive : styles.dotIdle,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  cardOuter: {
    borderRadius: 22,
    overflow: 'hidden',
    minHeight: 192,
    shadowColor: '#0E3149',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 5,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    minHeight: 192,
    gap: 12,
  },
  leftCol: {
    flex: 1,
    gap: 7,
  },
  tagPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 22,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11.5,
    lineHeight: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 4,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  ctaText: {
    color: '#0E3149',
    fontSize: 12,
    fontWeight: '800',
  },
  codePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  codeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  imageFrame: {
    width: 108,
    height: 128,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    padding: 4,
    overflow: 'hidden',
  },
  thumb: {
    width: '100%',
    height: '100%',
    borderRadius: 13,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 20,
    backgroundColor: '#0E3149',
  },
  dotIdle: {
    width: 6,
    backgroundColor: '#CBD5E1',
  },
});
