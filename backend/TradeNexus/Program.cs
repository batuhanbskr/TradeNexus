using Application.Interfaces.Services;
using Application.Validators.Auth;
using Domain.Entities;
using FluentValidation;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using FluentValidation.AspNetCore;
using Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using TradeNexus.Services;
using Application.Interfaces.Reposirories;
using Infrastructure.Persistence.Repositories;
using Microsoft.OpenApi.Models;
using MassTransit;
using TradeNexus.BackgroundServices;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .WriteTo.Seq("http://seq:5341")
    .CreateLogger();

builder.Host.UseSerilog();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "TradeNexus API", Version = "v1" });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "JWT Authorization header using the Bearer scheme."
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] {}
        }
    });
});
// Add services to the container.

builder.Services.AddMassTransit(x =>
{
    // Varsayılan olarak RabbitMQ kullan
    x.UsingRabbitMq((context, cfg) =>
    {
        // Docker'daki RabbitMQ adresi
        // YENİSİ: Ayarlardan oku, bulamazsan (localde çalışıyorsan) "localhost" kullan.
        var rabbitMqHost = builder.Configuration["MassTransit:RabbitMq:Host"] ?? "localhost";

        cfg.Host(rabbitMqHost, "/", h =>
        {
            h.Username("guest");
            h.Password("guest");
        });
    });
});

builder.Services.AddStackExchangeRedisCache(options =>
{
    // Docker içindeki servis adı "redis" olduğu için buraya redis yazıyoruz.
    // abortConnect=false: Bağlanamazsa hemen patlama, tekrar dene demektir.
    options.Configuration = "tradenexus-redis:6379,abortConnect=false,connectTimeout=10000";
    options.InstanceName = "TradeNexus_";
});

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

builder.Services.AddIdentityCore<AppUser>()
    .AddEntityFrameworkStores<AppDbContext>();

builder.Services.AddIdentityCore<AppUser>(options =>
{
    // Kullanıcı adı (UserName) için izin verilen karakterleri genişletiyoruz
    options.User.AllowedUserNameCharacters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-._@+";
    options.User.RequireUniqueEmail = true;
    options.User.RequireUniqueEmail = true;
    options.User.AllowedUserNameCharacters = null;

    // Şifre kuralları (Zaten sendeki mevcut kurallar)
    options.Password.RequireDigit = true;
    options.Password.RequiredLength = 6;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = true;
    options.Password.RequireLowercase = true;
})
.AddEntityFrameworkStores<AppDbContext>();

builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();
builder.Services.AddScoped<IAssetRepository, AssetRepository>();
builder.Services.AddScoped<IAlarmRepository, AlarmRepository>();
builder.Services.AddHttpClient<IPriceService, CoinGeckoPriceService>();

builder.Services.AddHttpContextAccessor(); // HttpContext'e erişim için şart

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["JwtSettings:Secret"]!)),
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["JwtSettings:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["JwtSettings:Audience"]
        };
    });

// Fluent Validation Kayd�
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<RegisterValidator>();

builder.Services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssembly(typeof(Application.DTOs.Auth.RegisterDto).Assembly);
});

builder.Services.AddHostedService<PriceMonitorJob>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

// --- DOCKER İÇİN OTOMATİK MIGRATION BAŞLANGICI ---
// Uygulama ayağa kalkarken veritabanı yoksa oluşturur, varsa eksik tabloları ekler.
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<Infrastructure.Persistence.AppDbContext>();

        // Bu komut "Update-Database" işlemini kod ile yapar
        context.Database.Migrate();

        Console.WriteLine("✅ Veritabanı başarıyla güncellendi (Migrate).");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"❌ Veritabanı güncellenirken hata oluştu: {ex.Message}");
    }
}
// --- DOCKER İÇİN OTOMATİK MIGRATION BİTİŞİ ---

app.Run();
