import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withDelay, 
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  
  const logoOpacity = useSharedValue(0);
  const logoTranslateY = useSharedValue(50);
  
  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 1000 });
    logoTranslateY.value = withSpring(0, { damping: 12 });
  }, []);

  const logoStyle = useAnimatedStyle(() => {
    return {
      opacity: logoOpacity.value,
      transform: [{ translateY: logoTranslateY.value }]
    };
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, logoStyle]}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>SAMSAR</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>SAAS IMMOBILIER N°1</Text>
          </View>
        </View>
        
        <Animated.Text entering={FadeInDown.delay(300).duration(800)} style={styles.title}>
          Votre bien{'\n'}
          <Text style={styles.titleItalic}>de rêve{'\n'}</Text>
          au Maroc.
        </Animated.Text>
        
        <Animated.View entering={FadeInDown.delay(600).duration(800)} style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => router.push('/(tabs)')}
          >
            <Text style={styles.primaryButtonText}>Découvrir</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.secondaryButtonText}>Connexion</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#060D1A',
    justifyContent: 'center',
  },
  content: {
    padding: 24,
    flex: 1,
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: 40,
  },
  logoText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  badge: {
    backgroundColor: 'rgba(0, 191, 166, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  badgeText: {
    color: '#00BFA6',
    fontSize: 10,
    fontWeight: 'bold',
  },
  title: {
    color: '#fff',
    fontSize: 48,
    fontWeight: '700',
    lineHeight: 56,
    marginBottom: 60,
  },
  titleItalic: {
    fontStyle: 'italic',
    color: '#00BFA6',
    fontWeight: '400',
  },
  buttonContainer: {
    gap: 16,
    marginTop: 'auto',
    marginBottom: 40,
  },
  primaryButton: {
    backgroundColor: '#00BFA6',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});