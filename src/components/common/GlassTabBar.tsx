import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Files, Clock, PlusCircle, Star, Settings } from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { GlassSurface } from './GlassSurface';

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
  const { theme } = useGlassTheme();

  const tabs: Array<{
    id: TabId;
    label: string;
    icon: (color: string, focused: boolean) => React.ReactNode;
    isAddAction?: boolean;
  }> = [
    {
      id: 'home',
      label: 'Home',
      icon: (color) => <Files size={20} color={color} />,
    },
    {
      id: 'recents',
      label: 'Recents',
      icon: (color) => <Clock size={20} color={color} />,
    },
    {
      id: 'add',
      label: 'Open',
      icon: () => <PlusCircle size={28} color="#FFFFFF" fill={theme.colors.accent} />,
      isAddAction: true,
    },
    {
      id: 'favourites',
      label: 'Favourites',
      icon: (color, focused) => (
        <Star
          size={20}
          color={color}
          fill={focused ? '#F59E0B' : 'transparent'}
        />
      ),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: (color) => <Settings size={20} color={color} />,
    },
  ];

  return (
    <View style={styles.outerContainer}>
      <GlassSurface
        borderRadius={theme.radius.xl}
        borderWidth={1}
        style={styles.bar}
        intensity={55}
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
                style={styles.addButton}
              >
                {tab.icon(color, isFocused)}
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => onTabChange(tab.id)}
              activeOpacity={0.7}
              style={styles.tabItem}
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
    paddingVertical: 8,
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
  },
  tabLabel: {
    fontSize: 10,
  },
  addButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
