# TradeNexus Mobil Uygulaması - Login & Asset Listesi

## 📱 Özellikleri

- **Login Sayfası**: Email ve şifre ile kimlik doğrulama
- **Asset Listesi**: Giriş yapan kullanıcının varlıklarını gösterme
- **Pull-to-Refresh**: Varlık listesini yenilemek için aşağı çekiniz
- **Logout**: Çıkış işlemi ile güvenli oturum kapatma

## 🏗️ Yapı

```
app/
├── index.tsx                 # Ana giriş noktası (login'e yönlendir)
├── _layout.tsx              # Root layout (routing yapılandırması)
├── (auth)/
│   ├── _layout.tsx          # Auth grubu layout
│   └── login.tsx            # Login sayfası
├── (tabs)/
│   ├── _layout.tsx          # Tabs grubu layout
│   └── assets.tsx           # Asset listesi sayfası
services/
├── api.ts                   # API istemci ve interceptors
├── authService.ts           # Kimlik doğrulama servisi
└── assetService.ts          # Varlık servisi
```

## 🔑 Sayfalar

### Login Sayfası (`app/(auth)/login.tsx`)
- Email ve şifre giriş alanları
- Demo hesap bilgileri gösterir
- Başarılı login'de token alınır
- Asset sayfasına yönlendir

**Demo Hesap:**
```
Email: batuhanbskr@gmail.com
Şifre: Batuhan1903
```

### Asset Listesi Sayfası (`app/(tabs)/assets.tsx`)
- Login'den geçen token ile varlıkları listeler
- Her varlığın: Symbol, Fiyat, Adet, Toplam Değeri gösterir
- Çıkış butonu ile güvenli logout
- Pull-to-Refresh ile veri yenileme

## ⚙️ API Yapılandırması

`services/api.ts` dosyasında API URL'sini güncelle:

```typescript
const API_URL = "http://YOUR_IP:5001/api";
```

> **Not:** `192.168.1.172` IP adresini kendi backend sunucunuzun IP'si ile değiştirin.

## 🚀 Çalıştırma

```bash
# Projeyi başlat
npm start

# Android'de çalıştır
npm run android

# iOS'ta çalıştır
npm run ios

# Web'de çalıştır
npm run web
```

## 📡 API Endpoints

- `POST /api/auth/login` - Kullanıcı girişi
- `GET /api/assets` - Varlık listesi (Authorization header gereklidir)
- `GET /api/assets/:id` - Belirli varlık
- `POST /api/assets` - Yeni varlık ekle
- `PUT /api/assets/:id` - Varlık güncelle
- `DELETE /api/assets/:id` - Varlık sil

## 🔒 Güvenlik

- Token JWT formatında
- Headers'da `Authorization: Bearer {token}` şeklinde gönderilir
- 401 hatası alınırsa otomatik logout yapılır
- AsyncStorage yerine localStorage kullanılır (Web ortamı uyumluluğu)

## 🎨 Stil

- Material Design prensipleri
- Yeşil (`#4caf50`) ana renk
- Beyaz ve açık gri arka plan
- Kırmızı (`#ff5252`) hata renkleri

## 🛠️ Geliştirme

### Servisleri Kullanma

```typescript
import { authService } from "@/services/authService";
import { assetService } from "@/services/assetService";

// Login
const response = await authService.login({ 
  email: "user@example.com", 
  password: "password" 
});

// Varlıkları al
const assets = await assetService.getAllAssets();
```

## 📝 Notlar

- Login token'ı şu anda URL parametresi ile iletiliyor
- Production için AsyncStorage kurmayı düşünün
- Error handling tüm endpoint'lerde yapılandırılmıştır
- Loading states ve refresh control implementedir

---

**Son Güncelleme:** 30 Ocak 2026
