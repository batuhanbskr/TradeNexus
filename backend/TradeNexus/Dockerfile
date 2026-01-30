FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Proje dosyalarını kopyala (Dependency sırasına göre)
COPY ["TradeNexus/TradeNexus.csproj", "TradeNexus/"]
COPY ["Domain/Domain.csproj", "Domain/"]
COPY ["Application/Application.csproj", "Application/"]
COPY ["Infrastructure/Infrastructure.csproj", "Infrastructure/"]
COPY ["TradeNexus.Shared/TradeNexus.Shared.csproj", "TradeNexus.Shared/"]

# Paketleri yükle (Restore)
RUN dotnet restore "TradeNexus/TradeNexus.csproj"

# Tüm kodları kopyala
COPY . .
WORKDIR "/src/TradeNexus"

# Derle ve Yayınla (Publish)
RUN dotnet publish "TradeNexus.csproj" -c Release -o /app/publish

# 2. Aşama: Runtime (Çalıştırma)
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "TradeNexus.dll"]