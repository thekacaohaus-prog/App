import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';

// Background food image + cocoa house logo
const LOGIN_BACKGROUND = require('@/assets/images/login-background.jpg');
const LOGO_IMAGE = require('@/assets/images/icon.png');

const BIOMETRIC_KEY = 'biometricEnabled';

export default function LoginScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<'checking' | 'prompting' | 'success' | 'error' | 'unavailable'>('checking');
  const [message, setMessage] = useState('');

  const runBiometric = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      setStatus('unavailable');
      setMessage(
        !hasHardware
          ? 'This device does not support biometric authentication.'
          : 'No fingerprint or face is set up on this device.'
      );
      return;
    }

    setStatus('prompting');
    setMessage('');

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock The Kacao Haus',
      cancelLabel: 'Cancel',
    });

    if (result.success) {
      setStatus('success');
      router.replace('/(tabs)');
    } else {
      setStatus('error');
      setMessage(result.error === 'user_cancel' ? 'Cancelled.' : 'Authentication failed. Try again.');
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const value = await AsyncStorage.getItem(BIOMETRIC_KEY);
        if (value === 'false' && !cancelled) {
          router.replace('/(tabs)');
          return;
        }
      } catch {
        // default: use biometric
      }
      if (!cancelled) runBiometric();
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View style={styles.container}>
      <ImageBackground source={LOGIN_BACKGROUND} style={styles.backgroundImage} resizeMode="cover">
        <View style={styles.overlay}>
          {/* Top-right help */}
          <View style={styles.helpContainer}>
            <Pressable style={styles.helpPill}>
              <Text style={styles.helpText}>HELP</Text>
            </Pressable>
          </View>

          {/* Center biometric card */}
          <View style={styles.card}>
            <View style={styles.logoCircle}>
              <Image source={LOGO_IMAGE} style={styles.logoImage} resizeMode="contain" />
            </View>

            <View style={styles.titleBlock}>
              <Text style={styles.title}>Unlock</Text>
              <Text style={styles.subtitle}>your chocolate kitchen</Text>
            </View>

            <Pressable style={styles.fingerprintWrapper} onPress={runBiometric}>
              <Ionicons name="finger-print" size={52} color="rgba(255,255,255,0.95)" />
            </Pressable>
            <Text style={styles.fingerprintHint}>TOUCH SENSOR TO UNLOCK</Text>

            {/* Status messaging */}
            <View style={styles.statusBox}>
              {status === 'checking' && (
                <>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.statusText}>Checking biometrics…</Text>
                </>
              )}
              {status === 'prompting' && (
                <Text style={styles.statusText}>Use your fingerprint or Face ID</Text>
              )}
              {status === 'error' && <Text style={styles.errorText}>{message}</Text>}
              {status === 'unavailable' && <Text style={styles.errorText}>{message}</Text>}
            </View>
          </View>

          {/* Footer tagline */}
          <Text style={styles.footerText}>ARTISANAL GOLD STANDARD SECURITY</Text>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 5, 0, 0.65)',
    paddingHorizontal: 24,
    paddingTop: 46,
    paddingBottom: 32,
    justifyContent: 'space-between',
  },
  helpContainer: {
    alignItems: 'flex-end',
  },
  helpPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  helpText: {
    fontSize: 12,
    letterSpacing: 1.4,
    color: '#f4e5cf',
  },
  card: {
    borderRadius: 32,
    paddingVertical: 40,
    paddingHorizontal: 28,
    backgroundColor: 'rgba(20, 10, 0, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 230, 180, 0.4)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.35,
    shadowRadius: 40,
    elevation: 18,
    alignItems: 'center',
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255, 238, 210, 0.96)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },
  logoImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  titleBlock: {
    alignItems: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 34,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 0.4,
  },
  subtitle: {
    fontSize: 18,
    color: '#f1e1c8',
    marginTop: 4,
    fontStyle: 'italic',
  },
  statusBox: {
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  statusText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  errorText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
  },
  fingerprintWrapper: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  fingerprintHint: {
    fontSize: 11,
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.7)',
  },
  footerText: {
    fontSize: 10,
    letterSpacing: 2.4,
    color: 'rgba(255, 235, 205, 0.9)',
    textAlign: 'center',
  },
});
