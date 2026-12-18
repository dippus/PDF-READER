import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Fingerprint, Delete } from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { useSecurity } from '../../context/SecurityContext';
import { GlassSurface } from '../common/GlassSurface';
import { GlassBackground } from '../common/GlassBackground';
import { AppLogo } from '../common/AppLogo';

export const AppLockModal = () => {
  const { theme } = useGlassTheme();
  const { isAppLocked, isUnlocked, unlockApp, isBiometricSupported, appLockPin } = useSecurity();
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  if (!isAppLocked || isUnlocked) return null;

  const handleDigit = async (d: string) => {
    setErrorMsg(false);
    const requiredLength = appLockPin?.length || 4;
    if (pin.length < requiredLength) {
      const nextPin = pin + d;
      setPin(nextPin);
      if (nextPin.length === requiredLength) {
        const success = await unlockApp(nextPin);
        if (!success) {
          setErrorMsg(true);
          if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
          resetTimerRef.current = setTimeout(() => {
            setPin('');
            setErrorMsg(false);
          }, 800);
        }
      }
    }
  };

  const handleDelete = () => {
    setErrorMsg(false);
    setPin((p) => p.slice(0, -1));
  };

  const handleBiometricPress = async () => {
    await unlockApp();
  };

  return (
    <Modal visible={!isUnlocked} transparent animationType="fade">
      <GlassBackground>
        <View style={styles.container}>
          <GlassSurface
            borderRadius={theme.radius.xl}
            borderWidth={1}
            style={styles.card}
            intensity={65}
            elevated
          >
          <AppLogo size={56} style={{ marginBottom: 16 }} />

          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Document Reader Locked
          </Text>
          <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
            Enter your security PIN or use Biometrics to access your documents.
          </Text>

          {/* PIN Dots */}
          <View style={styles.dotsRow}>
            {Array.from({ length: appLockPin?.length || 4 }, (_, i) => i).map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    borderColor: errorMsg ? theme.colors.danger : theme.colors.accent,
                    backgroundColor:
                      pin.length > i
                        ? errorMsg
                          ? theme.colors.danger
                          : theme.colors.accent
                        : 'transparent',
                  },
                ]}
              />
            ))}
          </View>

          {errorMsg && (
            <Text style={[styles.errorText, { color: theme.colors.danger }]}>
              Incorrect PIN. Try again.
            </Text>
          )}

          {/* Numeric Keypad */}
          <View style={styles.keypad}>
            {[
              ['1', '2', '3'],
              ['4', '5', '6'],
              ['7', '8', '9'],
              ['bio', '0', 'del'],
            ].map((row, rIdx) => (
              <View key={rIdx} style={styles.keypadRow}>
                {row.map((item) => {
                  if (item === 'bio') {
                    return (
                      <TouchableOpacity
                        key={item}
                        onPress={handleBiometricPress}
                        disabled={!isBiometricSupported}
                        style={[styles.keyBtn, !isBiometricSupported && { opacity: 0.2 }]}
                      >
                        <Fingerprint size={24} color={theme.colors.accent} />
                      </TouchableOpacity>
                    );
                  }
                  if (item === 'del') {
                    return (
                      <TouchableOpacity
                        key={item}
                        onPress={handleDelete}
                        style={styles.keyBtn}
                      >
                        <Delete size={20} color={theme.colors.textSecondary} />
                      </TouchableOpacity>
                    );
                  }
                  return (
                    <TouchableOpacity
                      key={item}
                      onPress={() => handleDigit(item)}
                      style={[
                        styles.keyBtn,
                        { backgroundColor: theme.colors.glassSurfaceHover },
                      ]}
                    >
                      <Text style={[styles.keyText, { color: theme.colors.textPrimary }]}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        </GlassSurface>
      </View>
    </GlassBackground>
  </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    padding: 28,
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
  },
  desc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 16,
  },
  keypad: {
    width: '100%',
    gap: 12,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  keyBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: 22,
    fontWeight: '700',
  },
});
