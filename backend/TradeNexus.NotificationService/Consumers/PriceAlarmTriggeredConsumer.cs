using MassTransit;
using TradeNexus.NotificationService.Services; // EmailService'i kullanabilmek için
using TradeNexus.Shared.Events;

namespace TradeNexus.NotificationService.Consumers;

public class PriceAlarmTriggeredConsumer : IConsumer<IPriceAlarmTriggeredEvent>
{
    private readonly ILogger<PriceAlarmTriggeredConsumer> _logger;
    private readonly EmailService _emailService; // 1. Servisi tanımlıyoruz

    // 2. Constructor'da servisi içeri alıyoruz (Dependency Injection)
    public PriceAlarmTriggeredConsumer(ILogger<PriceAlarmTriggeredConsumer> logger, EmailService emailService)
    {
        _logger = logger;
        _emailService = emailService;
    }

    public async Task Consume(ConsumeContext<IPriceAlarmTriggeredEvent> context)
    {
        var message = context.Message;

        _logger.LogInformation($"🚨 [MAIL GÖNDERİLİYOR] Alıcı: {message.Email} - Coin: {message.Symbol}");

        // 3. Mail İçeriği (HTML Tasarımı)
        var mailBody = $@"
            <div style='font-family: Helvetica, Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;'>
                <div style='background-color: #d9534f; padding: 20px; text-align: center;'>
                    <h1 style='color: white; margin: 0;'>🚨 Fiyat Alarmı!</h1>
                </div>
                <div style='padding: 20px;'>
                    <p style='font-size: 16px; color: #333;'>Merhaba,</p>
                    <p style='font-size: 16px; color: #333;'>Takip ettiğin <strong>{message.Symbol}</strong> beklediğin seviyeye ulaştı.</p>
                    
                    <div style='background-color: #f9f9f9; padding: 15px; border-left: 5px solid #d9534f; margin: 20px 0;'>
                        <p style='margin: 5px 0;'><strong>🎯 Hedef Fiyat:</strong> {message.TargetPrice:C2}</p>
                        <p style='margin: 5px 0;'><strong>📈 Güncel Fiyat:</strong> {message.CurrentPrice:C2}</p>
                    </div>

                    <a href='#' style='display: inline-block; background-color: #0275d8; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Uygulamaya Git</a>
                </div>
                <div style='background-color: #f1f1f1; padding: 10px; text-align: center; font-size: 12px; color: #777;'>
                    © 2026 TradeNexus. Otomatik bildirimdir.
                </div>
            </div>";

        // 4. Servisi kullanarak maili gönderiyoruz
        await _emailService.SendEmailAsync(
            toEmail: message.Email,
            subject: $"🚨 DİKKAT: {message.Symbol} Hedefi Vurdu!",
            body: mailBody
        );

        _logger.LogInformation("✅ Mail başarıyla gönderildi.");
    }
}