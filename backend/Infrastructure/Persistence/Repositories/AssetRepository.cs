using Application.Interfaces.Reposirories;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Persistence.Repositories
{
    public class AssetRepository : IAssetRepository
    {
        private readonly AppDbContext _appDbContext;

        public AssetRepository(AppDbContext appDbContext)
        {
            _appDbContext = appDbContext;
        }

        public async Task<UserAsset> AddAsync(UserAsset asset)
        {
            await _appDbContext.Assets.AddAsync(asset);

            await _appDbContext.SaveChangesAsync();

            return asset;
        }

        public async Task<List<UserAsset>> GetAssetsByUserIdAsync(Guid userId)
        {
            return await _appDbContext.Assets
                .Where(x => x.AppUserId == userId)
                .OrderByDescending(x => x.Quantity)
                .ToListAsync();
        }
    }
}
