import axios from "axios";

const COINGECKO_API = "https://api.coingecko.com/api/v3";

// axios instance ile request limitleme ve header'lar
const axiosInstance = axios.create({
  baseURL: COINGECKO_API,
  timeout: 15000,
  headers: {
    "User-Agent": "TradeNexus-Mobile-App/1.0",
  },
});

// Cache yapısı: {key: {data, timestamp}}
const cache: { [key: string]: { data: any; timestamp: number } } = {};
const CACHE_TTL = 15 * 60 * 1000; // 15 dakika (uzun cache)

// Son API call zamanı (rate limiting için)
let lastApiCall = 0;
const MIN_REQUEST_INTERVAL = 300; // 300ms minimum request aralığı

// Delay uygula
const applyDelay = async (): Promise<void> => {
  const now = Date.now();
  const timeSinceLastCall = now - lastApiCall;

  if (timeSinceLastCall < MIN_REQUEST_INTERVAL) {
    const delay = MIN_REQUEST_INTERVAL - timeSinceLastCall;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  lastApiCall = Date.now();
};

// Cache'ten veri al veya null dön
const getFromCache = (key: string): any | null => {
  const cached = cache[key];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log(`✅ Cache hit: ${key}`);
    return cached.data;
  }
  if (cached) {
    delete cache[key];
  }
  return null;
};

// Cache'e veri koy
const setCache = (key: string, data: any): void => {
  cache[key] = { data, timestamp: Date.now() };
};

export interface CoinData {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  market_cap?: number;
  market_cap_rank?: number;
  fully_diluted_valuation?: number;
  total_volume?: number;
  high_24h?: number;
  low_24h?: number;
  price_change_24h?: number;
  price_change_percentage_24h?: number;
  market_cap_change_24h?: number;
  market_cap_change_percentage_24h?: number;
  circulating_supply?: number;
  total_supply?: number;
  max_supply?: number;
  ath?: number;
  atl?: number;
  ath_change_percentage?: number;
  atl_change_percentage?: number;
  ath_date?: string;
  atl_date?: string;
  last_updated?: string;
}

export interface ChartData {
  prices: [number, number][];
  market_caps?: [number, number][];
  volumes?: [number, number][];
}

// En popüler 50 kripto coinini getir (cache ile)
export const getPopularCoins = async (
  page: number = 1,
  perPage: number = 20,
): Promise<CoinData[]> => {
  const cacheKey = `popular_${page}_${perPage}`;

  // Cache'ten kontrol et
  const cached = getFromCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    await applyDelay();

    const response = await axiosInstance.get(`/coins/markets`, {
      params: {
        vs_currency: "usd",
        order: "market_cap_desc",
        per_page: perPage,
        page: page,
        sparkline: false,
      },
    });

    // Cache'e kaydet
    setCache(cacheKey, response.data);
    return response.data;
  } catch (error: any) {
    console.error("🔴 CoinGecko API Hatası (PopularCoins):", error.message);
    throw error;
  }
};

// Arama yaparak coin bul (cache ile, query'ye göre sıralanmış)
export const searchCoins = async (query: string): Promise<CoinData[]> => {
  try {
    if (!query.trim() || query.length < 2) {
      return [];
    }

    const queryLower = query.toLowerCase();
    const cacheKey = `search_${queryLower}`;

    // Cache'ten kontrol et
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    await applyDelay();

    // Search endpoint ile ara
    const response = await axiosInstance.get(`/search`, {
      params: {
        query: queryLower,
      },
    });

    if (!response.data.coins || response.data.coins.length === 0) {
      setCache(cacheKey, []);
      return [];
    }

    // Bulduğu coinlerin ID'lerini al ve query'ye göre sırala
    const sortedCoins = response.data.coins.sort((a: any, b: any) => {
      const aName = a.name.toLowerCase();
      const aSymbol = a.symbol.toLowerCase();
      const bName = b.name.toLowerCase();
      const bSymbol = b.symbol.toLowerCase();

      // Tam eşleşme puanı (symbol > name)
      const aExactSymbol = aSymbol === queryLower ? 100 : 0;
      const aExactName = aName === queryLower ? 90 : 0;
      const bExactSymbol = bSymbol === queryLower ? 100 : 0;
      const bExactName = bName === queryLower ? 90 : 0;

      // Başında başlayan (symbol > name)
      const aStartsSymbol = aSymbol.startsWith(queryLower) ? 50 : 0;
      const aStartsName = aName.startsWith(queryLower) ? 40 : 0;
      const bStartsSymbol = bSymbol.startsWith(queryLower) ? 50 : 0;
      const bStartsName = bName.startsWith(queryLower) ? 40 : 0;

      // İçinde geçen (symbol > name)
      const aIncludesSymbol = aSymbol.includes(queryLower) ? 20 : 0;
      const aIncludesName = aName.includes(queryLower) ? 10 : 0;
      const bIncludesSymbol = bSymbol.includes(queryLower) ? 20 : 0;
      const bIncludesName = bName.includes(queryLower) ? 10 : 0;

      const aScore = Math.max(
        aExactSymbol,
        aExactName,
        aStartsSymbol,
        aStartsName,
        aIncludesSymbol,
        aIncludesName,
      );
      const bScore = Math.max(
        bExactSymbol,
        bExactName,
        bStartsSymbol,
        bStartsName,
        bIncludesSymbol,
        bIncludesName,
      );

      return bScore - aScore;
    });

    // Sıralanan coinlerin ID'lerini al (top 10)
    const coinIds = sortedCoins
      .slice(0, 10)
      .map((coin: any) => coin.id)
      .join(",");

    await applyDelay();

    // Market verilerini getir (sıralama korunsun diye bu şekilde)
    const marketResponse = await axiosInstance.get(`/coins/markets`, {
      params: {
        vs_currency: "usd",
        ids: coinIds,
        order: "market_cap_desc",
        sparkline: false,
      },
    });

    // Market verilerini arama sıralamasına göre yeniden sırala
    const sortedResults = sortedCoins
      .slice(0, 10)
      .map((searchCoin: any) =>
        marketResponse.data.find(
          (marketCoin: CoinData) => marketCoin.id === searchCoin.id,
        ),
      )
      .filter((coin: CoinData | undefined) => coin !== undefined) as CoinData[];

    // Cache'e kaydet
    setCache(cacheKey, sortedResults);
    return sortedResults;
  } catch (error: any) {
    console.error("🔴 CoinGecko API Hatası (Search):", error.message);
    return [];
  }
};

// Belirli bir coin'in detayını getir
export const getCoinDetail = async (coinId: string): Promise<CoinData> => {
  try {
    const cacheKey = `detail_${coinId}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    await applyDelay();

    const response = await axiosInstance.get(`/coins/${coinId}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false,
      },
    });

    setCache(cacheKey, response.data);
    return response.data;
  } catch (error: any) {
    console.error(
      "🔴 CoinGecko API Hatası (Detail):",
      error.message,
      error.response?.status,
    );

    // 401 hatası veya diğer hatalar durumunda fallback: markets endpoint'ten veriyi al
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.log("Pro endpoint erişilemedi, fallback yapılıyor...");
      try {
        await applyDelay();

        const fallbackResponse = await axiosInstance.get(`/coins/markets`, {
          params: {
            vs_currency: "usd",
            ids: coinId,
            order: "market_cap_desc",
            sparkline: false,
          },
        });

        if (fallbackResponse.data && fallbackResponse.data.length > 0) {
          setCache(`detail_${coinId}`, fallbackResponse.data[0]);
          return fallbackResponse.data[0];
        }
      } catch (fallbackError) {
        console.error("Fallback da başarısız:", fallbackError);
      }
    }

    throw error;
  }
};

// Coin'in tarihsel verilerini getir (grafik için)
export const getCoinChart = async (
  coinId: string,
  days: "7" | "30" | "90" | "1" = "7",
): Promise<ChartData> => {
  try {
    const cacheKey = `chart_${coinId}_${days}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    await applyDelay();

    const response = await axiosInstance.get(`/coins/${coinId}/market_chart`, {
      params: {
        vs_currency: "usd",
        days: days,
      },
    });

    setCache(cacheKey, response.data);
    return response.data;
  } catch (error: any) {
    const cacheKey = `chart_${coinId}_${days}`;
    console.error(
      "🔴 CoinGecko API Hatası (Chart):",
      error.message,
      error.response?.status,
    );

    // 401/403 hatası veya timeout durumunda mock data dön
    if (
      error.response?.status === 401 ||
      error.response?.status === 403 ||
      error.code === "ECONNABORTED"
    ) {
      console.log("⚠️ Chart verisi alınamadı, mock data kullanılıyor...");

      // Mock chart data oluştur (basit trend)
      const dataPoints =
        days === "7" ? 7 : days === "30" ? 30 : days === "90" ? 90 : 1;
      const basePrice = Math.random() * 50000 + 1000;
      const prices: [number, number][] = [];
      const now = Date.now();

      for (let i = 0; i < dataPoints; i++) {
        const timestamp =
          now -
          (dataPoints - i) *
            (days === "7" ? 3600000 : days === "30" ? 86400000 : 86400000);
        const variance = (Math.random() - 0.5) * 0.1; // ±5% volatilite
        const price = basePrice * (1 + variance + (i / dataPoints) * 0.3);
        prices.push([timestamp, Math.round(price * 100) / 100]);
      }

      const mockData = { prices };
      setCache(cacheKey, mockData);
      return mockData;
    }

    throw error;
  }
};

// Sembol'den coin ID'sini bul (örn: "BTC" -> "bitcoin")
export const getCoinIdBySymbol = async (symbol: string): Promise<string> => {
  try {
    const cacheKey = `id_${symbol.toLowerCase()}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    await applyDelay();

    const response = await axiosInstance.get(`/coins/list`);
    const coin = response.data.find(
      (c: any) => c.symbol.toUpperCase() === symbol.toUpperCase(),
    );
    if (!coin) throw new Error(`Coin bulunamadı: ${symbol}`);

    setCache(cacheKey, coin.id);
    return coin.id;
  } catch (error: any) {
    console.error("🔴 CoinGecko API Hatası (ID Lookup):", error.message);
    throw error;
  }
};

// Bir liste coin için fiyat bilgilerini getir
export const getCoinsPrice = async (
  coinIds: string[],
  currency: string = "usd",
): Promise<{ [key: string]: { usd: number } }> => {
  try {
    const cacheKey = `price_${coinIds.join("_")}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    await applyDelay();

    const response = await axiosInstance.get(`/simple/price`, {
      params: {
        ids: coinIds.join(","),
        vs_currencies: currency,
      },
    });

    setCache(cacheKey, response.data);
    return response.data;
  } catch (error: any) {
    console.error("🔴 CoinGecko API Hatası (Price):", error.message);
    throw error;
  }
};
