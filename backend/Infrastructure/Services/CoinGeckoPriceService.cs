using System.Net.Http.Json; // Bu namespace gerekli
using Application.Interfaces.Services;

namespace Infrastructure.Services;

public class CoinGeckoPriceService : IPriceService
{
    private readonly HttpClient _httpClient;

    public CoinGeckoPriceService(HttpClient httpClient)
    {
        _httpClient = httpClient;

        _httpClient.DefaultRequestHeaders.Add("User-Agent", "TradeNexus/1.0");
    }

    public async Task<decimal> GetPriceAsync(string symbol)
    {
        var coinId = GetCoinId(symbol);
        if (string.IsNullOrEmpty(coinId)) return 0;

        // Örnek URL: https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd
        var response = await _httpClient.GetFromJsonAsync<Dictionary<string, Dictionary<string, decimal>>>(
            $"https://api.coingecko.com/api/v3/simple/price?ids={coinId}&vs_currencies=usd");

        if (response != null && response.ContainsKey(coinId))
        {
            return response[coinId]["usd"];
        }

        return 0;
    }

    private string GetCoinId(string symbol)
    {
        return symbol.ToUpper() switch
        {
            "BTC" => "bitcoin",
            "ETH" => "ethereum",
            "SOL" => "solana",
            "AVAX" => "avalanche-2",
            "DOGE" => "dogecoin",
            _ => ""
        };
    }
}