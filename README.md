# 📋 ListarMaster

**ListarMaster**, yerel işletmelerin dijital dünyada görünür olmasını sağlayan, kullanıcıların çevrelerindeki işletmeleri keşfedip değerlendirebildiği modern bir **React Native mobil uygulamasıdır**.

---

## 🚀 Proje Hakkında

ListarMaster, yerel işletme listeleme ve keşif platformudur. İşletme sahipleri profillerini oluşturup hizmetlerini listeleyebilirken, kullanıcılar yakınlarındaki işletmeleri bulup yorum yapabilir ve favorilerine ekleyebilir.

### 🎯 Temel Amaç

- Yerel işletmelere **dijital vitrin** sunmak
- Kullanıcılara **çevresindeki işletmeleri keşfetme** imkânı tanımak
- İşletme-müşteri arasında **güven köprüsü** kurmak (yorumlar & puanlamalar)
- Mobil öncelikli, hızlı ve sezgisel bir **kullanıcı deneyimi** sağlamak

---

## 🛠️ Teknoloji Stack'i

| Katman | Teknoloji |
|---|---|
| **Framework** | React Native (Expo ~54.0) |
| **Dil** | TypeScript |
| **Navigasyon** | Expo Router v6 (file-based routing) |
| **State Yönetimi** | Redux Toolkit + React Redux |
| **Backend / Database** | Supabase (PostgreSQL + Auth + Storage) |
| **Veri Kalıcılığı** | AsyncStorage + Expo SecureStore |
| **UI Animasyonları** | React Native Reanimated + Expo LinearGradient |
| **Görsel Seçimi** | Expo Image Picker |
| **Platformlar** | iOS · Android · Web |

---

## 📁 Proje Yapısı

```
ListarMaster/
├── app/                        # Ekranlar (Expo Router file-based)
│   ├── (auth)/                 # Giriş & Kayıt ekranları
│   ├── (user)/                 # Kullanıcı akışları
│   │   ├── home.tsx            # Ana keşif ekranı
│   │   ├── favorites/          # Favoriler
│   │   ├── business/           # İşletme detay
│   │   └── profile/            # Kullanıcı profili
│   ├── (business)/             # İşletme paneli
│   │   ├── dashboard.tsx       # Yönetim panosu
│   │   ├── create-listing.tsx  # Yeni ilan oluşturma
│   │   ├── listings.tsx        # İlanlarım
│   │   ├── reviews.tsx         # Gelen yorumlar
│   │   ├── insights.tsx        # İstatistikler & analizler
│   │   └── settings.tsx        # İşletme ayarları
│   └── (admin)/                # Admin yönetim paneli
├── src/
│   ├── components/             # Yeniden kullanılabilir bileşenler
│   │   ├── ui/                 # Butonlar, kartlar, inputlar vb.
│   │   └── features/           # Domain'e özel bileşenler
│   ├── store/                  # Redux store
│   │   └── slices/
│   │       ├── authSlice.ts    # Kimlik doğrulama state'i
│   │       ├── businessSlice.ts# İşletme verileri state'i
│   │       ├── reviewSlice.ts  # Yorum state'i
│   │       └── serviceSlice.ts # Hizmet state'i
│   ├── hooks/                  # Custom React hook'lar
│   ├── lib/                    # Supabase istemcisi & yardımcılar
│   ├── theme/                  # Renk paleti, tipografi, spacing
│   └── types/                  # TypeScript tip tanımları
├── assets/                     # Görseller, ikonlar, fontlar
├── app.json                    # Expo konfigürasyonu
└── package.json
```

---

## ✨ Özellikler

### 👤 Kullanıcı Tarafı
- 🔍 **İşletme Keşfi** — Kategoriye ve konuma göre filtreleme
- ⭐ **Değerlendirme & Yorum** — İşletmelere puan ver, deneyimini paylaş
- ❤️ **Favoriler** — Beğendiğin işletmeleri kaydet
- 👤 **Profil Yönetimi** — Kişisel bilgileri düzenle

### 🏢 İşletme Tarafı
- 📋 **İlan Yönetimi** — Hizmet ve ürün ilanı oluştur, düzenle, sil
- 📊 **Dashboard** — Görüntülenme, tıklama ve favori istatistikleri
- 💬 **Yorum Takibi** — Gelen yorumları görüntüle ve yönet
- 📈 **Insights** — İşletme performans analizleri
- ⚙️ **Ayarlar** — İşletme profili ve bildirim tercihleri

### 🔐 Kimlik Doğrulama
- E-posta / şifre ile kayıt & giriş
- Supabase Auth entegrasyonu
- Güvenli token saklama (SecureStore)
- Rol tabanlı erişim: `user` · `business` · `admin`

---

## ⚙️ Kurulum & Çalıştırma

### Gereksinimler

- Node.js >= 18
- npm veya yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (macOS) veya Android Emulator
- Supabase hesabı

### 1. Repoyu klonlayın

```bash
git clone https://github.com/AEren10/ListarMaster-.git
cd ListarMaster-
```

### 2. Bağımlılıkları yükleyin

```bash
npm install
```

### 3. Ortam değişkenlerini ayarlayın

`.env` dosyası oluşturun:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Uygulamayı başlatın

```bash
# Expo Dev Server
npm start

# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

---

## 🗄️ Veritabanı (Supabase)

Uygulama **Supabase** kullanmaktadır. Temel tablolar:

| Tablo | Açıklama |
|---|---|
| `profiles` | Kullanıcı profil bilgileri |
| `businesses` | İşletme kayıtları |
| `listings` | Hizmet / ürün ilanları |
| `reviews` | Kullanıcı yorumları ve puanları |
| `favorites` | Kullanıcı favori işletmeleri |
| `services` | İşletme hizmet kategorileri |

---

## 🏗️ Mimari Kararlar

- **Expo Router** → File-based routing ile ekranlar klasör yapısına göre otomatik route'lara dönüşür. `(auth)`, `(user)`, `(business)`, `(admin)` grupları farklı layout ve yetki koruması sağlar.
- **Redux Toolkit** → Global state (auth, business, review, service) merkezi olarak RTK slices ile yönetilir.
- **Supabase** → Tek backend çözümü olarak Auth, Database (PostgreSQL) ve Storage sağlar. `src/lib` altındaki istemci modülü tüm uygulamada paylaşılır.
- **TypeScript** → Tüm codebase strict tip güvencesiyle yazılmıştır.

---

## 📦 Bağımlılıklar

### Üretim

| Paket | Versiyon | Amaç |
|---|---|---|
| `expo` | ~54.0.0 | Temel framework |
| `expo-router` | ~6.0.23 | File-based navigasyon |
| `@supabase/supabase-js` | ^2.98.0 | Backend istemcisi |
| `@reduxjs/toolkit` | ^2.11.2 | State yönetimi |
| `react-native-reanimated` | ~4.1.1 | Gelişmiş animasyonlar |
| `expo-image-picker` | ~17.0.10 | Fotoğraf yükleme |
| `expo-secure-store` | ~15.0.8 | Güvenli token saklama |
| `expo-linear-gradient` | ~15.0.8 | Gradient UI efektleri |

### Geliştirme

| Paket | Versiyon |
|---|---|
| `typescript` | ~5.9.2 |
| `@types/react` | ~19.1.0 |

---

## 🗺️ Yol Haritası

- [ ] Harita entegrasyonu (konuma göre işletme gösterimi)
- [ ] Anlık bildirimler (Push Notifications)
- [ ] Gelişmiş arama & filtre sistemi
- [ ] İşletme doğrulama rozeti
- [ ] Çoklu dil desteği (i18n)
- [ ] Ödeme entegrasyonu (premium ilan)

---

## 🤝 Katkı

1. Fork'layın
2. Feature branch oluşturun: `git checkout -b feature/yeni-ozellik`
3. Değişikliklerinizi commit edin: `git commit -m 'feat: yeni özellik eklendi'`
4. Push edin: `git push origin feature/yeni-ozellik`
5. Pull Request açın

---

## 📄 Lisans

Bu proje **MIT Lisansı** altında lisanslanmıştır.

---

<p align="center">
  <b>ListarMaster</b> — Yerel işletmeleri keşfet, bağlantı kur, büyü. 🚀
</p>
