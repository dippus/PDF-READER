import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Linking, BackHandler, AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useGlassTheme } from './src/context/ThemeContext';
import { SecurityProvider, useSecurity } from './src/context/SecurityContext';
import { DocumentProvider, useDocuments } from './src/context/DocumentContext';
import { GlassTabBar, TabId } from './src/components/common/GlassTabBar';
import { GlassBackground } from './src/components/common/GlassBackground';
import { HomeScreen } from './src/screens/HomeScreen';
import { RecentsScreen } from './src/screens/RecentsScreen';
import { FavouritesScreen } from './src/screens/FavouritesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { DocumentViewerScreen } from './src/screens/DocumentViewerScreen';
import { AppLockModal } from './src/components/settings/AppLockModal';

import { ErrorBoundary } from './src/components/common/ErrorBoundary';

function MainApp() {
  const { isDark } = useGlassTheme();
  const { lockApp, isSecurityReady } = useSecurity();
  const { activeDocument, closeDocument, importDocument, openDocumentFromExternalUri } = useDocuments();
  const [activeTab, setActiveTab] = useState<TabId>('home');

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') lockApp();
    });
    return () => sub.remove();
  }, [lockApp]);

  // Handle Android hardware/gesture back press properly
  useEffect(() => {
    const onBackPress = () => {
      // 1. If viewing a document, go back to the previous screen instead of exiting app
      if (activeDocument) {
        closeDocument();
        return true;
      }
      // 2. If on another tab, return to home tab first
      if (activeTab !== 'home') {
        setActiveTab('home');
        return true;
      }
      // 3. Otherwise let system exit
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, [activeDocument, closeDocument, activeTab]);

  // Handle incoming file intents (e.g., opened from WhatsApp, File Manager, Browser)
  useEffect(() => {
    let isSubscribed = true;

    Linking.getInitialURL()
      .then((url) => {
        if (isSubscribed && url) {
          openDocumentFromExternalUri(url);
        }
      })
      .catch(() => {});

    const subscription = Linking.addEventListener('url', (event) => {
      if (event.url) {
        openDocumentFromExternalUri(event.url);
      }
    });

    return () => {
      isSubscribed = false;
      subscription.remove();
    };
  }, [openDocumentFromExternalUri]);

  // If a document is currently open, render the full-screen Viewer edge-to-edge
  if (!isSecurityReady) {
    return (
      <GlassBackground>
        <View style={styles.container} />
      </GlassBackground>
    );
  }
  if (activeDocument) {
    return (
      <GlassBackground>
        <SafeAreaView
          style={styles.container}
          edges={['left', 'right']}
        >
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <DocumentViewerScreen key={activeDocument.id} document={activeDocument} onBack={closeDocument} />
          <AppLockModal />
        </SafeAreaView>
      </GlassBackground>
    );
  }

  return (
    <GlassBackground>
      <SafeAreaView
        style={styles.container}
        edges={['top', 'left', 'right']}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />

        {/* Screen Views */}
        <View style={styles.content}>
          {activeTab === 'home' && <HomeScreen />}
          {activeTab === 'recents' && <RecentsScreen />}
          {activeTab === 'favourites' && <FavouritesScreen />}
          {activeTab === 'settings' && <SettingsScreen />}
        </View>

        {/* Floating Bottom Glass Tab Bar */}
        <GlassTabBar
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          onAddPress={importDocument}
        />

        {/* App Lock Authentication Modal */}
        <AppLockModal />
      </SafeAreaView>
    </GlassBackground>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <ThemeProvider>
          <SecurityProvider>
            <DocumentProvider>
              <MainApp />
            </DocumentProvider>
          </SecurityProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
