import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useGlassTheme } from './src/context/ThemeContext';
import { SecurityProvider } from './src/context/SecurityContext';
import { DocumentProvider, useDocuments } from './src/context/DocumentContext';
import { GlassTabBar, TabId } from './src/components/common/GlassTabBar';
import { HomeScreen } from './src/screens/HomeScreen';
import { RecentsScreen } from './src/screens/RecentsScreen';
import { FavouritesScreen } from './src/screens/FavouritesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { DocumentViewerScreen } from './src/screens/DocumentViewerScreen';
import { AppLockModal } from './src/components/settings/AppLockModal';

function MainApp() {
  const { theme, isDark } = useGlassTheme();
  const { activeDocument, closeDocument, importDocument } = useDocuments();
  const [activeTab, setActiveTab] = useState<TabId>('home');

  // If a document is currently open, render the full-screen Viewer
  if (activeDocument) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        edges={['top', 'left', 'right']}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <DocumentViewerScreen document={activeDocument} onBack={closeDocument} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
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
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SecurityProvider>
          <DocumentProvider>
            <MainApp />
          </DocumentProvider>
        </SecurityProvider>
      </ThemeProvider>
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
