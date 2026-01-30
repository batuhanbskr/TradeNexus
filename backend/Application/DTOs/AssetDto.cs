using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.DTOs
{
    public record AssetDto(
        Guid Id,
        string Symbol,
        decimal Quantity,
        decimal AverageCost,
        decimal CurrentPrice,
        decimal TotalValue,   
        decimal ProfitLoss    
    );
}
