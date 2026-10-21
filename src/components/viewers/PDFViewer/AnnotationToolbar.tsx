import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import {
  PenTool,
  Highlighter,
  Underline,
  MessageSquare,
  Eraser,
  Download,
  X,
} from 'lucide-react-native';
import { useGlassTheme } from '../../../context/ThemeContext';
import { GlassSurface } from '../../common/GlassSurface';

export type AnnotationTool = 'none' | 'draw' | 'highlight' | 'underline' | 'note' | 'erase';

interface AnnotationToolbarProps {
  activeTool: AnnotationTool;
  onSelectTool: (tool: AnnotationTool) => void;
  activeColor: string;
  onSelectColor: (color: string) => void;
  onFlattenExport: () => void;
  onClose: () => void;
}

const PALETTE = ['#FFEB3B', '#4CAF50', '#2196F3', '#FF5722', '#9C27B0'];

export const AnnotationToolbar = ({
  activeTool,
  onSelectTool,
  activeColor,
  onSelectColor,
  onFlattenExport,
  onClose,
}: AnnotationToolbarProps) => {
  const { theme } = useGlassTheme();

  return (
    <View style={styles.floatingContainer}>
      <GlassSurface
        borderRadius={theme.radius.xl}
        borderWidth={1}
        style={styles.surface}
        intensity={60}
        elevated
      >
        {/* Tool Buttons */}
        <View style={styles.toolRow}>
          <TouchableOpacity
            onPress={() => onSelectTool(activeTool === 'draw' ? 'none' : 'draw')}
            style={[
              styles.toolBtn,
              activeTool === 'draw' && {
                backgroundColor: theme.colors.accent + '33',
                borderColor: theme.colors.accent,
              },
            ]}
          >
            <PenTool
              size={18}
              color={activeTool === 'draw' ? theme.colors.accent : theme.colors.textPrimary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onSelectTool(activeTool === 'highlight' ? 'none' : 'highlight')}
            style={[
              styles.toolBtn,
              activeTool === 'highlight' && {
                backgroundColor: theme.colors.accent + '33',
                borderColor: theme.colors.accent,
              },
            ]}
          >
            <Highlighter
              size={18}
              color={activeTool === 'highlight' ? theme.colors.accent : theme.colors.textPrimary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onSelectTool(activeTool === 'underline' ? 'none' : 'underline')}
            style={[
              styles.toolBtn,
              activeTool === 'underline' && {
                backgroundColor: theme.colors.accent + '33',
                borderColor: theme.colors.accent,
              },
            ]}
          >
            <Underline
              size={18}
              color={activeTool === 'underline' ? theme.colors.accent : theme.colors.textPrimary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onSelectTool(activeTool === 'note' ? 'none' : 'note')}
            style={[
              styles.toolBtn,
              activeTool === 'note' && {
                backgroundColor: theme.colors.accent + '33',
                borderColor: theme.colors.accent,
              },
            ]}
          >
            <MessageSquare
              size={18}
              color={activeTool === 'note' ? theme.colors.accent : theme.colors.textPrimary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onSelectTool(activeTool === 'erase' ? 'none' : 'erase')}
            style={[
              styles.toolBtn,
              activeTool === 'erase' && {
                backgroundColor: theme.colors.danger + '33',
                borderColor: theme.colors.danger,
              },
            ]}
          >
            <Eraser
              size={18}
              color={activeTool === 'erase' ? theme.colors.danger : theme.colors.textPrimary}
            />
          </TouchableOpacity>

          <View style={[styles.vDivider, { backgroundColor: theme.colors.divider }]} />

          {/* Flatten and Export Copy */}
          <TouchableOpacity
            onPress={onFlattenExport}
            style={[styles.toolBtn, styles.exportBtn]}
          >
            <Download size={18} color={theme.colors.accent} />
          </TouchableOpacity>

          {/* Close Toolbar */}
          <TouchableOpacity onPress={onClose} style={styles.toolBtn}>
            <X size={18} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Color Palette (active when drawing or highlighting) */}
        {activeTool !== 'none' && activeTool !== 'erase' && (
          <View style={styles.colorRow}>
            <Text style={[styles.colorLabel, { color: theme.colors.textSecondary }]}>
              Color:
            </Text>
            {PALETTE.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => onSelectColor(c)}
                style={[
                  styles.colorDot,
                  { backgroundColor: c },
                  activeColor === c && {
                    borderColor: '#FFFFFF',
                    borderWidth: 2,
                    transform: [{ scale: 1.2 }],
                  },
                ]}
              />
            ))}
          </View>
        )}
      </GlassSurface>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    bottom: 84,
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 100,
  },
  surface: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    maxWidth: 420,
    width: '100%',
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toolBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vDivider: {
    width: 1,
    height: 24,
    marginHorizontal: 4,
  },
  exportBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
  },
  colorLabel: {
    fontSize: 12,
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});
