import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { saveSecuritySettings, loadSecuritySettings } from '../services/storageService';

interface SecurityContextType {
  isAppLocked: boolean;
  isUnlocked: boolean;
  unlockApp: (pin?: string) => Promise<boolean>;
  lockApp: () => void;
  isBiometricSupported: boolean;
  setAppLockEnabled: (enabled: boolean) => void;
  appLockPin: string | null;
  setAppLockPin: (pin: string | null) => void;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export const SecurityProvider = ({ children }: { children: ReactNode }) => {
  const [isAppLocked, setIsAppLocked] = useState<boolean>(false);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(true);
  const [isBiometricSupported, setIsBiometricSupported] = useState<boolean>(false);
  const [appLockPin, setAppLockPinState] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        setIsBiometricSupported(compatible && enrolled);

        // Load stored security settings
        const settings = await loadSecuritySettings();
        if (settings) {
          setIsAppLocked(settings.appLockEnabled);
          setAppLockPinState(settings.pin);
          if (settings.appLockEnabled) {
            setIsUnlocked(false); // Lock on start if enabled
          }
        }
      } catch {
        setIsBiometricSupported(false);
      }
    })();
  }, []);

  const unlockApp = useCallback(async (pin?: string): Promise<boolean> => {
    if (!isAppLocked) {
      setIsUnlocked(true);
      return true;
    }

    if (pin && appLockPin && pin === appLockPin) {
      setIsUnlocked(true);
      return true;
    }

    if (isBiometricSupported) {
      try {
        const res = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Authenticate to access Document Reader',
          fallbackLabel: 'Enter PIN',
          disableDeviceFallback: false,
        });
        if (res.success) {
          setIsUnlocked(true);
          return true;
        }
      } catch {
        // Fallback to PIN
      }
    }

    return false;
  }, [isAppLocked, appLockPin, isBiometricSupported]);

  const lockApp = useCallback(() => {
    if (isAppLocked) {
      setIsUnlocked(false);
    }
  }, [isAppLocked]);

  const setAppLockEnabled = useCallback((enabled: boolean) => {
    setIsAppLocked(enabled);
    if (!enabled) {
      setIsUnlocked(true);
    }
    saveSecuritySettings({
      appLockEnabled: enabled,
      pin: appLockPin,
    });
  }, [appLockPin]);

  const setAppLockPin = useCallback((pin: string | null) => {
    setAppLockPinState(pin);
    saveSecuritySettings({
      appLockEnabled: isAppLocked,
      pin,
    });
  }, [isAppLocked]);

  return (
    <SecurityContext.Provider
      value={{
        isAppLocked,
        isUnlocked,
        unlockApp,
        lockApp,
        isBiometricSupported,
        setAppLockEnabled,
        appLockPin,
        setAppLockPin,
      }}
    >
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = (): SecurityContextType => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
};
