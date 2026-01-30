using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public record CreateAssetDto(string Symbol, decimal Quantity, decimal AverageCost, Guid AppUserId);
}
