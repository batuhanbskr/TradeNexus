using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class UserAsset
    {
        public Guid Id { get; set; }
        public string Symbol { get; set; } // Örn: BTC, THYAO, AAPL
        public decimal Quantity { get; set; }
        public decimal AverageCost { get; set; }
        public Guid AppUserId { get; set; }
        public AppUser AppUser { get; set; }
    }
}
