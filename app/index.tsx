import React from "react";
import { View, Text, TouchableOpacity, ScrollView, Image, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "../src/store/useAuthStore";
import { ArrowRight } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";

function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  return { isDark, colors: Colors[colorScheme] };
}

export default function LandingScreen() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const { isDark, colors } = useTheme();
  const s = isDark ? darkStyles : lightStyles;

  React.useEffect(() => {
    if (token) {
      router.replace("/(tabs)/resume");
    }
  }, [token]);

  return (
    <ScrollView contentContainerStyle={s.container}>
      <View style={s.inner}>
        {/* LOGO */}
        <View style={s.logoWrap}>
          <Image
            source={require("mobile/assets/logo/logo.png")}
            style={s.logo}
          />
        </View>

        {/* TEXT CONTENT */}
        <View style={s.textSection}>
          <Text style={s.subtitle}>Your Bridge to</Text>
          <Text style={s.title}>Better Careers</Text>
          <Text style={s.description}>
            Explore opportunities, develop skills and build the career you
            deserve.
          </Text>
        </View>

        {/* BUTTONS */}
        <View style={s.buttonSection}>
          <LinearGradient
            colors={["#ff4da6", "#ff8a00"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.gradient}
          >
            <TouchableOpacity
              onPress={() => router.push("/(auth)/login")}
              activeOpacity={0.8}
              style={s.getStartedButton}
            >
              <Text style={s.getStartedText}>Get Started</Text>
              <ArrowRight size={18} color="#fff" style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </View>
    </ScrollView>
  );
}

// ─── Light Styles ──────────────────────────────────────────────────────────────
const lightStyles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#ffffff",
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 40,
    justifyContent: "space-between",
  },
  logoWrap: {
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 300,
    height: 300,
    resizeMode: "contain",
  },
  textSection: {
    marginTop: 10,
  },
  subtitle: {
    fontSize: 24,
    color: "#555555",
    fontWeight: "500",
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    marginTop: 5,
    color: "#ff4da6",
  },
  description: {
    fontSize: 16,
    color: "#888888",
    marginTop: 16,
    lineHeight: 22,
    width: "70%",
  },
  buttonSection: {
    marginTop: 40,
  },
  gradient: {
    borderRadius: 14,
    marginBottom: 14,
  },
  getStartedButton: {
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  getStartedText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

// ─── Dark Styles ───────────────────────────────────────────────────────────────
const darkStyles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#070816",
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 40,
    justifyContent: "space-between",
  },
  logoWrap: {
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 300,
    height: 300,
    resizeMode: "contain",
  },
  textSection: {
    marginTop: 10,
  },
  subtitle: {
    fontSize: 24,
    color: "#B0B0B0",
    fontWeight: "500",
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    marginTop: 5,
    color: "#ff4da6",
  },
  description: {
    fontSize: 16,
    color: "#9CA3AF",
    marginTop: 16,
    lineHeight: 22,
    width: "70%",
  },
  buttonSection: {
    marginTop: 40,
  },
  gradient: {
    borderRadius: 14,
    marginBottom: 14,
  },
  getStartedButton: {
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  getStartedText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});