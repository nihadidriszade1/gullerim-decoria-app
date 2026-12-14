import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { BRANDS } from '@/theme/brands';
import { buildWhatsAppSupportUrl, openExternalUrl } from '@/utils/format';

interface WhatsAppSheetModalProps {
  visible: boolean;
  onClose: () => void;
}

export function WhatsAppSheetModal({ visible, onClose }: WhatsAppSheetModalProps) {
  const sections = [BRANDS.gullerim, BRANDS.decoria];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons name="logo-whatsapp" size={22} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Sualınız var? Bizə yazın</Text>
              <Text style={styles.subtitle}>
                Güllərim.az və Decoria.az operatorları onlayndır
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#64748B" />
            </Pressable>
          </View>

          {sections.map((brand) => (
            <View key={brand.id} style={styles.brandBlock}>
              <View style={styles.brandHeader}>
                <View
                  style={[styles.brandDot, { backgroundColor: brand.colors.primary }]}
                />
                <Text style={styles.brandTitle}>{brand.displayName}</Text>
                <Text style={styles.brandHours}>{brand.contact.workingHours}</Text>
              </View>

              {brand.contact.whatsappOperators.map((op) => (
                <Pressable
                  key={op.phone}
                  onPress={() => {
                    openExternalUrl(
                      buildWhatsAppSupportUrl(op.phone, brand.displayName)
                    );
                    onClose();
                  }}
                  style={styles.opRow}
                >
                  <View style={styles.opAvatar}>
                    <Ionicons name="person" size={18} color="#0DC152" />
                    <View style={styles.onlineDot} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.opName}>{op.name}</Text>
                    <Text style={styles.opRole}>{op.role}</Text>
                  </View>
                  <View style={styles.chatPill}>
                    <Ionicons name="logo-whatsapp" size={15} color="#0DC152" />
                    <Text style={styles.chatPillText}>Yaz</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 49, 73, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 16,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#0DC152',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0E3149',
  },
  subtitle: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
  },
  brandBlock: {
    gap: 8,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  brandTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0E3149',
    flex: 1,
  },
  brandHours: {
    fontSize: 11.5,
    color: '#64748B',
  },
  opRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  opAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E9FBF0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  onlineDot: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0DC152',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  opName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0E3149',
  },
  opRole: {
    fontSize: 12,
    color: '#64748B',
  },
  chatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#E9FBF0',
  },
  chatPillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0A9840',
  },
});
