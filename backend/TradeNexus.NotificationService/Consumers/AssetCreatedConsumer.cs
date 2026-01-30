using MassTransit;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using TradeNexus.Shared.Events;

namespace TradeNexus.NotificationService.Consumers
{
    public class AssetCreatedConsumer : IConsumer<IAssetCreatedEvent>
    {
        private readonly ILogger<AssetCreatedConsumer> _logger;

        public AssetCreatedConsumer(ILogger<AssetCreatedConsumer> logger)
        {
            _logger = logger;
        }

        public Task Consume(ConsumeContext<IAssetCreatedEvent> context)
        {
            // Mesajın içeriği context.Message içinde
            var message = context.Message;

            // Konsola (Log'a) basıyoruz. İleride buraya Mail atma kodu gelecek.
            _logger.LogInformation($"[BİLDİRİM] Yeni Varlık Eklendi! Kullanıcı: {message.Email}, Sembol: {message.Symbol}, Miktar: {message.Quantity}");

            return Task.CompletedTask;
        }
    }
}
