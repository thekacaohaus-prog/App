import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Brand assets
// Make sure this file exists: assets/images/icon.png (your cocoa house logo)
const LOGO_IMAGE = require('@/assets/images/icon.png');

const BIOMETRIC_KEY = 'biometricEnabled';

type Status = 'checking' | 'prompting' | 'success' | 'error' | 'unavailable';

export default function LoginScreen() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>('checking');
  const [message, setMessage] = useState('');

  const runBiometric = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      setStatus('unavailable');
      setMessage(
        !hasHardware
          ? 'This device does not support biometric authentication.'
          : 'No fingerprint or Face ID is set up on this device.'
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

      if (!cancelled) {
        runBiometric();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const showRetryButton = status === 'error';
  const showContinueButton = status === 'unavailable';

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.logoCircle}>
          <Image source={LOGO_IMAGE} style={styles.logoImage} resizeMode="contain" />
        </View>

        <View style={styles.titleBlock}>
          <Text style={styles.appName}>The Kacao Haus</Text>
          <Text style={styles.tagline}>Unlock your bakery dashboard</Text>
        </View>

        <Pressable style={styles.fingerprintWrapper} onPress={runBiometric}>
          <Ionicons name="finger-print" size={52} color="rgba(65, 36, 13, 0.95)" />
        </Pressable>
        <Text style={styles.fingerprintHint}>Touch sensor to unlock</Text>

        <View style={styles.statusBox}>
          {status === 'checking' && (
            <>
              <ActivityIndicator size="small" color="#41240d" />
              <Text style={styles.statusText}>Preparing secure access…</Text>
            </>
          )}
          {status === 'prompting' && (
            <Text style={styles.statusText}>Use your fingerprint or Face ID</Text>
          )}
          {status === 'error' && <Text style={styles.errorText}>{message}</Text>}
          {status === 'unavailable' && <Text style={styles.errorText}>{message}</Text>}
        </View>

        {showRetryButton && (
          <Pressable style={styles.secondaryButton} onPress={runBiometric}>
            <Text style={styles.secondaryButtonText}>Try again</Text>
          </Pressable>
        )}

        {showContinueButton && (
          <Pressable style={styles.tertiaryButton} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.tertiaryButtonText}>Continue without biometric</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f7f2ea', // warm cream
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    borderRadius: 28,
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: '#fdf8f1',
    borderWidth: 1,
    borderColor: 'rgba(153, 102, 51, 0.18)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.18,
    shadowRadius: 34,
    elevation: 14,
    alignItems: 'center',
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f3dfc8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  logoImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  titleBlock: {
    alignItems: 'center',
    marginBottom: 28,
  },
  appName: {
    fontSize: 26,
    fontWeight: '700',
    color: '#41240d', // deep cocoa
    letterSpacing: 0.4,
  },
  tagline: {
    marginTop: 6,
    fontSize: 15,
    color: '#7a5a3a',
  },
  fingerprintWrapper: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1,
    borderColor: 'rgba(65, 36, 13, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  fingerprintHint: {
    fontSize: 12,
    letterSpacing: 1.6,
    color: '#7a5a3a',
    textTransform: 'uppercase',
  },
  statusBox: {
    marginTop: 18,
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
  },
  statusText: {
    fontSize: 14,
    color: '#6b4c31',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#a03832',
    textAlign: 'center',
  },
  secondaryButton: {
    marginTop: 18,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(65, 36, 13, 0.35)',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#41240d',
  },
  tertiaryButton: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 18,
  },
  tertiaryButtonText: {
    fontSize: 13,
    color: '#8b6a49',
  },
});

