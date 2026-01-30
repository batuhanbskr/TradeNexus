# 🚀 TradeNexus Ekosistemi

TradeNexus, modern yazılım mimarileri kullanılarak geliştirilmiş, dağıtık ve ölçeklenebilir bir **Finansal Varlık Yönetim Sistemidir**. 

Bu depo (repository), hem sunucu tarafı **.NET Microservices** hem de istemci tarafı **React Native Mobile** kodlarını içeren bir **Mono-Repo** yapısındadır.

---

## 🌟 Proje Özeti

TradeNexus, kullanıcıların kripto para ve diğer finansal varlıklarını ekleyip yönetebildiği, güncel piyasa değerlerini takip edebildiği ve arka planda **asenkron işlemlerle** (bildirimler, fiyat güncellemeleri) desteklenen **tam kapsamlı bir çözümdür**.

### Temel Yetenekler

✅ **Tam Yığın (Full-Stack) Geliştirme**: Backend'den Mobile uçtan uca entegrasyon.

✅ **Yüksek Performans**: Redis önbellekleme ile milisaniyeler içinde veri sunumu.

✅ **Olay Güdümlü (Event-Driven)**: RabbitMQ ile servisler arası gevşek bağlı (loose-coupled) iletişim.

✅ **Dayanıklılık**: Dockerize edilmiş servisler ve merkezi loglama (Seq).

✅ **Kurumsal Mimari**: Clean Architecture ve CQRS prensipleriyle tasarlanmış.

---

## 📂 Repo Yapısı

Proje iki ana modülden oluşur:

| Klasör | Teknoloji | Açıklama |
|--------|-----------|----------|
| `/backend` | .NET 8, PostgreSQL, RabbitMQ, Redis | Sistemin beyni. API, Veritabanı ve Worker servislerini barındırır. CQRS ve Clean Architecture prensipleriyle yazılmıştır. |
| `/mobile` | React Native (Expo), TypeScript | Sistemin yüzü. Kullanıcının varlıklarını yönettiği Android/iOS uyumlu mobil uygulama. |

---

## 🛠️ Teknoloji Yığını

### Backend & DevOps

- **.NET 9** Web API & Worker Services
- **Entity Framework Core** (Code-First)
- **PostgreSQL** (Veritabanı)
- **Redis** (Distributed Cache)
- **RabbitMQ** (Message Broker / MassTransit)
- **Docker & Docker Compose** (Konteynerizasyon)
- **Seq** (Merkezi Loglama)
- **JWT** (Kimlik Doğrulama)
- **FluentValidation** (Veri Doğrulama)

### Mobile & Frontend

- **React Native (Expo Framework)**
- **TypeScript**
- **Axios** (API Entegrasyonu)
- **Expo Router** (Dosya Tabanlı Yönlendirme)
- **React Hooks** (State Yönetimi)

---

## 🏗️ Mimari Genel Bakış

### Backend Mimarisi

TradeNexus Backend, endüstri standardı **Clean Architecture** prensipleriyle geliştirilmiştir:

- **CQRS (Command Query Responsibility Segregation)**: Okuma ve yazma işlemleri mantıksal olarak ayrılmıştır. MediatR kütüphanesi ile Request/Response döngüsü yönetilir.

- **Event-Driven Architecture**: Servisler arası bağımlılığı azaltmak için asenkron mesajlaşma kullanılır. RabbitMQ üzerinden olaylar yayınlanır ve Consumer'lar tetiklenir.

- **Repository Pattern**: Veri erişim katmanı soyutlanmıştır.

- **Distributed Caching**: Sık erişilen veriler Redis üzerinde tutulur.

### Proje Yapısı

```
backend/
├── TradeNexus.API              # Web API - Ana giriş noktası
├── TradeNexus.NotificationService  # Worker Service - Arka plan işleri
├── Application/                # CQRS Commands, Queries, DTOs
├── Domain/                     # İş Mantığı ve Entity'ler
├── Infrastructure/             # Veri Erişim, External Services
└── docker-compose.yml          # Tüm servisleri başlatır
```

### Mobile Mimarisi

React Native tabanlı mobil uygulaması:

- **Expo Router**: Dosya tabanlı yönlendirme sistemi
- **Axios Interceptors**: Otomatik token yönetimi ve error handling
- **TypeScript**: Tip güvenliği
- **Modular Component Yapısı**: Yeniden kullanılabilir UI bileşenleri

---

## 🚀 Hızlı Başlangıç (Quick Start)

Sistemi lokalinizde çalıştırmak için aşağıdaki sırayı takip edin.

### Adım 1: Backend'i Ayağa Kaldırın

Önce veritabanı ve API servislerinin çalışması gerekir.

```bash
cd backend
docker compose up --build -d
```

**Kontrol Listesi:**
- ✅ API Servisi: `http://localhost:5000` (veya yapılandırılan port)
- ✅ PostgreSQL: Veritabanı çalışıyor mu?
- ✅ RabbitMQ: `http://localhost:15672` (Admin Panel)
- ✅ Redis: Bağlantı aktif mi?
- ✅ Seq Logging: `http://localhost:5341`

Tüm servislerin Docker Desktop'ta yeşil yandığından emin olun.

### Adım 2: IP Yapılandırması (Önemli!) ⚠️

Mobil uygulamanın yerel ağdaki API'ye erişebilmesi için bilgisayarınızın IP adresini tanımlamanız gerekir.

1. Terminalde `ipconfig` (Windows) veya `ifconfig` (Mac/Linux) yazarak IPv4 adresinizi öğrenin.
   
   Örnek: `192.168.1.35`

2. [mobile/services/api.ts](mobile/services/api.ts) dosyasını açın ve API_URL satırını güncelleyin:

```typescript
const API_URL = 'http://192.168.1.35:5000'; // Kendi IP'nizi yazın
```

### Adım 3: Mobil Uygulamayı Başlatın

Backend çalıştıktan sonra mobil arayüzü başlatın.

```bash
cd ../mobile
npm install  # (Sadece ilk kurulumda)
npx expo start
```

**QR kodu okuma:**
- **Android**: Expo Go uygulaması → QR kodu tarayıcısı ile ekranda çıkan kodu okutun
- **iOS**: iPhone Kamera uygulaması → QR kodu okuyun → Çıkan bağlantıya dokunun

---

## 📋 Sistem Kullanıcı Akışı

### 1. Kullanıcı Kaydı ve Giriş
```
Mobil App → API (Auth) → JWT Token → Axios Interceptor'a Saklan
```

### 2. Varlık Ekleme
```
Kullanıcı Form Doldur → API'ye POST → Event Yayınla → Worker Service Uyandır
```

### 3. Fiyat Güncellemesi
```
Worker Service → CoinGecko API → Varlık Fiyatı Güncelle → Redis Cache Sil → Mobil App Refresh
```

### 4. Bildirim Gönderme
```
RabbitMQ Event → Consumer → Email/Push Notification
```

---

## 🗄️ Veritabanı Şeması (Kısaca)

Başlıca Entity'ler:

- **AppUser**: Sistem kullanıcıları
- **UserAsset**: Kullanıcının sahip olduğu varlıklar
- **PriceAlarm**: Fiyat uyarı ayarları

Entity Framework Code-First migrasyonu ile otomatik olarak oluşturulur.

```bash
cd backend
dotnet ef migrations add InitialMigration
dotnet ef database update
```

---

## 📱 Mobil Uygulaması Sayfaları

- **Login & Register**: JWT tabanlı kimlik doğrulama
- **Assets List**: Sahip olunan varlıkların listesi
- **Asset Detail**: Varlığın detaylı bilgileri (fiyat, grafik vb.)
- **Add Asset**: Portföye yeni varlık ekleme formu
- **Settings**: Profil ve uygulama ayarları

---

## 🧪 Test Etme

### Backend Unit Tests
```bash
cd backend/TradeNexus.Tests
dotnet test
```

### Swagger API Dokümantasyonu
Backend çalışır haldeyken:
```
http://localhost:5000/swagger/index.html
```

Tüm endpoint'leri burada test edebilirsiniz.

---

## 🔐 Güvenlik

- **JWT (JSON Web Tokens)**: Stateless kimlik doğrulama
- **Password Hashing**: bcrypt ile şifre şifreleme
- **HTTPS**: Production ortamında şifreli iletişim
- **CORS**: Cross-Origin erişim kontrollü olarak yapılandırılmış

---

## 📊 Loglama ve Monitoring

Tüm işlemlerin logları **Seq** aracılığıyla merkezi olarak toplanır:

```
http://localhost:5341
```

Structured Logging ile:
- Hata ayıklama kolaylaştırılmış
- Performance metrikleri izlenebilir
- Sistem sağlığı gerçek zamanda kontrol edilebilir

---

## 🐛 Yaygın Sorunlar ve Çözümleri

### Mobile API'ye Bağlanamıyor
**Çözüm**: IP adresinizi kontrol edin ve `api.ts` dosyasını güncelleyin.

### Docker Container Başlamıyor
```bash
docker compose down
docker compose up --build -d
```

### PostgreSQL Bağlantısı Başarısız
Bağlantı string'ini `appsettings.Development.json` dosyasında kontrol edin.

### RabbitMQ Admin Paneline Erişemiyorum
Varsayılan kimlik bilgileri: `guest` / `guest`

---

## 📈 Gelecek Geliştirmeler

- [ ] Grafik gösterimleri (Price Chart)
- [ ] Push Notifications (FCM entegrasyonu)
- [ ] Portfolio Analytics (Kazanç/Kayıp analizi)
- [ ] Multi-language Support (Dil desteği)
- [ ] Advanced Search & Filtering
- [ ] WebSocket Real-time Updates

---

## 👨‍💻 Geliştirici Notları

Bu proje, aşağıdaki amaçlarla geliştirilmiştir:

- Clean Architecture ve CQRS prensiplerinin uygulanması
- Microservices mimarisine geçiş için temel oluşturma
- Full-Stack geliştirme yeteneklerini sergileme
- Production-ready kod kalitesini sağlama
- Modern yazılım best practices'lerini takip etme

### Kod Standartları

- **C# Naming**: PascalCase for classes/methods, camelCase for variables
- **TypeScript**: ESLint ve Prettier kurallarına uygulanır
- **Comments**: Kompleks mantığın açıklaması için Türkçe yorum eklenmiştir
- **Error Handling**: Tüm exception'lar loglanır ve kullanıcıya uygun mesaj gösterilir

---

## 📞 İletişim & Destek

Sorularınız veya önerileriniz için lütfen iletişime geçin.

---

## 📄 Lisans

Bu proje eğitim amaçlı geliştirilmiştir. Detaylı bilgi için proje sahiplerine başvurunuz.

---

**Son Güncelleme**: 30 Ocak 2026

🌐 **Happy Coding!** 💻