import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Image, ActivityIndicator, StyleSheet, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../../lib/supabase';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../theme';

interface ImagePickerFieldProps {
  label: string;
  value: string | null;
  bucket: string;
  path: string;
  onUploaded: (url: string) => void;
  aspect?: [number, number];
}

export function ImagePickerField({
  label, value, bucket, path, onUploaded, aspect = [1, 1],
}: ImagePickerFieldProps) {
  const [uploading, setUploading] = useState(false);

  async function pick() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo access to upload images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect,
      quality: 0.8,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    setUploading(true);

    try {
      const ext = asset.uri.split('.').pop() ?? 'jpg';
      const filePath = `${path}.${ext}`;

      const response = await fetch(asset.uri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, blob, { upsert: true, contentType: `image/${ext}` });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
      onUploaded(data.publicUrl);
    } catch (e: any) {
      Alert.alert('Upload failed', e.message ?? 'Could not upload image');
    } finally {
      setUploading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity onPress={pick} style={styles.picker} disabled={uploading}>
        {uploading ? (
          <View style={styles.placeholder}>
            <ActivityIndicator color={Colors.primary} />
            <Text style={styles.hint}>Uploading...</Text>
          </View>
        ) : value ? (
          <View style={styles.preview}>
            <Image source={{ uri: value }} style={styles.image} />
            <View style={styles.changeBadge}>
              <Text style={styles.changeText}>Change</Text>
            </View>
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.plusIcon}>+</Text>
            <Text style={styles.hint}>Tap to upload</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.xs },
  label: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.slate700 },
  picker: {
    height: 120, borderRadius: Radius.lg, borderWidth: 1.5,
    borderColor: Colors.primaryBorder, borderStyle: 'dashed',
    overflow: 'hidden', backgroundColor: Colors.primaryMuted,
  },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  plusIcon: { fontSize: 32, color: Colors.primary, fontWeight: Typography.bold },
  hint: { fontSize: Typography.sm, color: Colors.slate500 },
  preview: { flex: 1 },
  image: { width: '100%', height: '100%' },
  changeBadge: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', paddingVertical: Spacing.xs,
    alignItems: 'center',
  },
  changeText: { color: Colors.white, fontSize: Typography.xs, fontWeight: Typography.semibold },
});
