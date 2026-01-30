using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace TradeNexus.Shared.Events
{
    public interface IPriceAlarmTriggeredEvent
    {
        Guid AlarmId { get; }
        Guid UserId { get; }
        string Symbol { get; }
        decimal TargetPrice { get; }
        decimal CurrentPrice { get; } // Alarm çaldığında fiyat kaçtı?
        string Email { get; }   // Kime mail atacağız?
    }
}
