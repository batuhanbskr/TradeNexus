TradeNexus Backend

TradeNexus Backend, finansal varlık yönetimi ve portföy takibi için tasarlanmış; ölçeklenebilir, dağıtık ve modern yazılım prensiplerine (Clean Architecture, CQRS) sadık kalınarak geliştirilmiş bir .NET ekosistemidir.

Bu proje, yüksek trafikli senaryolara hazırlıklı olmak amacıyla Microservices mimarisine geçişe uygun modüler bir yapıda kurgulanmış olup, asenkron haberleşme ve dağıtık önbellekleme teknolojilerini kullanır.

🏗️ Mimari ve Tasarım Prensipleri
Proje, endüstri standardı olan Clean Architecture prensipleri üzerine inşa edilmiştir.

CQRS (Command Query Responsibility Segregation): Okuma ve yazma işlemleri mantıksal olarak ayrılmıştır. MediatR kütüphanesi ile Request/Response döngüsü yönetilir.

Event-Driven Architecture: Servisler arası bağımlılığı azaltmak için asenkron mesajlaşma kullanılır. Bir varlık eklendiğinde, RabbitMQ üzerinden bir Event fırlatılır ve ilgili tüketiciler (Consumers) tetiklenir.

Repository Pattern: Veri erişim katmanı soyutlanmıştır.

Distributed Caching: Sık erişilen veriler (Varlık listeleri vb.) performans için Redis üzerinde tutulur.

🛠️ Teknoloji Yığını (Tech Stack)
Core Framework: .NET 9 / ASP.NET Core Web API

Veritabanı: PostgreSQL (Entity Framework Core - Code First)

Message Broker: RabbitMQ (MassTransit)

Distributed Cache: Redis (StackExchange.Redis)

Logging & Monitoring: Serilog & Seq (Merkezi Loglama)

Background Jobs: .NET Worker Services (Notification Service)

Containerization: Docker & Docker Compose

Validation: FluentValidation

Auth: JWT (JSON Web Tokens)

🧩 Proje Modülleri
1. TradeNexus.API
Sistemin dışarıya açılan kapısıdır. RESTful endpoint'leri barındırır, kimlik doğrulama işlemlerini yapar ve CQRS komutlarını işler.

2. TradeNexus.NotificationService (Worker)
Arka planda çalışan bağımsız servistir.

RabbitMQ kuyruklarını dinler.

AssetCreatedEvent gibi olaylar gerçekleştiğinde kullanıcıya bildirim (Email simülasyonu) gönderir.

Periyodik olarak (Timer) varlık fiyatlarını kontrol eder.

3. TradeNexus.Domain & Application
İş kurallarının, varlıkların (Entities) ve Use-Case'lerin bulunduğu çekirdek katmanlardır.

🚀 Kurulum ve Çalıştırma
Proje, Docker odaklı geliştirilmiştir. Tek bir komutla veritabanı, kuyruk, cache, log sunucusu ve uygulamaları ayağa kaldırabilirsiniz.

Gereksinimler
Docker Desktop (Windows/Mac/Linux)

.NET 8 SDK (Geliştirme yapılacaksa)

Adım Adım Çalıştırma
Repoyu Klonlayın:

git clone https://github.com/kullaniciadi/TradeNexus.git
cd TradeNexus/backend

Docker ile Ayağa Kaldırın: Terminali backend klasöründe açın ve şu komutu çalıştırın:

docker compose up --build -d

Servisleri Kontrol Edin: Docker Desktop üzerinde aşağıdaki konteynerlerin Running 
(Yeşil) durumda olduğunu teyit edin:

tradenexus-api

tradenexus-worker

tradenexus-db (PostgreSQL)

tradenexus-redis

tradenexus-rabbitmq

tradenexus-seq

🌐 Erişim Adresleri
Swagger (API Dokümantasyonu): http://localhost:5001/swagger

Seq (Log Paneli): http://localhost:5341

RabbitMQ Management: http://localhost:15672 (User: guest, Pass: guest)

⚙️ Önemli Konfigürasyon Notları
Redis Bağlantısı
Docker ortamında servisler arası iletişimde localhost yerine servis isimleri kullanılır. appsettings.json ayarı şu şekildedir:

JSON
"ConnectionStrings": {
  "Redis": "redis:6379,abortConnect=false,connectTimeout=10000"
}
Not: abortConnect=false parametresi, Redis konteyneri geç açılsa bile API'nin çökmesini engeller.

Seq (Loglama)
Tüm sistem logları merkezi olarak Seq üzerinde toplanır. API veya Worker servisinde bir hata oluştuğunda Docker logları arasında kaybolmak yerine http://localhost:5341 adresinden detaylı analiz yapılabilir.

🧪 Test
Sistemin çalıştığını doğrulamak için:

Swagger üzerinden /api/Auth/login ile token alın.

/api/Assets endpoint'ine POST isteği atarak yeni bir varlık ekleyin.

Seq paneline gidip "Asset Created Event published" logunu görün.

Worker servis loglarında "Notification sent for asset..." mesajını teyit edin.