import React from 'react';
import { View, Image, StyleSheet, ViewStyle } from 'react-native';

interface AppLogoProps {
  size?: number;
  style?: ViewStyle;
}

export const AppLogo = ({ size = 36, style }: AppLogoProps) => {
  const borderRadius = Math.round(size * 0.22); // Accurate squircle corner radius

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius,
        },
        style,
      ]}
    >
      <Image
        source={require('../../../assets/logo.png')}
        style={{
          width: size,
          height: size,
          borderRadius,
        }}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
});
