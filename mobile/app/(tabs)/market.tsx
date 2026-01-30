import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  TextInput,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import {
  getPopularCoins,
  searchCoins,
  CoinData,
} from "../../services/coinGeckoService";

const DARK_BG = "#0f1419";
const DARK_CARD = "#1a1f2e";
const DARK_TEXT = "#e0e0e0";
const ACCENT = "#00d4ff";
const GREEN = "#00ff41";
const RED = "#ff3333";

export default function MarketScreen() {
  const router = useRouter();
  const [coins, setCoins] = useState<CoinData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const paginationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastFetchTimeRef = useRef<number>(0);

  const fetchCoins = async (pageNum: number = 1) => {
    // İlk sayfa için throttling uygula
    if (pageNum > 1) {
      const now = Date.now();
      const timeSinceLastFetch = now - lastFetchTimeRef.current;

      // En az 2 saniye ara
      if (timeSinceLastFetch < 2000) {
        console.log("Çok hızlı istek, throttled");
        return;
      }
    }

    try {
      setError(null);
      if (pageNum === 1) {
        setLoading(true);
      }

      lastFetchTimeRef.current = Date.now();
      const data = await getPopularCoins(pageNum, 20);
      setCoins(pageNum === 1 ? data : [...coins, ...data]);
      setPage(pageNum);
    } catch (err: any) {
      console.error("Market yükleme hatası:", err);
      if (err.response?.status === 429) {
        setError("🔄 Çok fazla istek yapıldı. 1 dakika beklemeyi deneyiniz.");
      } else {
        setError("Veriler yüklenemedi");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    // Önceki timeout'u temizle
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!query.trim()) {
      setIsSearching(false);
      setError(null);
      fetchCoins(1);
      return;
    }

    // 500ms debounce
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setIsSearching(true);
        setError(null);
        const results = await searchCoins(query);
        if (results.length === 0) {
          setError("Kripto bulunamadı");
        } else {
          setError(null);
        }
        setCoins(results);
      } catch (err) {
        console.error("Arama hatası:", err);
        setError("Arama başarısız");
      } finally {
        setIsSearching(false);
      }
    }, 500) as unknown as NodeJS.Timeout;
  };

  useEffect(() => {
    fetchCoins(1);
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      if (paginationTimeoutRef.current) {
        clearTimeout(paginationTimeoutRef.current);
      }
    };
  }, []);

  const renderCoinItem = ({ item }: { item: CoinData }) => {
    const change = item.price_change_percentage_24h || 0;
    const isPositive = change >= 0;

    return (
      <TouchableOpacity
        style={styles.coinCard}
        onPress={() =>
          router.push({
            pathname: "/crypto/[id]",
            params: { id: item.id },
          })
        }
      >
        <View style={styles.coinInfo}>
          <Image source={{ uri: item.image }} style={styles.coinImage} />
          <View style={styles.coinDetails}>
            <Text style={styles.coinName}>{item.name}</Text>
            <Text style={styles.coinSymbol}>{item.symbol.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.priceInfo}>
          <Text style={styles.price}>
            ${item.current_price?.toFixed(2) || "0.00"}
          </Text>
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
              {isPositive ? "+" : ""}
              {change.toFixed(2)}%
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const emptyComponent = (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Kripto bulunamadı</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pazar</Text>
        <Text style={styles.headerSubtitle}>Kripto Borsası</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Bitcoin, Ethereum ara..."
          placeholderTextColor="#666"
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading && coins.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={styles.loadingText}>Kripto verileri yükleniyor...</Text>
        </View>
      ) : (
        <FlatList
          data={coins}
          keyExtractor={(item) => item.id}
          renderItem={renderCoinItem}
          ListEmptyComponent={emptyComponent}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                handleSearch(searchQuery);
              }}
              tintColor={ACCENT}
            />
          }
          onEndReached={() => {
            if (!isSearching && !loading && !paginationTimeoutRef.current) {
              // Çok hızlı paginate etmeyi engelle
              paginationTimeoutRef.current = setTimeout(() => {
                paginationTimeoutRef.current = null;
                fetchCoins(page + 1);
              }, 500) as unknown as NodeJS.Timeout;
            }
          }}
          onEndReachedThreshold={0.5}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_BG,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: DARK_CARD,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: ACCENT,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#888",
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  searchInput: {
    backgroundColor: DARK_CARD,
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
    color: DARK_TEXT,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  coinCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: DARK_CARD,
    marginVertical: 6,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: ACCENT,
  },
  coinInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  coinImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  coinDetails: {
    flex: 1,
  },
  coinName: {
    fontSize: 15,
    fontWeight: "600",
    color: DARK_TEXT,
  },
  coinSymbol: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  priceInfo: {
    alignItems: "flex-end",
  },
  price: {
    fontSize: 14,
    fontWeight: "bold",
    color: DARK_TEXT,
    marginBottom: 4,
  },
  changeContainer: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  changeText: {
    fontSize: 12,
    fontWeight: "bold",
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
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
  errorBox: {
    marginHorizontal: 15,
    marginTop: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "rgba(255, 51, 51, 0.1)",
    borderLeftWidth: 3,
    borderLeftColor: "#ff3333",
    borderRadius: 6,
  },
  errorText: {
    color: "#ff3333",
    fontSize: 13,
    fontWeight: "500",
  },
});
