import React from 'react';
import { View, ViewProps } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface ThemedViewProps extends ViewProps {
  variant?: 'background' | 'surface' | 'elevated' | 'highlight';
}

export function ThemedView({ style, variant = 'background', ...props }: ThemedViewProps) {
  const { colors } = useTheme();

  const bg = {
    background: colors.background,
    surface: colors.surface,
    elevated: colors.surfaceElevated,
    highlight: colors.surfaceHighlight,
  }[variant];

  return <View style={[{ backgroundColor: bg }, style]} {...props} />;
}
