import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// Replace with your own bakery image (e.g. require('@/assets/images/login-bg.jpg'))
const LOGIN_BACKGROUND = require('@/assets/images/splash-icon.png');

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
      <ImageBackground
        source={LOGIN_BACKGROUND}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {/* Dark overlay for readability */}
        <View style={styles.overlay} />
        <View style={styles.content}>
          <Text style={styles.title}>The Kacao Haus</Text>
          <Text style={styles.subtitle}>Home Bakery</Text>

          {status === 'prompting' && (
            <View style={styles.statusBox}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.statusText}>Use your fingerprint or face to unlock</Text>
            </View>
          )}

          {status === 'error' && (
            <View style={styles.statusBox}>
              <Text style={styles.errorText}>{message}</Text>
              <Pressable style={styles.button} onPress={runBiometric}>
                <Text style={styles.buttonText}>Try again</Text>
              </Pressable>
            </View>
          )}

          {status === 'unavailable' && (
            <View style={styles.statusBox}>
              <Text style={styles.errorText}>{message}</Text>
              <Pressable style={styles.button} onPress={() => router.replace('/(tabs)')}>
                <Text style={styles.buttonText}>Continue anyway</Text>
              </Pressable>
            </View>
          )}

          {status === 'checking' && (
            <View style={styles.statusBox}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.statusText}>Checking biometrics…</Text>
            </View>
          )}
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
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 48,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statusBox: {
    alignItems: 'center',
    gap: 16,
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
  button: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
