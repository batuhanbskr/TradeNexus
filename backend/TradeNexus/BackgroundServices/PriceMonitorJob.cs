using Application.Interfaces.Reposirories;
using Application.Interfaces.Services;
using Domain.Entities;
using MassTransit;
using Microsoft.AspNetCore.Identity;
using TradeNexus.Shared.Events;

namespace TradeNexus.BackgroundServices;

public class PriceMonitorJob : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<PriceMonitorJob> _logger;

    // BackgroundService Singleton'dır ama DbContext Scoped'dur.
    // Bu yüzden ServiceProvider alıp içeride scope oluşturacağız.
    public PriceMonitorJob(IServiceProvider serviceProvider, ILogger<PriceMonitorJob> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Fiyat İzleme Servisi Başladı...");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                // Scope oluştur (Her turda taze bir DbContext için)
                using (var scope = _serviceProvider.CreateScope())
                {
                    var alarmRepo = scope.ServiceProvider.GetRequiredService<IAlarmRepository>();
                    var priceService = scope.ServiceProvider.GetRequiredService<IPriceService>();
                    var publishEndpoint = scope.ServiceProvider.GetRequiredService<IPublishEndpoint>();
                    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();

                    // 1. Bekleyen alarmları getir
                    var pendingAlarms = await alarmRepo.GetPendingAlarmsAsync();

                    if (pendingAlarms.Any())
                    {
                        // 2. Sembolleri grupla (Örn: 10 kişi BTC alarmı kurduysa CoinGecko'ya 1 kere soralım)
                        var distinctSymbols = pendingAlarms.Select(a => a.Symbol).Distinct();

                        foreach (var symbol in distinctSymbols)
                        {
                            // Güncel fiyatı çek
                            var currentPrice = await priceService.GetPriceAsync(symbol);

                            if (currentPrice == 0) continue; // Fiyat çekilemediyse geç

                            // Bu sembolü bekleyen alarmları bul
                            var alarmsForSymbol = pendingAlarms.Where(a => a.Symbol == symbol);

                            foreach (var alarm in alarmsForSymbol)
                            {
                                // 3. Kontrol: Hedef fiyata ulaşıldı mı? (Örn: BTC >= 95000)
                                if (currentPrice >= alarm.TargetPrice)
                                {
                                    // Kullanıcıyı bul (Email için)
                                    var user = await userManager.FindByIdAsync(alarm.AppUserId.ToString());

                                    // 4. Alarmı Tetikle (RabbitMQ Mesajı)
                                    await publishEndpoint.Publish<IPriceAlarmTriggeredEvent>(new
                                    {
                                        AlarmId = alarm.Id,
                                        UserId = alarm.AppUserId,
                                        Symbol = alarm.Symbol,
                                        TargetPrice = alarm.TargetPrice,
                                        CurrentPrice = currentPrice,
                                        Email = user?.Email
                                    }, stoppingToken);

                                    // 5. Veritabanını Güncelle (Tetiklendi işaretle)
                                    alarm.IsTriggered = true;
                                    await alarmRepo.UpdateAsync(alarm);

                                    _logger.LogInformation($"ALARM TETİKLENDİ: {alarm.Symbol} - Hedef: {alarm.TargetPrice} - Güncel: {currentPrice}");
                                }
                            }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Fiyat izleme sırasında hata oluştu.");
            }

            // 6. Bekle (Örn: 1 dakika)
            // Test için 10 saniye yapabilirsin, production'da 60 saniye iyidir.
            await Task.Delay(TimeSpan.FromSeconds(60), stoppingToken);
        }
    }
}