import { Tabs } from "expo-router";
import { View, Text, StyleSheet } from "react-native";

const DARK_BG = "#0f1419";
const DARK_CARD = "#1a1f2e";
const ACCENT = "#00d4ff";
const GREEN = "#00ff41";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: DARK_CARD,
          borderTopColor: "#333",
          borderTopWidth: 1,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginBottom: 8,
        },
        tabBarActiveTintColor: ACCENT,
        tabBarInactiveTintColor: "#666",
      }}
    >
      <Tabs.Screen
        name="assets"
        options={{
          title: "Varlıklarım",
          tabBarLabel: "Varlıklarım",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>💼</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="market"
        options={{
          title: "Pazar",
          tabBarLabel: "Pazar",
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 20, color }}>📈</Text>
          ),
        }}
      />
    </Tabs>
  );
}
