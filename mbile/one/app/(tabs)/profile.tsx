import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export default function Profile() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    let mounted = true;

    // Avoid crash in Expo Go when AsyncStorage native module isn't ready
    const load = async () => {
      try {
        const t = await AsyncStorage.getItem('samsar_token');
        if (!t) return;
        const u = await api.me();
        if (mounted) setUser(u);
      } catch {
        // ignore
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, []);




  const logout = async () => {
    await AsyncStorage.removeItem('samsar_token');
    setUser(null);
  };

  if (!user) {
    return (
      <View style={styles.center}>
         <Animated.View entering={FadeInDown.duration(600)} style={styles.emptyIconContainer}>
           <Ionicons name="lock-closed" size={64} color="#00BFA6" />
         </Animated.View>
         <Animated.Text entering={FadeInDown.delay(200).duration(600)} style={styles.emptyTitle}>Espace Privé</Animated.Text>
         <Animated.Text entering={FadeInDown.delay(300).duration(600)} style={styles.msg}>Connectez-vous pour accéder à votre espace, vos annonces et statistiques.</Animated.Text>
         <Animated.View entering={FadeInUp.delay(500).duration(600)} style={{ width: '100%', paddingHorizontal: 40 }}>
           <TouchableOpacity style={styles.btn} onPress={() => router.push('/(auth)/login')}>
             <Text style={styles.btnText}>Se connecter</Text>
           </TouchableOpacity>
           <TouchableOpacity style={styles.btnOutline} onPress={() => router.push('/(auth)/register')}>
             <Text style={styles.btnOutlineText}>S'inscrire</Text>
           </TouchableOpacity>
         </Animated.View>
      </View>
    );
  }

  const isAgent = user.role === 'AGENT';

  return (
    <ScrollView style={styles.container}>
      <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.headerLabel}>{isAgent ? 'ESPACE AGENT' : 'MON COMPTE'}</Text>
          <Text style={styles.name}>Bonjour, {user.firstName || user.name}</Text>
          {isAgent && (
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Plan actif - 28 jours</Text>
            </View>
          )}
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user.firstName || user.name || 'U')[0]}</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="eye" size={24} color="#3B82F6" />
          <Text style={styles.statValue}>4 832</Text>
          <Text style={styles.statLabel}>VUES</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="heart" size={24} color="#EF4444" />
          <Text style={styles.statValue}>621</Text>
          <Text style={styles.statLabel}>LIKES</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="logo-whatsapp" size={24} color="#10B981" />
          <Text style={styles.statValue}>203</Text>
          <Text style={styles.statLabel}>WHATSAPP</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="home" size={24} color="#F59E0B" />
          <Text style={styles.statValue}>14</Text>
          <Text style={styles.statLabel}>ANNONCES</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(400).duration(600)} style={styles.menu}>
         <Text style={styles.sectionTitle}>Mes actions</Text>
         <View style={styles.menuGroup}>
           <TouchableOpacity style={styles.menuItem}>
             <View style={[styles.menuIcon, { backgroundColor: 'rgba(0,191,166,0.1)' }]}><Ionicons name="card" size={20} color="#00BFA6" /></View>
             <Text style={styles.menuText}>Mes Annonces</Text>
             <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
           </TouchableOpacity>
           <TouchableOpacity style={styles.menuItem}>
             <View style={[styles.menuIcon, { backgroundColor: 'rgba(59,130,246,0.1)' }]}><Ionicons name="stats-chart" size={20} color="#3B82F6" /></View>
             <Text style={styles.menuText}>Statistiques détaillées</Text>
             <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
           </TouchableOpacity>
           <TouchableOpacity style={styles.menuItem}>
             <View style={[styles.menuIcon, { backgroundColor: 'rgba(245,158,11,0.1)' }]}><Ionicons name="document-text" size={20} color="#F59E0B" /></View>
             <Text style={styles.menuText}>Mes contrats</Text>
             <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
           </TouchableOpacity>
         </View>

         <View style={[styles.menuGroup, { marginTop: 24 }]}>
           <TouchableOpacity style={styles.menuItem} onPress={logout}>
             <View style={[styles.menuIcon, { backgroundColor: 'rgba(239,68,68,0.1)' }]}><Ionicons name="log-out" size={20} color="#EF4444" /></View>
             <Text style={[styles.menuText, { color: '#EF4444' }]}>Se déconnecter</Text>
           </TouchableOpacity>
         </View>
      </Animated.View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 20 },
  emptyIconContainer: { backgroundColor: 'rgba(0,191,166,0.1)', padding: 24, borderRadius: 40, marginBottom: 24 },
  emptyTitle: { color: '#060D1A', fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  msg: { color: '#64748B', fontSize: 16, marginBottom: 40, textAlign: 'center', lineHeight: 24, paddingHorizontal: 20 },
  btn: { backgroundColor: '#00BFA6', width: '100%', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginBottom: 16, shadowColor: '#00BFA6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  btnOutline: { backgroundColor: 'transparent', width: '100%', paddingVertical: 16, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#CBD5E1' },
  btnOutlineText: { color: '#060D1A', fontSize: 16, fontWeight: '600' },
  
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { padding: 30, paddingTop: 60, backgroundColor: '#060D1A', flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerInfo: { flex: 1 },
  headerLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  name: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 12 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,191,166,0.15)', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(0,191,166,0.3)' },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#00BFA6', marginRight: 6 },
  statusText: { color: '#00BFA6', fontSize: 12, fontWeight: 'bold' },
  
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
  avatarText: { fontSize: 28, fontWeight: 'bold', color: '#060D1A' },
  
  statsContainer: { flexDirection: 'row', flexWrap: 'wrap', padding: 20, marginTop: -20, gap: 12, justifyContent: 'space-between' },
  statCard: { backgroundColor: '#fff', width: '48%', padding: 20, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#060D1A', marginTop: 12, marginBottom: 4 },
  statLabel: { fontSize: 10, color: '#94A3B8', fontWeight: 'bold', letterSpacing: 1 },
  
  sectionTitle: { color: '#334155', fontSize: 18, fontWeight: 'bold', marginBottom: 16, marginLeft: 8 },
  menu: { padding: 20 },
  menuGroup: { backgroundColor: '#fff', borderRadius: 24, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  menuIcon: { width: 40, height: 40, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuText: { color: '#334155', fontSize: 16, fontWeight: '600', flex: 1 }
});