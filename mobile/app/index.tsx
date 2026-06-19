import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { getApiUrl } from "../src/lib/api";

export default function HomeScreen() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${getApiUrl()}/api/v1/health/`)
      .then((res) => res.json())
      .then((data) => setMessage(data.service ?? data.status))
      .catch(() => setError("Could not reach backend"));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live Mobile</Text>
      {message ? (
        <Text style={styles.subtitle}>{message}</Text>
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <ActivityIndicator />
      )}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#444",
  },
  error: {
    fontSize: 16,
    color: "#c00",
  },
});
