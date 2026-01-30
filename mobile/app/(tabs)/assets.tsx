import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useLocalSearchParams } from "expo-router";

const API_URL = "http://192.168.1.172:5001/api";
const DARK_BG = "#0f1419";
const DARK_CARD = "#1a1f2e";
const DARK_TEXT = "#e0e0e0";
const ACCENT = "#00d4ff";
const GREEN = "#00ff41";
const RED = "#ff3333";

interface Asset {
  id: string;
  symbol: string;
  quantity: number;
  currentPrice: number;
  totalValue: number;
  averageCost?: number;
}

export default function AssetsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string>("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [averageCost, setAverageCost] = useState("");
  const [addingAsset, setAddingAsset] = useState(false);

  useEffect(() => {
    const loadToken = async () => {
      try {
        let authToken = "";
        if (params.token) {
          authToken = params.token as string;
        } else {
          authToken = (await AsyncStorage.getItem("authToken")) || "";
        }
        if (authToken) {
          setToken(authToken);
          fetchAssets(authToken);
        } else {
          router.push("../login");
        }
      } catch (err) {
        console.error("Token yükleme hatası:", err);
        router.push("../login");
      }
    };
    loadToken();
  }, [params.token, router]);

  const fetchAssets = async (authToken: string) => {
    if (!authToken) {
      setError("Kimlik doğrulama başarısız");
      return;
    }
    try {
      setError(null);
      const response = await axios.get(`${API_URL}/assets`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      });
      if (Array.isArray(response.data)) {
        setAssets(response.data);
      } else {
        setAssets([]);
      }
    } catch (err: any) {
      console.error("Asset Yükleme Hatası:", err.response?.data || err.message);
      setError(
        err.response?.data?.message || "Varlıklar yüklenemedi. Lütfen tekrar deneyin."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAddAsset = async () => {
    if (!symbol.trim() || !quantity || !averageCost) {
      Alert.alert("Hata", "Lütfen tüm alanları doldurun.");
      return;
    }
    if (symbol.trim().length > 10) {
      Alert.alert("Hata", "Sembol 10 karakteri geçemez.");
      return;
    }
    const qty = parseFloat(quantity);
    const cost = parseFloat(averageCost);
    if (qty <= 0 || cost <= 0) {
      Alert.alert("Hata", "Miktar ve maliyet 0'dan büyük olmalıdır.");
      return;
    }
    setAddingAsset(true);
    try {
      await axios.post(
        `${API_URL}/assets`,
        {
          symbol: symbol.toUpperCase().trim(),
          quantity: qty,
          averageCost: cost,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      setSymbol("");
      setQuantity("");
      setAverageCost("");
      setShowAddModal(false);
      await fetchAssets(token);
      Alert.alert("Başarılı", "Varlık başarıyla eklendi.");
    } catch (err: any) {
      console.error("Asset ekleme hatası:", err.response?.data || err.message);
      Alert.alert(
        "Hata",
        err.response?.data?.message || "Varlık eklenirken hata oluştu."
      );
    } finally {
      setAddingAsset(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Çıkış Yap", "Çıkış yapmak istediğinizden emin misiniz?", [
      { text: "İptal", onPress: () => {} },
      {
        text: "Çıkış Yap",
        onPress: async () => {
          setAssets([]);
          setToken("");
          try {
            await AsyncStorage.removeItem("authToken");
            await AsyncStorage.removeItem("userEmail");
          } catch (err) {
            console.error("Logout hatası:", err);
          }
          router.push("../login");
        },
      },
    ]);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchAssets(token);
  };

  const renderItem = ({ item }: { item: Asset }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.symbol}>{item.symbol}</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>${item.currentPrice?.toFixed(2) || "0.00"}</Text>
          <Text style={styles.priceLabel}>Fiyat</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Adet:</Text>
          <Text style={styles.value}>{item.quantity}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Birim Maliyet:</Text>
          <Text style={styles.value}>
            ${(item.averageCost || item.totalValue / item.quantity)?.toFixed(2) || "0.00"}
          </Text>
        </View>
        <View style={[styles.infoRow, styles.totalRow]}>
          <Text style={styles.label}>Toplam Değer:</Text>
          <Text style={styles.totalValue}>
            ${item.totalValue?.toFixed(2) || "0.00"}
          </Text>
        </View>
      </View>
    </View>
  );

  const emptyComponent = (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Henüz varlık eklenmemiş</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Varlıklarım</Text>
          <Text style={styles.headerSubtitle}>TradeNexus</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Text style={styles.addButtonText}>+ Ekle</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Çıkış</Text>
          </TouchableOpacity>
        </View>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => fetchAssets(token)}
          >
            <Text style={styles.retryText}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={ACCENT} />
          <Text style={styles.loadingText}>Varlıklar yükleniyor...</Text>
        </View>
      ) : (
        <FlatList
          data={assets}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          ListEmptyComponent={emptyComponent}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={ACCENT}
            />
          }
        />
      )}

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Yeni Varlık Ekle</Text>
                <TouchableOpacity onPress={() => setShowAddModal(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalForm}>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Sembol (BTC, ETH vb.)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="BTC"
                    placeholderTextColor="#999"
                    value={symbol}
                    onChangeText={setSymbol}
                    editable={!addingAsset}
                    maxLength={10}
                  />
                  <Text style={styles.charCount}>{symbol.length}/10</Text>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Adet</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="0.5"
                    placeholderTextColor="#999"
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="decimal-pad"
                    editable={!addingAsset}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Birim Maliyet ($)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="45000"
                    placeholderTextColor="#999"
                    value={averageCost}
                    onChangeText={setAverageCost}
                    keyboardType="decimal-pad"
                    editable={!addingAsset}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    addingAsset && styles.submitButtonDisabled,
                  ]}
                  onPress={handleAddAsset}
                  disabled={addingAsset}
                >
                  {addingAsset ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text style={styles.submitButtonText}>Varlık Ekle</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowAddModal(false)}
                  disabled={addingAsset}
                >
                  <Text style={styles.cancelButtonText}>İptal</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: DARK_CARD,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: ACCENT,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: "row",
    gap: 10,
  },
  addButton: {
    backgroundColor: GREEN,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 14,
  },
  logoutButton: {
    backgroundColor: RED,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  card: {
    backgroundColor: DARK_CARD,
    borderRadius: 12,
    marginVertical: 6,
    borderLeftWidth: 3,
    borderLeftColor: ACCENT,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "rgba(0, 212, 255, 0.05)",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  symbol: {
    fontSize: 20,
    fontWeight: "bold",
    color: ACCENT,
  },
  priceContainer: {
    alignItems: "flex-end",
  },
  price: {
    fontSize: 18,
    fontWeight: "bold",
    color: GREEN,
  },
  priceLabel: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  cardBody: {
    padding: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  totalRow: {
    marginBottom: 0,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#333",
  },
  label: {
    fontSize: 14,
    color: "#888",
    fontWeight: "500",
  },
  value: {
    fontSize: 14,
    color: DARK_TEXT,
    fontWeight: "600",
  },
  totalValue: {
    fontSize: 16,
    color: GREEN,
    fontWeight: "bold",
  },
  errorBox: {
    marginHorizontal: 15,
    marginTop: 10,
    padding: 12,
    backgroundColor: "rgba(255, 51, 51, 0.1)",
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: RED,
  },
  errorText: {
    color: RED,
    fontWeight: "bold",
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: RED,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  retryText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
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
    textAlign: "center",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: DARK_CARD,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 20,
    maxHeight: "80%",
    borderTopWidth: 1,
    borderTopColor: ACCENT,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: ACCENT,
  },
  closeButton: {
    fontSize: 28,
    color: "#888",
    fontWeight: "bold",
  },
  modalForm: {
    gap: 15,
  },
  formGroup: {
    marginBottom: 15,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: DARK_TEXT,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: DARK_TEXT,
  },
  charCount: {
    fontSize: 12,
    color: "#888",
    marginTop: 4,
    textAlign: "right",
  },
  submitButton: {
    backgroundColor: GREEN,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },
  cancelButton: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333",
    marginBottom: 20,
  },
  cancelButtonText: {
    color: DARK_TEXT,
    fontSize: 16,
    fontWeight: "600",
  },
});
