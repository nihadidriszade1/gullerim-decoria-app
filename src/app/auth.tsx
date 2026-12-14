import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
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
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { BRANDS } from '@/theme/brands';
import { BrandId } from '@/types/store';

export default function AuthModalScreen() {
  const insets = useSafeAreaInsets();
  const { activeBrand } = useBrand();
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [targetBrand, setTargetBrand] = useState<BrandId>(activeBrand);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+994 ');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const brand = BRANDS[targetBrand];

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(email, password, targetBrand);
      } else {
        await signUp({ name, email, phone, password }, targetBrand);
      }
      router.back();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Xəta baş verdi';
      Alert.alert('Giriş xətası', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 6 }]}
      >
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color="#0E3149" />
        </Pressable>
        <Text style={styles.headerTitle}>
          {mode === 'login' ? 'Hesaba daxil ol' : 'Yeni hesab yarat'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Hesab mağazası</Text>
        <View style={styles.brandRow}>
          {(['gullerim', 'decoria'] as const).map((id) => {
            const b = BRANDS[id];
            const selected = targetBrand === id;
            return (
              <Pressable
                key={id}
                onPress={() => setTargetBrand(id)}
                style={[
                  styles.brandBtn,
                  selected && {
                    borderColor: b.colors.primary,
                    backgroundColor: b.colors.primarySoft,
                  },
                ]}
              >
                <Ionicons
                  name={id === 'gullerim' ? 'leaf' : 'sparkles'}
                  size={16}
                  color={b.colors.primary}
                />
                <Text style={styles.brandBtnText}>{b.displayName}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.modeTabs}>
          <Pressable
            onPress={() => setMode('login')}
            style={[
              styles.modeTab,
              mode === 'login' && { backgroundColor: '#FFFFFF' },
            ]}
          >
            <Text
              style={[
                styles.modeText,
                mode === 'login' && { color: '#0E3149' },
              ]}
            >
              Daxil ol
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('register')}
            style={[
              styles.modeTab,
              mode === 'register' && { backgroundColor: '#FFFFFF' },
            ]}
          >
            <Text
              style={[
                styles.modeText,
                mode === 'register' && { color: '#0E3149' },
              ]}
            >
              Qeydiyyat
            </Text>
          </Pressable>
        </View>

        {mode === 'register' && (
          <>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ad və Soyad"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Telefon (+994...)"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              style={styles.input}
            />
          </>
        )}

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="E-poçt ünvanı"
          placeholderTextColor="#94A3B8"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Şifrə"
          placeholderTextColor="#94A3B8"
          secureTextEntry
          style={styles.input}
        />

        <Pressable
          onPress={handleSubmit}
          disabled={loading}
          style={[
            styles.submitBtn,
            { backgroundColor: brand.colors.primary, opacity: loading ? 0.7 : 1 },
          ]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitText}>
              {mode === 'login' ? 'Daxil ol' : 'Qeydiyyatı tamamla'}
            </Text>
          )}
        </Pressable>

        <Text style={styles.note}>
          Qeyd: `.env` faylında API açarları aktiv edildikdə giriş birbaşa{' '}
          {brand.displayName} backend serveri üzərindən işləyir; açar olmadıqda
          lokal demo rejimdə açılır.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0E3149' },
  content: { padding: 20, gap: 14 },
  label: { fontSize: 13, fontWeight: '700', color: '#475569' },
  brandRow: { flexDirection: 'row', gap: 10 },
  brandBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  brandBtnText: { fontSize: 13.5, fontWeight: '800', color: '#0E3149' },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  modeText: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14.5,
    color: '#0E3149',
  },
  submitBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  submitText: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800' },
  note: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 6,
  },
});
