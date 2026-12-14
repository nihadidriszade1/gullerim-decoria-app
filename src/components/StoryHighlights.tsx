import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useBrand } from '@/context/BrandContext';
import { BrandId } from '@/types/store';

export interface StoryHighlight {
  id: string;
  label: string;
  badge?: string;
  image?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  ringColors: [string, string];
  action:
    | { type: 'category'; scope: BrandId; categoryId: string }
    | { type: 'sale'; scope: BrandId | 'all' }
    | { type: 'switchBrand'; brand: BrandId }
    | { type: 'product'; productId: string };
}

const GULLERIM_STORIES: StoryHighlight[] = [
  {
    id: 'st-gl-sale',
    label: '50% Vaza',
    badge: 'FLAŞ',
    image: 'https://gullerim.az/storage/dibcek-garden-pot/fqn-104-400x400.jpg',
    ringColors: ['#E5484D', '#FF8A00'],
    action: { type: 'sale', scope: 'gullerim' },
  },
  {
    id: 'st-gl-buket',
    label: 'Buketlər',
    badge: 'YENİ',
    image: 'https://gullerim.az/storage/buketler/5314531668545106450-400x400.jpg',
    ringColors: ['#EC4899', '#F43F5E'],
    action: { type: 'category', scope: 'gullerim', categoryId: 'gl-buketler' },
  },
  {
    id: 'st-gl-bitki',
    label: 'Ev Bitkiləri',
    image: 'https://gullerim.az/storage/camal-novxani-guller/img-1919-400x400.jpg',
    ringColors: ['#1D7A4F', '#3BB77E'],
    action: { type: 'category', scope: 'gullerim', categoryId: 'gl-bitkiler' },
  },
  {
    id: 'st-gl-dibcek',
    label: 'Keramika',
    image: 'https://gullerim.az/storage/dibcek/nvxn/302-4-400x400.webp',
    ringColors: ['#2FA870', '#FDC040'],
    action: { type: 'category', scope: 'gullerim', categoryId: 'gl-dibcekler' },
  },
  {
    id: 'st-gl-das',
    label: 'Topdan Daş',
    image: 'https://gullerim.az/storage/daslar/dekorativ-das/img-2444-400x400.jpg',
    ringColors: ['#0E3149', '#3B82F6'],
    action: { type: 'category', scope: 'gullerim', categoryId: 'gl-daslar' },
  },
  {
    id: 'st-gl-decoria',
    label: 'Decoria.az',
    badge: '-15%',
    image:
      'https://decoria.az/storage/artrezin-az/gemini-generated-image-f7ode8f7ode8f7od.webp',
    ringColors: ['#C94A08', '#FF7820'],
    action: { type: 'switchBrand', brand: 'decoria' },
  },
];

const DECORIA_STORIES: StoryHighlight[] = [
  {
    id: 'st-dc-sale',
    label: 'Açılış -15%',
    badge: 'FLAŞ',
    image:
      'https://decoria.az/storage/artrezin-az/gemini-generated-image-f7ode8f7ode8f7od.webp',
    ringColors: ['#E5484D', '#FF7820'],
    action: { type: 'sale', scope: 'decoria' },
  },
  {
    id: 'st-dc-nerd',
    label: 'Əl İşi Nərd',
    badge: 'VIP',
    image:
      'https://decoria.az/storage/nerd-muxtaroglu/gemini-generated-image-ocghvcocghvcocgh.webp',
    ringColors: ['#0E3149', '#F36D1C'],
    action: { type: 'category', scope: 'decoria', categoryId: 'dc-epoksid' },
  },
  {
    id: 'st-dc-milli',
    label: 'Milli Suvenir',
    image: 'https://decoria.az/storage/photo-38-2026-10-24-23-23-27.webp',
    ringColors: ['#D97706', '#F59E0B'],
    action: { type: 'category', scope: 'decoria', categoryId: 'dc-milli-suvenir' },
  },
  {
    id: 'st-dc-saat',
    label: 'Dəniz Saatı',
    image:
      'https://decoria.az/storage/artrezin-az/gemini-generated-image-9qk0ve9qk0ve9qk0.webp',
    ringColors: ['#0284C7', '#38BDF8'],
    action: { type: 'product', productId: 'dc-204' },
  },
  {
    id: 'st-dc-mebel',
    label: 'Taxta Stend',
    image:
      'https://decoria.az/storage/wood-mood/gemini-generated-image-36b7my36b7my36b7.webp',
    ringColors: ['#92400E', '#D97706'],
    action: { type: 'category', scope: 'decoria', categoryId: 'dc-mebel' },
  },
  {
    id: 'st-dc-gullerim',
    label: 'Güllərim.az',
    badge: 'CANLI',
    image: 'https://gullerim.az/storage/camal-novxani-guller/img-1919-400x400.jpg',
    ringColors: ['#1D7A4F', '#3BB77E'],
    action: { type: 'switchBrand', brand: 'gullerim' },
  },
];

export function StoryHighlights() {
  const { activeBrand, setActiveBrand } = useBrand();
  const stories = activeBrand === 'gullerim' ? GULLERIM_STORIES : DECORIA_STORIES;

  const handlePress = (story: StoryHighlight) => {
    if (story.action.type === 'switchBrand') {
      setActiveBrand(story.action.brand);
      return;
    }
    if (story.action.type === 'product') {
      router.push(`/product/${story.action.productId}`);
      return;
    }
    if (story.action.type === 'sale') {
      router.push({
        pathname: '/(tabs)/catalog',
        params: { scope: story.action.scope, onSale: '1' },
      });
      return;
    }
    router.push({
      pathname: '/(tabs)/catalog',
      params: { scope: story.action.scope, categoryId: story.action.categoryId },
    });
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {stories.map((story) => (
        <Pressable
          key={story.id}
          onPress={() => handlePress(story)}
          style={({ pressed }) => [
            styles.item,
            { transform: [{ scale: pressed ? 0.95 : 1 }] },
          ]}
        >
          <View style={styles.ringWrap}>
            <LinearGradient
              colors={story.ringColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ring}
            >
              <View style={styles.innerWhite}>
                {story.image ? (
                  <Image
                    source={{ uri: story.image }}
                    style={styles.avatar}
                    contentFit="cover"
                    transition={200}
                  />
                ) : (
                  <Ionicons
                    name={story.icon ?? 'sparkles'}
                    size={24}
                    color={story.ringColors[0]}
                  />
                )}
              </View>
            </LinearGradient>

            {story.badge && (
              <View
                style={[styles.badge, { backgroundColor: story.ringColors[0] }]}
              >
                <Text style={styles.badgeText}>{story.badge}</Text>
              </View>
            )}
          </View>

          <Text style={styles.label} numberOfLines={1}>
            {story.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    gap: 14,
  },
  item: {
    width: 78,
    alignItems: 'center',
    gap: 6,
  },
  ringWrap: {
    position: 'relative',
  },
  ring: {
    width: 66,
    height: 66,
    borderRadius: 33,
    padding: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerWhite: {
    width: '100%',
    height: '100%',
    borderRadius: 31,
    backgroundColor: '#FFFFFF',
    padding: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 29,
  },
  badge: {
    position: 'absolute',
    bottom: -3,
    alignSelf: 'center',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  label: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
  },
});
