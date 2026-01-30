TradeNexus Mobile

TradeNexus Mobile, finansal varlık yönetim sistemi olan TradeNexus ekosisteminin mobil istemcisidir. Kullanıcıların portföylerini, varlıklarını ve anlık piyasa değerlerini hareket halindeyken takip etmelerini sağlayan, React Native (Expo) ile geliştirilmiş cross-platform bir uygulamadır.

Bu proje, TradeNexus Backend API servisi ile haberleşerek güvenli kimlik doğrulama (JWT) ve veri senkronizasyonu sağlar.

🚀 Özellikler
Güvenli Giriş (Authentication): JWT tabanlı kimlik doğrulama sistemi.

Varlık Takibi: Portföydeki kripto para ve finansal varlıkların listelenmesi.

Canlı Bakiye Görüntüleme: Varlıkların güncel birim fiyatları ve toplam değerlerinin anlık gösterimi.

Hata Yönetimi: Bağlantı kopuklukları ve sunucu hataları için kullanıcı dostu geri bildirimler.

Cross-Platform: Hem iOS hem de Android üzerinde çalışabilen tek kod tabanı.

🛠️ Teknolojiler
Framework: React Native via Expo

Dil: TypeScript / JavaScript

Networking: Axios (HTTP İstekleri ve Interceptor yönetimi)

Routing: Expo Router (Dosya tabanlı yönlendirme)

UI: React Native Core Components & StyleSheet

⚙️ Kurulum ve Çalıştırma
Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin.

1. Gereksinimler
   Node.js 20.11.0

npm veya yarn

Telefonunuzda Expo Go uygulaması (App Store / Google Play) veya Android Emulator / iOS Simulator.

2. Bağımlılıkları Yükleyin
   Proje dizinine gidin ve paketleri yükleyin:

cd mobile

npm install 3. API Yapılandırması (Önemli!) ⚠️

Mobil cihazlar (veya emülatörler), bilgisayarınızın localhost adresini doğrudan göremez. Bu nedenle Backend API adresini yerel ağ IP'niz ile güncellemelisiniz.

app/index.tsx (veya ilgili config dosyası) içerisindeki API_URL satırını düzenleyin:

JavaScript
// Yanlış (Mobilde çalışmaz):
// const API_URL = 'http://localhost:5001/api';

// Doğru (Bilgisayarınızın IPv4 adresi):
const API_URL = 'http://192.168.1.35:5001/api';
Not: Bilgisayarınızın IP adresini terminalde ipconfig (Windows) veya ifconfig (Mac/Linux) yazarak öğrenebilirsiniz.

4. Uygulamayı Başlatın
   npx expo start
   Terminalde bir QR kod belirecektir.

Android: Expo Go uygulamasını açıp QR kodu taratın.

iOS: Kamera uygulamasını açıp QR kodu taratın.

📂 Proje Yapısı
Plaintext
mobile/
├── app/ # Expo Router sayfaları (Screens)
│ ├── index.tsx # Ana giriş ve listeleme ekranı
│ └── \_layout.tsx # Navigasyon düzeni
├── components/ # Yeniden kullanılabilir UI bileşenleri
├── assets/ # Resimler, fontlar ve ikonlar
├── constants/ # Sabitler (Renkler, URL'ler vb.)
├── hooks/ # Custom React Hooks
└── package.json # Proje bağımlılıkları
🐛 Sorun Giderme (Troubleshooting)
Eğer "Network Error" veya "Timeout" hatası alıyorsanız:

Aynı Ağda Mısınız?: Telefonunuz ve bilgisayarınızın aynı Wi-Fi ağına bağlı olduğundan emin olun.

Güvenlik Duvarı (Firewall): Windows Güvenlik Duvarı'nın, Backend'in çalıştığı porta (örn: 5001) gelen bağlantılara izin verdiğinden emin olun.

IP Adresi: API_URL kısmına yazdığınız IP adresinin değişmediğini kontrol edin.

🔮 Gelecek Planları (Roadmap)
[ ] Uygulama üzerinden yeni varlık ekleme/düzenleme ekranları.

[ ] Varlık fiyat değişimleri için grafiksel gösterim (Charts).

[ ] Fiyat alarmları için Push Notification entegrasyonu.

[ ] Kullanıcı profil ayarları.
