# Güllərim & Decoria — Vahid Mobil Tətbiq (iOS & Android)

**Güllərim.az** (bitkilər, ağaclar, dibçəklər, buketlər, bağ məhsulları) və **Decoria.az** (ev dekoru, epoksid saat/nərd, milli suvenirlər, mebel) platformalarını birləşdirən vahid **React Native (Expo SDK 58 + Expo Router)** mobil tətbiqi.

## Əsas Funksiyalar

- **Üst Brend Keçidi (Dual-Brand Switcher):** Tək kliklə **Güllərim** (`#2FA870`) və **Decoria** (`#F36D1C`) teması, kataloqu, story-ləri və kampaniyaları dəyişir.
- **Trendyol Səviyyəsində UI/UX:** Dairəvi Story qısayolları, avtomatik sürüşən Hero Banner karuseli, canlı geri sayımlı Flaş Təkliflər, kart üzərində `− 1 +` səbət sayğacı, üzən Toast bildirişləri, pulsuz çatdırılma tərəqqi xətti və 1-klik kuponlar (`DECORIA15`, `GULLERIM10`).
- **Məhsul Detalları:** Tam ekran şəkil böyütmə, dinamik variant seçimi (`Diametr`, `Kq`, `Hündürlük`), təxmini çatdırılma, birbaşa **WhatsApp sifariş**, Güllərim **"Qiymət təklifi al"** modalı və müştəri rəyləri.
- **Real REST API + Avtomatik Fallback:** `decoria.az/api/v1` (Botble REST API) və `gullerim.az/api/v1` / `/api/mobile/v1` dəstəyi.

---

## Avtomatik Android APK (GitHub Actions CI/CD)

Bu layihədə `.github/workflows/build-apk.yml` hazırdır. Kodu GitHub repoya yüklədiyiniz andan etibarən **hər `git push` etdikdə yeni Android `.apk` faylı avtomatik yığılır və Releases bölməsində yenilənir** (kompüterdə Android Studio və ya Java quraşdırmağa ehtiyac yoxdur!).

### Addım-Addım Quraşdırma

1. **GitHub-da yeni repo yaradın** (`https://github.com/new`), məsələn `gullerim-decoria-app` (boş yaradın, README/gitignore əlavə etməyin).
2. **Bu qovluğu GitHub-a qoşun və push edin:**
   ```bash
   git branch -M main
   git remote add origin https://github.com/<ISTIFADECI_ADINIZ>/gullerim-decoria-app.git
   git push -u origin main
   ```
3. **APK-nın hazır olmasını izləyin:**
   - GitHub reponuzda **Actions** bölməsinə daxil olun → `Auto Build Android APK` avtomatik işə düşəcək (təxminən 5–8 dəqiqə).
4. **APK-nı endirin (Həmişə ən son versiya):**
   - GitHub reponuzda **Releases** bölməsindən **`gullerim-decoria.apk`** faylını endirin.
   - Sabit birbaşa endirmə linki:
     ```
     https://github.com/<ISTIFADECI_ADINIZ>/gullerim-decoria-app/releases/latest/download/gullerim-decoria.apk
     ```
5. **Gələcəkdə hər yeniləmədə:**
   ```bash
   git add .
   git commit -m "Yeni yeniləmə"
   git push
   ```
   GitHub Actions avtomatik olaraq versiyanı (`v1.0.2`, `v1.0.3`...) artırır, yeni APK yığır və `latest` buraxılışını yeniləyir!

### Canlı API Açarlarını GitHub-da Təhlükəsiz Əlavə Etmək (İstəyə bağlı)

GitHub reponuzda **Settings → Secrets and variables → Actions → New repository secret** bölməsinə aşağıdakıları əlavə etsəniz, avtomatik yığılan APK birbaşa canlı serverlərinizə qoşulacaq:
- `EXPO_PUBLIC_DECORIA_API_KEY`
- `EXPO_PUBLIC_GULLERIM_API_KEY` (və ya `EXPO_PUBLIC_GULLERIM_API_MODE=mobile` + `EXPO_PUBLIC_GULLERIM_MOBILE_API_KEY`)

---

## Alternativ: Expo EAS Cloud ilə APK / Google Play / App Store

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview      # Birbaşa quraşdırılan APK
npx eas-cli@latest build -p all --profile production       # Google Play (.aab) + App Store (.ipa)
```

## Lokal İşə Salma

```bash
npm install
npx expo start
```
