using Application.Features.Assets.Commands;
using Application.Interfaces.Reposirories;
using Application.Interfaces.Services;
using Domain.Entities;
using MassTransit;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Caching.Distributed;
using Moq; // Dublör kütüphanemiz
using System;
using System.Threading;
using System.Threading.Tasks;
using TradeNexus.Shared.Events;
using Xunit; // Test çatımız

namespace TradeNexus.Tests
{
    public class CreateAssetCommandHandlerTests
    {
        // Önce kullanacağımız tüm Dublörleri (Mock) tanımlıyoruz
        private readonly Mock<IAssetRepository> _mockAssetRepository;
        private readonly Mock<ICurrentUserService> _mockCurrentUserService;
        private readonly Mock<IPublishEndpoint> _mockPublishEndpoint;
        private readonly Mock<UserManager<AppUser>> _mockUserManager;
        private readonly Mock<IDistributedCache> _mockCache;

        public CreateAssetCommandHandlerTests()
        {
            // Her testten önce bu dublörleri sıfırdan yaratıyoruz
            _mockAssetRepository = new Mock<IAssetRepository>();
            _mockCurrentUserService = new Mock<ICurrentUserService>();
            _mockPublishEndpoint = new Mock<IPublishEndpoint>();
            _mockCache = new Mock<IDistributedCache>();

            // UserManager biraz gıcık bir sınıftır, onu mocklamak için şu kalıp gerekir:
            var store = new Mock<IUserStore<AppUser>>();
            _mockUserManager = new Mock<UserManager<AppUser>>(store.Object, null, null, null, null, null, null, null, null);
        }

        [Fact] // Bu bir testtir etiketi
        public async Task Handle_ShouldThrowUnauthorizedAccessException_WhenUserIdIsNull()
        {
            // 1. ARRANGE (Hazırlık)
            // Senaryo: Kullanıcı servisi "UserId yok (null)" desin.
            _mockCurrentUserService.Setup(x => x.UserId).Returns((Guid?)null);

            // Handler'ı, elimizdeki dublörlerle oluşturuyoruz
            var handler = new CreateAssetCommandHandler(
                _mockAssetRepository.Object,
                _mockCurrentUserService.Object,
                _mockPublishEndpoint.Object,
                _mockUserManager.Object,
                _mockCache.Object
            );

            // Komut nesnemiz (İçindeki verilerin önemi yok, çünkü login kontrolünde patlayacak)
            var command = new CreateAssetCommand("BTC", 1, 50000);

            // 2. & 3. ACT & ASSERT (Eylem ve Doğrulama)
            // Beklentimiz: Bu kodu çalıştırınca "UnauthorizedAccessException" fırlatması lazım.
            await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
                handler.Handle(command, CancellationToken.None));
        }

        [Fact]
        public async Task Handle_ShouldCreateAsset_PublishEvent_And_RemoveCache_WhenValidRequest()
        {
            // 1. ARRANGE (Hazırlık)
            var userId = Guid.NewGuid();
            var userEmail = "test@tradenexus.com";

            // Dublörlere Roller:
            // "UserId sorulursa bu GUID'i dön"
            _mockCurrentUserService.Setup(x => x.UserId).Returns(userId);

            // "Kullanıcıyı bulman istenirse, sahte bir kullanıcı dön"
            _mockUserManager.Setup(x => x.FindByIdAsync(It.IsAny<string>()))
                .ReturnsAsync(new AppUser { Email = userEmail, UserName = "testuser" });

            var handler = new CreateAssetCommandHandler(
                _mockAssetRepository.Object,
                _mockCurrentUserService.Object,
                _mockPublishEndpoint.Object,
                _mockUserManager.Object,
                _mockCache.Object
            );

            var command = new CreateAssetCommand("ETH", 2.5m, 3000);

            // 2. ACT (Eylem)
            var result = await handler.Handle(command, CancellationToken.None);

            // 3. ASSERT (Doğrulama)

            // A) Geriye bir Guid (Asset ID) döndü mü?
            Assert.NotEqual(Guid.Empty, result);

            // B) Veritabanına kayıt atıldı mı? (Repository.AddAsync 1 kere çağrıldı mı?)
            _mockAssetRepository.Verify(x => x.AddAsync(It.IsAny<UserAsset>()), Times.Once);

            // C) Cache temizlendi mi? (Cache.RemoveAsync 1 kere çağrıldı mı?)
            _mockCache.Verify(x => x.RemoveAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Once);

            // D) RabbitMQ'ya mesaj gitti mi? (Publish 1 kere çağrıldı mı?)
            _mockPublishEndpoint.Verify(x => x.Publish<IAssetCreatedEvent>(It.IsAny<object>(), It.IsAny<CancellationToken>()), Times.Once);
        }
    }
}