import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Linking, Dimensions } from "react-native";
import { useLocalSearchParams, Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import { api, formatPrice } from "../../lib/api";
import { Image } from "expo-image";
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown, FadeInUp, useSharedValue, useAnimatedScrollHandler, interpolate, Extrapolation, useAnimatedStyle } from "react-native-reanimated";
// LinearGradient already removed from this screen to avoid missing native dependency issues
// import { LinearGradient } from "expo-linear-gradient";

const { width, height } = Dimensions.get("window");
const IMG_HEIGHT = height * 0.45;

export default function PropertyDetail() {
  const { id } = useLocalSearchParams();
  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => { scrollY.value = event.contentOffset.y; },
  });

  useEffect(() => {
    api.getProperty(id).then(r => setProperty(r)).catch(()=>{}).finally(() => setLoading(false));
  }, [id]);

  const imageAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(scrollY.value, [-100, 0], [1.3, 1], Extrapolation.CLAMP);
    const translateY = interpolate(scrollY.value, [0, 200], [0, 50], Extrapolation.CLAMP);
    return { transform: [{ scale }, { translateY }] };
  });

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#00BFA6" /></View>;
  if (!property) return <View style={styles.center}><Text style={styles.error}>Introuvable</Text></View>;

  const openWhatsApp = () => {
    const text = `Bonjour, je suis intéressé par votre annonce "${property.title}" sur SAMSAR.`;
    const phone = property.user?.phone?.replace('+', '') || '212600000000';
    Linking.openURL(`whatsapp://send?phone=${phone}&text=${encodeURIComponent(text)}`);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Floating Header */}
      <View style={styles.floatingHeader}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn}><Ionicons name="share-social" size={20} color="#fff" /></TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}><Ionicons name="heart-outline" size={20} color="#fff" /></TouchableOpacity>
        </View>
      </View>

      <Animated.ScrollView 
        onScroll={scrollHandler} 
        scrollEventThrottle={16} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <Animated.View style={[styles.imageWrapper, imageAnimatedStyle]}>
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ width, height: IMG_HEIGHT }}>
            {property.images?.length > 0 ? (
               property.images.map((img: string, i: number) => (
                  <View key={i} style={{ width, height: IMG_HEIGHT }}>
                    <Image source={{ uri: img }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                  </View>
               ))
            ) : (
              <Image source={{ uri: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80' }} style={{ width, height: IMG_HEIGHT }} contentFit="cover" />
            )}
          </ScrollView>
          <View style={styles.imageGradient} />
          
          <View style={styles.imageOverlayData}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{property.type === 'SALE' ? 'Vente' : 'Location'}</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(600)} style={styles.content}>
          <Text style={styles.price}>{formatPrice(property.price)}</Text>
          <Text style={styles.title}>{property.title}</Text>
          <Text style={styles.city}>{property.city} • Maroc</Text>

          <View style={styles.divider} />

          <View style={styles.specsRow}>
            <View style={styles.specItem}>
              <Text style={styles.specValue}>{property.bedrooms || '-'}</Text>
              <Text style={styles.specLabel}>CHAMBRES</Text>
            </View>
            <View style={styles.specDivider} />
            <View style={styles.specItem}>
              <Text style={styles.specValue}>{property.bathrooms || '-'}</Text>
              <Text style={styles.specLabel}>SDB</Text>
            </View>
            <View style={styles.specDivider} />
            <View style={styles.specItem}>
              <Text style={styles.specValue}>{property.surface || '-'}m²</Text>
              <Text style={styles.specLabel}>SURFACE</Text>
            </View>
          </View>

          <Text style={styles.desc}>{property.description || "Bel appartement au cœur de la ville. Immeuble récent, ascenseur, parking. Proche commodités."}</Text>

          <TouchableOpacity style={styles.mapBtn}>
            <Ionicons name="map" size={16} color="#00BFA6" />
            <Text style={styles.mapBtnText}>Voir sur la carte</Text>
          </TouchableOpacity>

          <View style={styles.agentCard}>
            <View style={styles.agentAvatar}>
              <Text style={styles.agentInitials}>{property.user?.firstName?.[0] || 'A'}</Text>
            </View>
            <View style={styles.agentInfo}>
              <Text style={styles.agentName}>{property.user?.firstName} {property.user?.lastName}</Text>
              <Text style={styles.agentRole}>Agent certifié</Text>
            </View>
            <TouchableOpacity style={styles.agentWhatsApp} onPress={openWhatsApp}>
              <Ionicons name="logo-whatsapp" size={18} color="#fff" />
              <Text style={styles.agentWhatsAppText}>WA</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.ScrollView>
    </View>
  ) // End return
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  error: { color: 'red' },
  container: { flex: 1, backgroundColor: '#fff' },
  
  floatingHeader: { position: 'absolute', top: 50, left: 24, right: 24, flexDirection: 'row', justifyContent: 'space-between', zIndex: 100 },
  iconBtn: { backgroundColor: 'rgba(0,0,0,0.3)', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  headerRight: { flexDirection: 'row', gap: 12 },
  
  imageWrapper: { width, height: IMG_HEIGHT, position: 'relative' },
  imageGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%' },
  imageOverlayData: { position: 'absolute', bottom: 30, left: 24 },
  tag: { backgroundColor: '#00BFA6', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  tagText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  content: { backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -20, padding: 24, paddingTop: 32 },
  price: { fontSize: 32, color: '#060D1A', fontWeight: 'bold', marginBottom: 8, letterSpacing: -0.5 },
  title: { fontSize: 20, color: '#334155', fontWeight: '600', marginBottom: 8 },
  city: { color: '#94A3B8', fontSize: 14, fontWeight: '500' },
  
  divider: { height: 1, backgroundColor: '#F1F5F9', width: '100%', marginVertical: 24 },
  
  specsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  specItem: { alignItems: 'center', flex: 1 },
  specValue: { fontSize: 22, fontWeight: 'bold', color: '#060D1A', marginBottom: 4 },
  specLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600', letterSpacing: 1 },
  specDivider: { width: 1, height: 30, backgroundColor: '#F1F5F9' },
  
  desc: { color: '#64748B', lineHeight: 24, fontSize: 15, marginBottom: 24 },
  
  mapBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(0,191,166,0.1)', paddingVertical: 14, borderRadius: 16, marginBottom: 32, borderWidth: 1, borderColor: 'rgba(0,191,166,0.2)' },
  mapBtnText: { color: '#00BFA6', fontWeight: '600', fontSize: 14 },
  
  agentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  agentAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#00BFA6', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  agentInitials: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  agentInfo: { flex: 1 },
  agentName: { color: '#060D1A', fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  agentRole: { color: '#94A3B8', fontSize: 13 },
  agentWhatsApp: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#25D366', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  agentWhatsAppText: { color: '#fff', fontWeight: 'bold', fontSize: 14 }
});