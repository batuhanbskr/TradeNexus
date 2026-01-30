import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LineChart } from "react-native-chart-kit";
import {
  getCoinDetail,
  getCoinChart,
  ChartData,
} from "../../services/coinGeckoService";

const screenWidth = Dimensions.get("window").width;
const DARK_BG = "#0f1419";
const DARK_CARD = "#1a1f2e";
const DARK_TEXT = "#e0e0e0";
const ACCENT = "#00d4ff";
const GREEN = "#00ff41";
const RED = "#ff3333";

interface CoinDetail {
  id: string;
  name: string;
  symbol: string;
  image?: { large?: string };
  market_data?: {
    current_price?: { usd?: number };
    market_cap?: { usd?: number };
    total_volume?: { usd?: number };
    high_24h?: { usd?: number };
    low_24h?: { usd?: number };
    price_change_24h?: number;
    price_change_percentage_24h?: number;
    market_cap_change_percentage_24h?: number;
    ath?: { usd?: number };
    atl?: { usd?: number };
    circulating_supply?: number;
  };
  description?: { en?: string };
}

export default function CoinDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [coinDetail, setCoinDetail] = useState<CoinDetail | null>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartPeriod, setChartPeriod] = useState<"7" | "30" | "90" | "1">("7");

  const fetchData = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const [detail, chart] = await Promise.all([
        getCoinDetail(id as string),
        getCoinChart(id as string, chartPeriod),
      ]);
      setCoinDetail(detail as unknown as CoinDetail);
      setChartData(chart);
    } catch (err: any) {
      console.error("Detay yükleme hatası:", err);
      const errorMsg = err.response?.status === 401 || err.response?.status === 403
        ? "API kota aşıldı. Lütfen bir dakika sonra tekrar deneyin."
        : "Coin bilgileri yüklenemedi";
      Alert.alert("Hata", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, chartPeriod]);

  if (loading || !coinDetail || !chartData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={styles.loadingText}>Yükleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentPrice = coinDetail.market_data?.current_price?.usd || 0;
  const change24h = coinDetail.market_data?.price_change_percentage_24h || 0;
  const high24h = coinDetail.market_data?.high_24h?.usd || 0;
  const low24h = coinDetail.market_data?.low_24h?.usd || 0;
  const marketCap = coinDetail.market_data?.market_cap?.usd || 0;
  const volume24h = coinDetail.market_data?.total_volume?.usd || 0;
  const ath = coinDetail.market_data?.ath?.usd || 0;
  const atl = coinDetail.market_data?.atl?.usd || 0;

  // Grafik verileri hazırla
  const priceData = chartData.prices.slice(-20).map(([_, price]) => price);

  const chartConfig = {
    backgroundGradientFrom: DARK_CARD,
    backgroundGradientTo: DARK_CARD,
    color: () => ACCENT,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
  };

  const isPositive = change24h >= 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>{coinDetail.name}</Text>
          <Text style={styles.headerSymbol}>
            {coinDetail.symbol?.toUpperCase()}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Fiyat Kartı */}
        <View style={styles.priceCard}>
          <Text style={styles.largePrice}>${currentPrice.toFixed(2)}</Text>
          <View
            style={[
              styles.changeContainer,
              {
                backgroundColor: isPositive
                  ? "rgba(0, 255, 65, 0.1)"
                  : "rgba(255, 51, 51, 0.1)",
              },
            ]}
          >
            <Text
              style={[styles.changeText, { color: isPositive ? GREEN : RED }]}
            >
              {isPositive ? "▲" : "▼"} {Math.abs(change24h).toFixed(2)}% (24h)
            </Text>
          </View>
        </View>

        {/* Grafik */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Fiyat Grafiği</Text>
          <LineChart
            data={{
              labels: [],
              datasets: [{ data: priceData.length > 0 ? priceData : [0] }],
            }}
            width={screenWidth - 30}
            height={250}
            chartConfig={chartConfig}
            style={styles.chart}
            bezier
          />

          {/* Grafik Dönem Seçimi */}
          <View style={styles.periodContainer}>
            {(["7", "30", "90", "1"] as const).map((period) => (
              <TouchableOpacity
                key={period}
                style={[
                  styles.periodButton,
                  chartPeriod === period && styles.periodButtonActive,
                ]}
                onPress={() => setChartPeriod(period)}
              >
                <Text
                  style={[
                    styles.periodText,
                    chartPeriod === period && styles.periodTextActive,
                  ]}
                >
                  {period === "1" ? "24S" : `${period}G`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* İstatistikler */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>24 Saat Bilgisi</Text>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>En Yüksek:</Text>
            <Text style={styles.statValue}>${high24h.toFixed(2)}</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>En Düşük:</Text>
            <Text style={styles.statValue}>${low24h.toFixed(2)}</Text>
          </View>

          <View style={styles.statDivider} />

          <Text style={[styles.statsTitle, { marginTop: 15 }]}>
            Market Bilgisi
          </Text>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Pazar Değeri:</Text>
            <Text style={styles.statValue}>
              ${(marketCap / 1e9).toFixed(2)}B
            </Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>24h Hacim:</Text>
            <Text style={styles.statValue}>
              ${(volume24h / 1e9).toFixed(2)}B
            </Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>ATH:</Text>
            <Text style={styles.statValue}>${ath.toFixed(2)}</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>ATL:</Text>
            <Text style={styles.statValue}>${atl.toFixed(2)}</Text>
          </View>

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Dolaşımdaki Arz:</Text>
            <Text style={styles.statValue}>
              {(coinDetail.market_data?.circulating_supply || 0).toLocaleString(
                "en-US",
                {
                  maximumFractionDigits: 0,
                },
              )}
            </Text>
          </View>
        </View>

        {coinDetail.description?.en && (
          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionTitle}>Hakkında</Text>
            <Text style={styles.descriptionText} numberOfLines={4}>
              {coinDetail.description.en.replace(/<[^>]*>/g, "")}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_BG,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: DARK_CARD,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  backButton: {
    fontSize: 24,
    color: ACCENT,
    marginRight: 15,
    fontWeight: "bold",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: DARK_TEXT,
  },
  headerSymbol: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  content: {
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: DARK_TEXT,
  },
  priceCard: {
    backgroundColor: DARK_CARD,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: ACCENT,
  },
  largePrice: {
    fontSize: 32,
    fontWeight: "bold",
    color: DARK_TEXT,
    marginBottom: 10,
  },
  changeContainer: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  changeText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  chartContainer: {
    backgroundColor: DARK_CARD,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: DARK_TEXT,
    marginBottom: 15,
  },
  chart: {
    borderRadius: 8,
    marginVertical: 10,
  },
  periodContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 15,
  },
  periodButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#333",
  },
  periodButtonActive: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  periodText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#888",
  },
  periodTextActive: {
    color: "#000",
  },
  statsContainer: {
    backgroundColor: DARK_CARD,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: ACCENT,
    marginBottom: 12,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  statLabel: {
    fontSize: 14,
    color: "#888",
    fontWeight: "500",
  },
  statValue: {
    fontSize: 14,
    color: GREEN,
    fontWeight: "bold",
  },
  statDivider: {
    height: 1,
    backgroundColor: "#333",
    marginVertical: 10,
  },
  descriptionContainer: {
    backgroundColor: DARK_CARD,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: ACCENT,
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 13,
    color: DARK_TEXT,
    lineHeight: 20,
  },
});
