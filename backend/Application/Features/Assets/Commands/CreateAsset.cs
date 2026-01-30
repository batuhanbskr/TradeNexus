using Application.Interfaces.Reposirories;
using Application.Interfaces.Services;
using Domain.Entities;
using MassTransit;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Caching.Distributed;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TradeNexus.Shared.Events;

namespace Application.Features.Assets.Commands
{
    public record CreateAssetCommand(string Symbol, decimal Quantity, decimal AverageCost) : IRequest<Guid>;

    public class CreateAssetCommandHandler : IRequestHandler<CreateAssetCommand, Guid>
    {
        private readonly IPublishEndpoint _publishEndpoint; // Mesajı yayınlayan servis
        private readonly UserManager<AppUser> _userManager; // Email bulmak için
        private readonly IAssetRepository _assetRepository;
        private readonly ICurrentUserService _currentUserService;
        private readonly IDistributedCache _cache;

        public CreateAssetCommandHandler(IAssetRepository assetRepository, ICurrentUserService currentUserService, IPublishEndpoint publishEndpoint, UserManager<AppUser> userManager, IDistributedCache cache)
        {
            _assetRepository = assetRepository;
            _currentUserService = currentUserService;
            _publishEndpoint = publishEndpoint;
            _userManager = userManager;
            _cache = cache;
        }

        public async Task<Guid> Handle(CreateAssetCommand request, CancellationToken cancellationToken)
        {
            // 1. Kullanıcı ID kontrolü (Mevcut kod)
            var userId = _currentUserService.UserId;
            if (userId == null) throw new UnauthorizedAccessException();

            // 2. Kullanıcının Email adresini bul (YENİ)
            var user = await _userManager.FindByIdAsync(userId.Value.ToString());

            // 3. Varlığı oluştur ve kaydet (Mevcut kod)
            var asset = new UserAsset
            {
                Id = Guid.NewGuid(),
                AppUserId = userId.Value,
                Symbol = request.Symbol.ToUpper(),
                Quantity = request.Quantity,
                AverageCost = request.AverageCost
            };

            await _assetRepository.AddAsync(asset);

            // --- REDIS CACHE INVALIDATION (YENİ KISIM) ---
            // Kullanıcı yeni bir varlık ekledi, eski listesi artık bayat.
            // O kullanıcının cache'ini siliyoruz.
            string cacheKey = $"user_assets_{userId.Value}";
            await _cache.RemoveAsync(cacheKey, cancellationToken);

            // RABBITMQ MESAJINI FIRLAT! (YENİ)
            // Veritabanına kayıt başarılıysa mesajı gönderiyoruz.
            await _publishEndpoint.Publish<IAssetCreatedEvent>(
            new {
                AssetId = asset.Id,
                UserId = userId.Value,
                Symbol = asset.Symbol,
                Quantity = asset.Quantity,
                Email = user?.Email // User null ise boş gitmesin diye kontrol
            }, cancellationToken);

            return asset.Id;
        }
    }
}
