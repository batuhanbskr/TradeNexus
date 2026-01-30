using Application.DTOs;
using Application.Interfaces.Reposirories;
using Application.Interfaces.Services;
using Domain.Entities;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace Application.Features.Assets.Queries
{
    public record GetUserAssetsQuery : IRequest<List<AssetDto>>;

    public class GetAssetsQueryHandler : IRequestHandler<GetUserAssetsQuery, List<AssetDto>>
    {
        private IAssetRepository _assetRepository;
        private ICurrentUserService _currentUserService;
        private readonly IPriceService _priceService;
        private readonly IDistributedCache _cache; // Redis servisi

        public GetAssetsQueryHandler(IAssetRepository assetRepository, ICurrentUserService currentUserService, IPriceService priceService, IDistributedCache cache)
        {
            _assetRepository = assetRepository;
            _currentUserService = currentUserService;
            _priceService = priceService;
            _cache = cache;
        }

        public async Task<List<AssetDto>> Handle(GetUserAssetsQuery request, CancellationToken cancellationToken)
        {
            var userId = _currentUserService.UserId;
            if (userId == null) throw new UnauthorizedAccessException();

            string cacheKey = $"user_assets_{userId}";

            // 1. ÖNCE REDIS'E BAK
            var cachedData = await _cache.GetStringAsync(cacheKey, cancellationToken);
            if (!string.IsNullOrEmpty(cachedData))
            {
                // Veri varsa Redis'ten döndür (Veritabanına gitme!) 🚀
                return JsonSerializer.Deserialize<List<AssetDto>>(cachedData);
            }

            var assets = await _assetRepository.GetAssetsByUserIdAsync(userId.Value);
            var assetDtos = new List<AssetDto>();

            foreach (var asset in assets)
            {
                var currentPrice = await _priceService.GetPriceAsync(asset.Symbol);

                var totalValue = asset.Quantity * currentPrice;
                var totalCost = asset.Quantity * asset.AverageCost;
                var profitLoss = totalValue - totalCost;

                assetDtos.Add(new AssetDto(
                    asset.Id,
                    asset.Symbol,
                    asset.Quantity,
                    asset.AverageCost,
                    currentPrice,
                    totalValue,
                    profitLoss
                ));
            }

            var options = new DistributedCacheEntryOptions()
            .SetAbsoluteExpiration(TimeSpan.FromMinutes(1));

            string serializedData = JsonSerializer.Serialize(assetDtos);
            await _cache.SetStringAsync(cacheKey, serializedData, options, cancellationToken);

            return assetDtos;
        }
    }
}
