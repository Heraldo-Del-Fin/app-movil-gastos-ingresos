import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { FONT_SIZE, FONT_WEIGHT } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

interface ThemedTextProps extends TextProps {
  variant?: 'display' | 'heading' | 'subheading' | 'body' | 'caption' | 'label';
  color?: string;
  weight?: keyof typeof FONT_WEIGHT;
}

export function ThemedText({
  style,
  variant = 'body',
  color,
  weight,
  ...props
}: ThemedTextProps) {
  const { colors } = useTheme();

  const variantColor = {
    display: colors.textPrimary,
    heading: colors.textPrimary,
    subheading: colors.textPrimary,
    body: colors.textPrimary,
    caption: colors.textSecondary,
    label: colors.textTertiary,
  }[variant];

  const variantStyle = {
    display: styles.display,
    heading: styles.heading,
    subheading: styles.subheading,
    body: styles.body,
    caption: styles.caption,
    label: styles.label,
  }[variant];

  return (
    <Text
      style={[
        variantStyle,
        { color: color ?? variantColor },
        weight ? { fontWeight: FONT_WEIGHT[weight] } : null,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  display: {
    fontSize: FONT_SIZE.display,
    fontWeight: FONT_WEIGHT.extrabold,
    letterSpacing: -1,
  },
  heading: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
    letterSpacing: -0.5,
  },
  subheading: {
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.semibold,
  },
  body: {
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.regular,
  },
  caption: {
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.regular,
  },
  label: {
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
});
