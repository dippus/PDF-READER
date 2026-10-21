import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FileQuestion, FolderOpen } from 'lucide-react-native';
import { useGlassTheme } from '../../context/ThemeContext';
import { GlassSurface } from './GlassSurface';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: EmptyStateProps) => {
  const { theme } = useGlassTheme();

  return (
    <View style={styles.container}>
      <GlassSurface
        borderRadius={theme.radius.xl}
        style={styles.surface}
        intensity={30}
      >
        <View
          style={[
            styles.iconWrapper,
            {
              backgroundColor: theme.colors.accent + '20',
              borderColor: theme.colors.glassBorderStrong,
            },
          ]}
        >
          {icon || <FileQuestion size={36} color={theme.colors.accent} />}
        </View>

        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          {title}
        </Text>
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          {description}
        </Text>

        <View style={styles.actionRow}>
          {actionLabel && onAction && (
            <TouchableOpacity
              onPress={onAction}
              activeOpacity={0.8}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: theme.colors.accent,
                  borderRadius: theme.radius.md,
                },
              ]}
            >
              <FolderOpen size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.actionText}>{actionLabel}</Text>
            </TouchableOpacity>
          )}

          {secondaryActionLabel && onSecondaryAction && (
            <TouchableOpacity
              onPress={onSecondaryAction}
              activeOpacity={0.8}
              style={[
                styles.secondaryBtn,
                {
                  borderColor: theme.colors.glassBorder,
                  backgroundColor: theme.colors.glassSurfaceHover,
                  borderRadius: theme.radius.md,
                },
              ]}
            >
              <Text style={[styles.secondaryText, { color: theme.colors.textPrimary }]}>
                {secondaryActionLabel}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </GlassSurface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  surface: {
    width: '100%',
    maxWidth: 360,
    padding: 28,
    alignItems: 'center',
  },
  iconWrapper: {
    width: 68,
    height: 68,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  secondaryText: {
    fontWeight: '600',
    fontSize: 14,
  },
});
