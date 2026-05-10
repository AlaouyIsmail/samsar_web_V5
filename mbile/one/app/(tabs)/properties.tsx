import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useEffect, useState } from "react";
import { api, formatPrice } from "../../lib/api";
import { Image } from "expo-image";
import { Link, router } from "expo-router";
import Animated, { FadeInDown, FadeInUp, Layout } from "react-native-reanimated";
import { Ionicons } from '@expo/vector-icons';

export default function Properties() {
  const [data, setData] = useState({ data: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState("");

  const TYPES = [
    { label: 'Tous', val: '' },
    { label: 'Appartement', val: 'apartment' },
    { label: 'Villa', val: 'villa' },
    { label: 'Riad', val: 'riad' },
    { label: 'Terrain', val: 'land' },
  ];

  useEffect(() => {
    setLoading(true);
    let q = 'limit=12';
    if (type) q += `&propertyType=${type}`;
    api.getProperties(q).then(r => {
      setData(r);
    }).catch(e => console.log(e))
    .finally(() => setLoading(false));
  }, [type]);

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
        <View style={styles.headerTopLine}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
            <Text style={styles.backBtnText}>Accueil</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.headerTitle}>Annonces</Text>
        <Text style={styles.headerSubtitle}>{data.total} biens disponibles</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {TYPES.map((t, i) => (
             <TouchableOpacity 
               key={t.val} 
               style={[styles.pill, type === t.val && styles.pillActive]}
               onPress={() => setType(t.val)}
             >
               <Text style={[styles.pillText, type === t.val && styles.pillTextActive]}>{t.label}</Text>
             </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {loading ? (
           <ActivityIndicator size="large" color="#00BFA6" style={{ marginTop: 50 }} />
        ) : (
          data.data.map((p: any, index: number) => (
            <Animated.View key={p.id} entering={FadeInUp.delay(100 * index).duration(600)} layout={Layout.springify()}>
              <TouchableOpacity 
                style={styles.card}
                onPress={() => router.push(`/property/${p.id}`)}
                activeOpacity={0.9}
              >
                <View style={styles.imageContainer}>
                  <Image source={{ uri: p.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80' }} style={styles.image} contentFit="cover" transition={300} />
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{p.type === 'RENT' ? 'Location' : 'Vente'}</Text>
                  </View>
                </View>
                
                <View style={styles.content}>
                  <Text style={styles.price}>{formatPrice(p.price)}</Text>
                  <Text style={styles.title} numberOfLines={1}>{p.title}</Text>
                  
                  <View style={styles.meta}>
                    <Ionicons name="location" size={14} color="#00BFA6" />
                    <Text style={styles.city}>{p.city}</Text>
                  </View>
                  
                  <View style={styles.features}>
                    <View style={styles.feat}><Ionicons name="bed-outline" size={14} color="#888" /><Text style={styles.featTxt}>{p.bedrooms || 0}</Text></View>
                    <View style={styles.feat}><Ionicons name="water-outline" size={14} color="#888" /><Text style={styles.featTxt}>{p.bathrooms || 0}</Text></View>
                    <View style={styles.feat}><Ionicons name="expand-outline" size={14} color="#888" /><Text style={styles.featTxt}>{p.surface || 0}m²</Text></View>
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))
        )}
        {!loading && data.data.length === 0 && (
          <View style={{ alignItems: 'center', marginTop: 50 }}>
            <Ionicons name="search-outline" size={50} color="#444" />
            <Text style={{ color: '#888', marginTop: 10 }}>Aucun bien trouvé</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { padding: 24, paddingTop: 60, backgroundColor: '#060D1A', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, zIndex: 10 },
  headerTopLine: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  backBtnText: { color: '#fff', fontSize: 13, fontWeight: '500', marginLeft: 4 },
  headerTitle: { color: '#fff', fontSize: 32, fontWeight: 'bold', letterSpacing: -0.5 },
  headerSubtitle: { color: 'rgba(255,255,255,0.6)', marginTop: 4, fontSize: 14 },
  filters: { padding: 16, marginTop: 4 },
  pill: { paddingHorizontal: 20, paddingVertical: 10, backgroundColor: '#fff', borderRadius: 24, marginRight: 10, borderWidth: 1, borderColor: '#E2E8F0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
  pillActive: { backgroundColor: '#060D1A', borderColor: '#060D1A' },
  pillText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
  pillTextActive: { color: '#fff' },
  list: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: '#fff', borderRadius: 20, marginBottom: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.08, shadowRadius: 15, elevation: 4 },
  imageContainer: { width: '100%', height: 220, position: 'relative' },
  image: { width: '100%', height: '100%' },
  tag: { position: 'absolute', top: 16, left: 16, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  tagText: { color: '#00BFA6', fontSize: 12, fontWeight: 'bold' },
  content: { padding: 20 },
  price: { color: '#060D1A', fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  title: { color: '#334155', fontSize: 16, fontWeight: '600', marginBottom: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  city: { color: '#64748B', fontSize: 14, marginLeft: 6, fontWeight: '500' },
  features: { flexDirection: 'row', gap: 16, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 16 },
  feat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  featTxt: { fontSize: 13, color: '#64748B', fontWeight: '500' }
});