import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Files, Clock, Plus, Star, Settings } from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { GlassSurface } from './GlassSurface';
import { LinearGradient } from 'expo-linear-gradient';

export type TabId = 'home' | 'recents' | 'add' | 'favourites' | 'settings';

interface GlassTabBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onAddPress: () => void;
}

export const GlassTabBar = ({
  activeTab,
  onTabChange,
  onAddPress,
}: GlassTabBarProps) => {
  const { theme, isDark } = useGlassTheme();
  const insets = useSafeAreaInsets();

  const tabs: {
    id: TabId;
    label: string;
    icon: (color: string, focused: boolean) => React.ReactNode;
    isAddAction?: boolean;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      icon: (color) => <Files size={19} color={color} />,
    },
    {
      id: 'recents',
      label: 'Recents',
      icon: (color) => <Clock size={19} color={color} />,
    },
    {
      id: 'add',
      label: 'Open',
      icon: () => <Plus size={22} color="#FFFFFF" strokeWidth={2.5} />,
      isAddAction: true,
    },
    {
      id: 'favourites',
      label: 'Favourites',
      icon: (color, focused) => (
        <Star
          size={19}
          color={color}
          fill={focused ? '#F59E0B' : 'transparent'}
        />
      ),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: (color) => <Settings size={19} color={color} />,
    },
  ];

  return (
    <View style={[styles.outerContainer, { bottom: Math.max(12, insets.bottom + 8) }]}>
      <GlassSurface
        borderRadius={28}
        borderWidth={1}
        style={styles.bar}
        intensity={65}
        elevated
      >
        {tabs.map((tab) => {
          const isFocused = activeTab === tab.id;
          const color = isFocused ? theme.colors.accent : theme.colors.textSecondary;

          if (tab.isAddAction) {
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={onAddPress}
                activeOpacity={0.8}
                style={styles.addButtonWrapper}
              >
                <LinearGradient
                  colors={['#38BDF8', '#2563EB']}
                  style={styles.addButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  {tab.icon(color, isFocused)}
                </LinearGradient>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => onTabChange(tab.id)}
              activeOpacity={0.7}
              style={[
                styles.tabItem,
                isFocused && [
                  styles.activeTabItem,
                  {
                    backgroundColor: isDark
                      ? 'rgba(56, 189, 248, 0.16)'
                      : 'rgba(2, 132, 199, 0.12)',
                    borderColor: isDark
                      ? 'rgba(56, 189, 248, 0.32)'
                      : 'rgba(2, 132, 199, 0.22)',
                  },
                ],
              ]}
            >
              {tab.icon(color, isFocused)}
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color,
                    fontWeight: isFocused ? '700' : '500',
                  },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </GlassSurface>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 99,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 6,
    paddingHorizontal: 8,
    width: '100%',
    maxWidth: 480,
    height: 64,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 5,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeTabItem: {
    borderWidth: 1,
  },
  tabLabel: {
    fontSize: 10,
  },
  addButtonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 6,
  },
});
