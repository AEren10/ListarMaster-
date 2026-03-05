import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Typography, Radius, Spacing } from '../../theme';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'primary' | 'neutral';

const config: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: Colors.emerald100, text: Colors.emerald600 },
  warning: { bg: Colors.amber100,   text: Colors.amber600   },
  error:   { bg: Colors.red100,     text: Colors.red500     },
  info:    { bg: '#dbeafe',         text: Colors.blue600    },
  primary: { bg: Colors.primaryMuted, text: Colors.primary  },
  neutral: { bg: Colors.slate100,   text: Colors.slate600   },
};

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

export function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  const { bg, text } = config[variant];
  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      <Text style={[styles.text, { color: text }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    letterSpacing: 0.5,
  },
});
