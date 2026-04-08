import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
} from "react-native";

// ─── Props ────────────────────────────────────────────────────────────────────

interface EvolveButtonProps {
  onPress: () => void;
  disabled: boolean;
  isEvolving: boolean;
  /** Accent colour forwarded from the active biome theme. */
  accentColor?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function EvolveButton({
  onPress,
  disabled,
  isEvolving,
  accentColor = "#4caf50",
}: EvolveButtonProps) {
  const isDisabled = disabled || isEvolving;

  const btnStyle: ViewStyle[] = [
    styles.button,
    { backgroundColor: isDisabled ? "#333" : accentColor },
  ];

  return (
    <TouchableOpacity
      style={btnStyle}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {isEvolving ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={styles.label}>
          {disabled ? "Select ingredients to evolve" : "⚗️  Evolve"}
        </Text>
      )}
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  button: {
    marginHorizontal: 24,
    marginVertical: 10,
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
  },
  label: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
