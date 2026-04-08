import React, { useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  ScrollView,
} from "react-native";
import { EvolveResult } from "../../types";

// ─── Props ────────────────────────────────────────────────────────────────────

interface DiscoveryModalProps {
  result: EvolveResult | null;
  onClose: () => void;
  /** Accent colour forwarded from the active biome theme. */
  accentColor?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function DiscoveryModal({
  result,
  onClose,
  accentColor = "#4caf50",
}: DiscoveryModalProps) {
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // Animate in whenever result becomes non-null
  useEffect(() => {
    if (result) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 14,
          stiffness: 120,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.7);
      opacityAnim.setValue(0);
    }
  }, [result, scaleAnim, opacityAnim]);

  if (!result) return null;

  const { outputClassification: oc, fromCache } = result;

  return (
    <Modal
      visible={!!result}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* Dark overlay */}
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        {/* Card — block propagation so pressing inside doesn't close */}
        <Animated.View
          style={[
            styles.card,
            { borderColor: accentColor, transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            {/* Badge */}
            <View style={[styles.badge, { backgroundColor: fromCache ? "#333" : accentColor }]}>
              <Text style={styles.badgeText}>
                {fromCache ? "Already Known" : "NEW DISCOVERY ✨"}
              </Text>
            </View>

            {/* Emoji */}
            <Text style={styles.emoji}>{oc.emoji}</Text>

            {/* Name */}
            <Text style={[styles.resultName, { color: accentColor }]}>
              {oc.name}
            </Text>

            {/* Category pill */}
            <View style={[styles.categoryPill, { borderColor: accentColor + "66" }]}>
              <Text style={[styles.categoryText, { color: accentColor }]}>
                {oc.category}
              </Text>
            </View>

            {/* Description */}
            <ScrollView
              style={styles.descScroll}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.description}>{oc.description}</Text>
            </ScrollView>

            {/* Close button */}
            <TouchableOpacity
              style={[styles.closeBtn, { backgroundColor: accentColor }]}
              onPress={onClose}
              activeOpacity={0.85}
            >
              <Text style={styles.closeBtnLabel}>Continue Evolving</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    backgroundColor: "#1a1a1a",
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 24,
    alignItems: "center",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 16,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  emoji: {
    fontSize: 72,
    marginBottom: 8,
    textAlign: "center",
  },
  resultName: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  categoryPill: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: 14,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.4,
  },
  descScroll: {
    maxHeight: 120,
    marginBottom: 20,
  },
  description: {
    color: "#ccc",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  closeBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 28,
    alignItems: "center",
  },
  closeBtnLabel: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});
