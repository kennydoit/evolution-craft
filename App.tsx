/**
 * App.tsx
 *
 * Root of the Evolution Craft app.
 * Wraps the entire component tree in DatabaseProvider so every screen has
 * access to the initialised ExpoDbAdapter and EvolutionEngine via useDatabase().
 */
import { StyleSheet, Text, View, ActivityIndicator } from "react-native";
import { StatusBar } from "expo-status-bar";
import { DatabaseProvider, useDatabase } from "./src/context/DatabaseContext";
import GameScreen from "./src/screens/GameScreen";

// ── Inner shell (reads from context) ─────────────────────────────────────────

function AppShell() {
  const { status, error } = useDatabase();

  if (status === "loading") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>🧬 Evolution Craft</Text>
        <ActivityIndicator color="#7ec8e3" size="large" style={{ marginTop: 24 }} />
        <Text style={styles.subtitle}>Preparing the primordial soup…</Text>
        <StatusBar style="light" />
      </View>
    );
  }

  if (status === "error") {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>🧬 Evolution Craft</Text>
        <Text style={[styles.subtitle, styles.errorText]}>
          Failed to initialise database:
        </Text>
        <Text style={[styles.subtitle, styles.errorText]}>{error}</Text>
        <StatusBar style="light" />
      </View>
    );
  }

  // status === "ready"  →  main game screen
  return (
    <>
      <GameScreen />
      <StatusBar style="light" />
    </>
  );
}

// ── Root export ───────────────────────────────────────────────────────────────

export default function App() {
  return (
    <DatabaseProvider>
      <AppShell />
    </DatabaseProvider>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#e0e0e0",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#888",
    marginTop: 12,
    textAlign: "center",
  },
  errorText: {
    color: "#ff6b6b",
  },
});

