# 1. Aşama: Build
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Proje dosyalarını kopyala
COPY ["TradeNexus.NotificationService/TradeNexus.NotificationService.csproj", "TradeNexus.NotificationService/"]
COPY ["TradeNexus.Shared/TradeNexus.Shared.csproj", "TradeNexus.Shared/"]

# Paketleri yükle
RUN dotnet restore "TradeNexus.NotificationService/TradeNexus.NotificationService.csproj"

# Tüm kodları kopyala
COPY . .
WORKDIR "/src/TradeNexus.NotificationService"

# Derle ve Yayınla
RUN dotnet publish "TradeNexus.NotificationService.csproj" -c Release -o /app/publish

# 2. Aşama: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "TradeNexus.NotificationService.dll"]