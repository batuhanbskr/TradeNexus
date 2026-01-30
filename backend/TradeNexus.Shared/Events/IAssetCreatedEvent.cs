using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace TradeNexus.Shared.Events
{
    public interface IAssetCreatedEvent
    {
        Guid AssetId { get; }
        Guid UserId { get; }
        string Symbol { get; }
        decimal Quantity { get; }
        string Email { get; }
    }
}
