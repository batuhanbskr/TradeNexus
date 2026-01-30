using MassTransit;
using Serilog;
using TradeNexus.NotificationService;
using TradeNexus.NotificationService.Consumers;
using TradeNexus.NotificationService.Services;

var builder = Host.CreateApplicationBuilder(args);

Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .WriteTo.Seq("http://seq:5341")
    .CreateLogger();

builder.Logging.ClearProviders();
builder.Logging.AddSerilog();

// MassTransit Ayarlarý
builder.Services.AddMassTransit(x =>
{
    // 1. Consumer'larý Tanýt
    x.AddConsumer<AssetCreatedConsumer>();
    x.AddConsumer<PriceAlarmTriggeredConsumer>();
    builder.Services.AddTransient<EmailService>();

    builder.Services.AddHostedService<Worker>();

    // 2. RabbitMQ Baðlantýsý
    x.UsingRabbitMq((context, cfg) =>
    {
        var rabbitMqHost = builder.Configuration["MassTransit:RabbitMq:Host"] ?? "localhost";

        cfg.Host(rabbitMqHost, "/", h =>
        {
            h.Username("guest");
            h.Password("guest");
        });

        // 3. Kuyruk Tanýmlarý (Endpoint'ler)

        // Varlýk Eklendiðinde Mesaj Gelirse Buraya:
        cfg.ReceiveEndpoint("asset-created-queue", e =>
        {
            e.ConfigureConsumer<AssetCreatedConsumer>(context);
        });

        // DÝKKAT: Alarm Tetiklendiðinde Mesaj Gelirse Buraya:
        cfg.ReceiveEndpoint("alarm-notification-queue", e =>
        {
            e.ConfigureConsumer<PriceAlarmTriggeredConsumer>(context);
        });
    });
});

// Varsayýlan Worker servisini ekle (Arka planda çalýþmasý için)
builder.Services.AddHostedService<Worker>();

var host = builder.Build();
host.Run();