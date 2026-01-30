import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const API_URL = "http://192.168.1.172:5001/api";
const DARK_BG = "#0f1419";
const DARK_CARD = "#1a1f2e";
const DARK_TEXT = "#e0e0e0";
const ACCENT = "#00d4ff";
const GREEN = "#00ff41";
const RED = "#ff3333";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Lütfen email ve şifre girin");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: email.trim(),
        password: password,
      });

      console.log("Login Yanıtı:", response.data);

      const token = response.data.token;

      // Token kontrol et
      if (!token) {
        setError("Geçersiz yanıt: Token alınamadı");
        Alert.alert("Hata", "Sunucu yanıtı geçersiz. Lütfen tekrar deneyin.");
        return;
      }

      // Token'ı AsyncStorage'a kaydet
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('userEmail', email.trim());
      
      router.push("../assets");
    } catch (err: any) {
      console.error("Login Hatası:", err.response?.data || err.message);
      setError(
        err.response?.data?.message ||
          "Login başarısız oldu. Lütfen tekrar deneyin."
      );
      Alert.alert("Login Hatası", error || "Bilinmeyen hata");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <View style={styles.logoContainer}>
              <Text style={styles.logo}>🚀</Text>
              <Text style={styles.title}>TradeNexus</Text>
              <Text style={styles.tagline}>Kripto Portföy Yöneticisi</Text>
            </View>

            <View style={styles.subtitle}>
              <Text style={styles.subtitleText}>Giriş Yap</Text>
            </View>

            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorBoxTitle}>Hata</Text>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <View style={styles.form}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>📧 Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="E-posta adresinizi girin"
                  placeholderTextColor="#666"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!loading}
                  value={email}
                  onChangeText={setEmail}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>🔐 Şifre</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Şifrenizi girin"
                  placeholderTextColor="#666"
                  secureTextEntry
                  editable={!loading}
                  value={password}
                  onChangeText={setPassword}
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.loginButton,
                  loading && styles.loginButtonDisabled,
                ]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#000" size="small" />
                ) : (
                  <Text style={styles.loginButtonText}>Giriş Yap</Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <View style={styles.demoBox}>
              <Text style={styles.demoTitle}>📝 Test Hesabı</Text>
              <View style={styles.demoCred}>
                <Text style={styles.demoLabel}>Email:</Text>
                <Text style={styles.demoValue}>batuhanbskr@gmail.com</Text>
              </View>
              <View style={styles.demoCred}>
                <Text style={styles.demoLabel}>Şifre:</Text>
                <Text style={styles.demoValue}>Batuhan1903</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK_BG,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    fontSize: 60,
    marginBottom: 15,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: ACCENT,
    textAlign: "center",
    marginBottom: 8,
  },
  tagline: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
  },
  subtitle: {
    marginBottom: 30,
  },
  subtitleText: {
    fontSize: 24,
    fontWeight: "bold",
    color: DARK_TEXT,
    textAlign: "center",
  },
  form: {
    marginBottom: 30,
  },
  formGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: DARK_TEXT,
    marginBottom: 8,
  },
  input: {
    backgroundColor: DARK_CARD,
    borderWidth: 1,
    borderColor: "#333",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: DARK_TEXT,
  },
  loginButton: {
    backgroundColor: GREEN,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    shadowColor: GREEN,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorBox: {
    backgroundColor: "rgba(255, 51, 51, 0.1)",
    borderColor: RED,
    borderLeftWidth: 4,
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
  },
  errorBoxTitle: {
    color: RED,
    fontWeight: "bold",
    fontSize: 14,
    marginBottom: 4,
  },
  errorText: {
    color: RED,
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: "#333",
    marginVertical: 25,
  },
  demoBox: {
    backgroundColor: DARK_CARD,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 3,
    borderLeftColor: ACCENT,
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: ACCENT,
    marginBottom: 12,
  },
  demoCred: {
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  demoLabel: {
    fontSize: 12,
    color: "#888",
    fontWeight: "500",
    marginBottom: 4,
  },
  demoValue: {
    fontSize: 13,
    color: GREEN,
    fontWeight: "600",
    fontFamily: "monospace",
  },
});
