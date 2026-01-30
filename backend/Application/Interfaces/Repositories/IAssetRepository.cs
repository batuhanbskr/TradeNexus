using Application.DTOs;
using Domain.Entities;
using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Interfaces.Reposirories
{
    public interface IAssetRepository
    {
        Task<UserAsset> AddAsync(UserAsset userAsset);
        Task<List<UserAsset>> GetAssetsByUserIdAsync(Guid userId);
    }
}
