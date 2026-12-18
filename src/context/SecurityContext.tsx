import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { saveSecuritySettings, loadSecuritySettings } from '../services/storageService';
import { logAuditEvent } from '../services/auditService';

const PIN_KEY = 'document_reader_app_lock_pin';
interface SecurityContextType {
  isAppLocked: boolean; isUnlocked: boolean; isSecurityReady: boolean;
  unlockApp: (pin?: string) => Promise<boolean>; lockApp: () => void;
  isBiometricSupported: boolean; setAppLockEnabled: (enabled: boolean) => void;
  appLockPin: string | null; setAppLockPin: (pin: string | null) => Promise<void>;
}
const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export const SecurityProvider = ({ children }: { children: ReactNode }) => {
  const [isAppLocked, setIsAppLocked] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [isSecurityReady, setIsSecurityReady] = useState(false);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [appLockPin, setAppLockPinState] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [hardware, enrolled, settings, securePin] = await Promise.all([
          LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync(),
          loadSecuritySettings(), SecureStore.getItemAsync(PIN_KEY),
        ]);
        const supported = hardware && enrolled;
        setIsBiometricSupported(supported);
        // Migrate legacy plaintext PIN into the platform secure store, then remove it from AsyncStorage.
        let pin = securePin;
        if (!pin && settings?.pin) { pin = settings.pin; await SecureStore.setItemAsync(PIN_KEY, pin); }
        setAppLockPinState(pin);
        const enabled = !!settings?.appLockEnabled && (!!pin || supported);
        setIsAppLocked(enabled);
        setIsUnlocked(!enabled);
        await saveSecuritySettings({ appLockEnabled: enabled, pin: null });
      } catch {
        setIsBiometricSupported(false);
        setIsAppLocked(false);
        setIsUnlocked(true);
      } finally { setIsSecurityReady(true); }
    })();
  }, []);

  const unlockApp = useCallback(async (pin?: string) => {
    if (!isAppLocked) { setIsUnlocked(true); return true; }
    if (pin !== undefined) {
      if (appLockPin && pin === appLockPin) {
        setIsUnlocked(true);
        void logAuditEvent('AUTH', 'SECURE', 'App Unlocked via PIN', 'PIN verified against SecureStore.');
        return true;
      }
      void logAuditEvent('AUTH', 'WARNING', 'PIN Attempt Failed', 'Incorrect PIN entered for app unlock.');
      return false;
    }
    if (!isBiometricSupported) return false;
    try {
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock Document Reader', fallbackLabel: 'Enter PIN', disableDeviceFallback: true });
      if (result.success) {
        setIsUnlocked(true);
        void logAuditEvent('AUTH', 'SECURE', 'Biometrics Verification Success', 'Hardware biometric sensor authenticated.');
        return true;
      }
    } catch { /* User can retry with PIN. */ }
    return false;
  }, [isAppLocked, appLockPin, isBiometricSupported]);

  const lockApp = useCallback(() => {
    if (isAppLocked) {
      setIsUnlocked(false);
      void logAuditEvent('SECURITY', 'INFO', 'App Locked', 'Session locked on app background or manual trigger.');
    }
  }, [isAppLocked]);

  const setAppLockEnabled = useCallback((enabled: boolean) => {
    if (enabled && !appLockPin && !isBiometricSupported) return;
    setIsAppLocked(enabled); setIsUnlocked(!enabled);
    void saveSecuritySettings({ appLockEnabled: enabled, pin: null });
    void logAuditEvent('SECURITY', 'SECURE', `App Lock ${enabled ? 'Activated' : 'Deactivated'}`, `Authentication requirement toggled to ${enabled}.`);
  }, [appLockPin, isBiometricSupported]);

  const setAppLockPin = useCallback(async (pin: string | null) => {
    if (pin && !/^\d{4,8}$/.test(pin)) throw new Error('PIN must contain 4 to 8 digits.');
    if (pin) {
      await SecureStore.setItemAsync(PIN_KEY, pin);
    } else {
      await SecureStore.deleteItemAsync(PIN_KEY);
    }
    setAppLockPinState(pin);
    const nextEnabled = !pin && !isBiometricSupported ? false : isAppLocked;
    if (!nextEnabled && isAppLocked) {
      setIsAppLocked(false);
      setIsUnlocked(true);
    }
    await saveSecuritySettings({ appLockEnabled: nextEnabled, pin: null });
    void logAuditEvent('SECURITY', 'SECURE', pin ? 'App PIN Saved' : 'App PIN Removed', 'Keystore persistence updated.');
  }, [isAppLocked, isBiometricSupported]);

  return <SecurityContext.Provider value={{ isAppLocked, isUnlocked, isSecurityReady, unlockApp, lockApp, isBiometricSupported, setAppLockEnabled, appLockPin, setAppLockPin }}>{children}</SecurityContext.Provider>;
};
export const useSecurity = (): SecurityContextType => {
  const context = useContext(SecurityContext);
  if (!context) throw new Error('useSecurity must be used within a SecurityProvider');
  return context;
};
