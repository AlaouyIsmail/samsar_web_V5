import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image, Dimensions } from "react-native";
import { useEffect, useState } from "react";
import { api, formatPrice } from "../../lib/api";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInRight } from "react-native-reanimated";

const { width } = Dimensions.get("window");

export default function Index() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getProperties("limit=6")
      .then((r) => setProperties(r.data || []))
      .catch(() => {
        // Keep UI stable; optionally show toast
        setProperties([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconContainer}>
            <Ionicons name="home" size={16} color="#00BFA6" />
          </View>
          <Text style={styles.headerLogo}>SAMSAR</Text>
        </View>

        <TouchableOpacity style={styles.headerRight}>
          <Ionicons name="menu" size={24} color="#fff" />
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.hero}>
        <Animated.Text entering={FadeInDown.delay(350).duration(800)} style={styles.heroTitle}>
          Votre bien <Text style={styles.heroTitleHighlight}>de rêve</Text>
          {"\n"} au Maroc.
        </Animated.Text>

        <Animated.View entering={FadeInRight.delay(500).duration(800)} style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>1 200+</Text>
            <Text style={styles.statLabel}>ANNONCES</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>350+</Text>
            <Text style={styles.statLabel}>AGENTS</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>24h</Text>
            <Text style={styles.statLabel}>ACTIVATION</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).duration(800)} style={styles.searchCard}>
          <View style={styles.searchInputRow}>
            <View style={styles.searchInput}>
              <Ionicons name="location" size={18} color="#00BFA6" />
              <Text style={styles.searchPlaceholder}>Casablanca</Text>
            </View>
            <TouchableOpacity style={styles.searchBtn} onPress={() => router.push("/(tabs)/properties")}> 
              <Ionicons name="search" size={16} color="#fff" />
              <Text style={styles.searchBtnText}>Chercher</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Annonces vedettes</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#00BFA6" style={{ marginTop: 40 }} />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hScroll}
            decelerationRate="fast"
            snapToInterval={width * 0.8 + 16}
          >
            {properties.map((p, index) => (
              <Animated.View key={p.id ?? index} entering={FadeInRight.delay(120 + index * 120).duration(500)}>
                <TouchableOpacity style={styles.card} onPress={() => router.push(`/property/${p.id}`)} activeOpacity={0.9}>
                  <View style={styles.imageContainer}>
                    <Image
                      source={{
                        uri:
                          p.images?.[0] ||
                          "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
                      }}
                      style={styles.cardImage}
                    />
                    <View style={styles.typeTag}>
                      <Text style={styles.typeTagText}>{p.type === "RENT" ? "Location" : "Vente"}</Text>
                    </View>
                  </View>

                  <View style={styles.cardContent}>
                    <Text style={styles.cardPrice}>{formatPrice(p.price)}</Text>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {p.title}
                    </Text>

                    <View style={styles.cardMeta}>
                      <Ionicons name="location-outline" size={14} color="#888" />
                      <Text style={styles.cardLocation}>{p.city}</Text>
                    </View>

                    <View style={styles.cardFeatures}>
                      <View style={styles.featureItem}>
                        <Ionicons name="bed-outline" size={14} color="#aaa" />
                        <Text style={styles.featureText}>{p.bedrooms || 2}</Text>
                      </View>
                      <View style={styles.featureItem}>
                        <Ionicons name="water-outline" size={14} color="#aaa" />
                        <Text style={styles.featureText}>{p.bathrooms || 1}</Text>
                      </View>
                      <View style={styles.featureItem}>
                        <Ionicons name="square-outline" size={14} color="#aaa" />
                        <Text style={styles.featureText}>{p.surface || 100}m²</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            ))}

            {!loading && properties.length === 0 && (
              <View style={styles.emptyCard}>
                <Ionicons name="home-outline" size={40} color="#444" />
                <Text style={styles.emptyCardText}>Aucune annonce disponible</Text>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#060D1A" },
  content: { paddingBottom: 100 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  iconContainer: { backgroundColor: "rgba(0,191,166,0.2)", padding: 6, borderRadius: 8, marginRight: 8 },
  headerLogo: { color: "#fff", fontSize: 18, fontWeight: "bold", letterSpacing: 1 },
  headerRight: { padding: 4, backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 8 },

  hero: { paddingHorizontal: 24, marginTop: 10 },
  heroTitle: { fontSize: 34, fontWeight: "700", color: "#fff", lineHeight: 40, marginBottom: 24 },
  heroTitleHighlight: { color: "#00BFA6", fontStyle: "italic", fontWeight: "400" },

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    paddingTop: 24,
    paddingBottom: 10,
  },
  statBox: { alignItems: "center" },
  statValue: { color: "#fff", fontSize: 20, fontWeight: "bold", marginBottom: 4 },
  statLabel: { color: "#888", fontSize: 10, fontWeight: "600", letterSpacing: 1 },

  searchCard: { backgroundColor: "#fff", borderRadius: 20, padding: 10, marginBottom: 30 },
  searchInputRow: { flexDirection: "row", paddingHorizontal: 8, paddingBottom: 4, paddingTop: 4, gap: 8 },
  searchInput: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#F8FAFC", borderRadius: 12, paddingHorizontal: 12, height: 44 },
  searchPlaceholder: { color: "#888", marginLeft: 8, fontSize: 14 },
  searchBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "#00BFA6", paddingHorizontal: 16, borderRadius: 12, height: 44, gap: 6 },
  searchBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },

  section: { marginTop: 10 },
  sectionTitle: { color: "#fff", fontSize: 18, fontWeight: "600", paddingHorizontal: 24, marginBottom: 16 },
  hScroll: { paddingHorizontal: 24, gap: 16, paddingBottom: 20 },

  card: { width: width * 0.8, backgroundColor: "#fff", borderRadius: 24, overflow: "hidden" },
  imageContainer: { width: "100%", height: 200 },
  cardImage: { width: "100%", height: "100%" },
  typeTag: { position: "absolute", top: 12, left: 12, backgroundColor: "rgba(255,255,255,0.9)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  typeTagText: { color: "#000", fontSize: 10, fontWeight: "bold" },

  cardContent: { padding: 16 },
  cardPrice: { fontSize: 20, fontWeight: "bold", color: "#060D1A", marginBottom: 4 },
  cardTitle: { fontSize: 15, color: "#333", fontWeight: "600", marginBottom: 8 },

  cardMeta: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  cardLocation: { fontSize: 13, color: "#888", marginLeft: 4 },

  cardFeatures: { flexDirection: "row", gap: 16, borderTopWidth: 1, borderTopColor: "#f0f0f0", paddingTop: 12 },
  featureItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  featureText: { fontSize: 12, color: "#666", fontWeight: "500" },

  emptyCard: {
    width: width * 0.7,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    height: 250,
    borderRadius: 24,
  },
  emptyCardText: { color: "#888", marginTop: 10 },
});

