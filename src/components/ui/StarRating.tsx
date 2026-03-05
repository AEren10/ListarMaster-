import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../theme';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  onRate?: (rating: number) => void;
  readonly?: boolean;
}

export function StarRating({ rating, maxStars = 5, size = 16, onRate, readonly = true }: StarRatingProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: maxStars }, (_, i) => {
        const filled = i + 1 <= Math.round(rating);
        return readonly ? (
          <View key={i} style={[styles.star, { width: size, height: size }]}>
            <View style={[styles.starFill, { backgroundColor: filled ? Colors.yellow500 : Colors.slate200, borderRadius: size / 2 }]} />
          </View>
        ) : (
          <TouchableOpacity key={i} onPress={() => onRate?.(i + 1)} style={[styles.star, { width: size + 4, height: size + 4 }]}>
            <View style={[styles.starFill, { backgroundColor: i + 1 <= rating ? Colors.yellow500 : Colors.slate200, borderRadius: (size + 4) / 2 }]} />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  star: { alignItems: 'center', justifyContent: 'center' },
  starFill: { width: '80%', height: '80%' },
});
