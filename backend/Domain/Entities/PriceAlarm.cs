using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Domain.Entities
{
    public class PriceAlarm
    {
        public Guid Id { get; set; }
        public Guid AppUserId { get; set; } // Hangi kullanıcı?
        public string Symbol { get; set; }  // Hangi coin? (BTC)
        public decimal TargetPrice { get; set; } // Hangi fiyatta uyarılsın?
        public bool IsTriggered { get; set; } // Alarm çaldı mı? (Çaldıysa bir daha çalmasın)
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
