import { AppText } from "@/components/ui";
import type { DraftPhoto } from "@/lib/usePhotoUploads";
import { colors, radius, spacing } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

const TILE = 88;

interface PhotoPickerProps {
  photos: DraftPhoto[];
  max: number;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
}

export function PhotoPicker({
  photos,
  max,
  onAdd,
  onRemove,
  onRetry,
}: PhotoPickerProps) {
  return (
    <View style={styles.grid}>
      {photos.map((photo) => (
        <View key={photo.id} style={styles.tile}>
          <Image
            source={{ uri: photo.localUri }}
            style={styles.image}
            contentFit="cover"
          />

          {photo.status === "uploading" ? (
            <View style={[styles.overlay, styles.uploading]}>
              <ActivityIndicator color={colors.onInk} />
            </View>
          ) : null}

          {photo.status === "error" ? (
            <Pressable
              onPress={() => onRetry(photo.id)}
              accessibilityRole="button"
              accessibilityLabel="Upload failed. Tap to try again"
              style={[styles.overlay, styles.failed]}
            >
              <Ionicons name="refresh" size={22} color={colors.danger} />
              <AppText variant="caption" color="danger">
                Retry
              </AppText>
            </Pressable>
          ) : null}

          <Pressable
            onPress={() => onRemove(photo.id)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Remove photo"
            style={styles.remove}
          >
            <Ionicons name="close" size={14} color={colors.onInk} />
          </Pressable>
        </View>
      ))}

      {photos.length < max ? (
        <Pressable
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel="Add photos"
          style={[styles.tile, styles.add]}
        >
          <Ionicons name="camera-outline" size={26} color={colors.ink} />
          <AppText variant="caption" color="ink">
            Add
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  tile: { width: TILE, height: TILE },
  image: {
    width: TILE,
    height: TILE,
    borderRadius: radius.md,
    backgroundColor: colors.champagne,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  uploading: { backgroundColor: "rgba(2, 44, 34, 0.55)" },
  failed: { backgroundColor: colors.dangerSoft },
  remove: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  add: {
    borderRadius: radius.md,
    backgroundColor: colors.champagne,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
});
