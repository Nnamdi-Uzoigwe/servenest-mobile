import { AppText } from "@/components/ui";
import { cloudinaryFit, cloudinaryThumb } from "@/lib/cloudinary";
import { colors, radius, spacing } from "@/theme";
import type { BookingPhoto } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRef, useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    View,
    useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const THUMB = 80;

export function PhotoStrip({ photos }: { photos: BookingPhoto[] }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState<number | null>(null);
  const pager = useRef<ScrollView>(null);

  if (photos.length === 0) return null;

  return (
    <>
      <View style={styles.row}>
        {photos.map((photo, i) => (
          <Pressable
            key={photo.publicId}
            onPress={() => setIndex(i)}
            accessibilityRole="button"
            accessibilityLabel={`View photo ${i + 1} of ${photos.length}`}
          >
            <Image
              source={{ uri: cloudinaryThumb(photo.url, THUMB) }}
              style={styles.thumb}
              contentFit="cover"
            />
          </Pressable>
        ))}
      </View>

      <Modal
        visible={index !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setIndex(null)}
      >
        <View style={styles.viewer}>
          {/* Swipe between photos. The pager opens on the one that was tapped. */}
          <ScrollView
            ref={pager}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onLayout={() =>
              pager.current?.scrollTo({
                x: (index ?? 0) * width,
                animated: false,
              })
            }
          >
            {photos.map((photo) => (
              <View
                key={photo.publicId}
                style={{ width, height, justifyContent: "center" }}
              >
                <Image
                  source={{ uri: cloudinaryFit(photo.url, width) }}
                  style={{ width, height: height * 0.8 }}
                  contentFit="contain"
                />
              </View>
            ))}
          </ScrollView>

          <Pressable
            onPress={() => setIndex(null)}
            accessibilityRole="button"
            accessibilityLabel="Close photo"
            hitSlop={10}
            style={[styles.close, { top: insets.top + spacing.md }]}
          >
            <Ionicons name="close" size={22} color={colors.onInk} />
          </Pressable>

          {photos.length > 1 ? (
            <View style={[styles.hint, { bottom: insets.bottom + spacing.xl }]}>
              <AppText variant="caption" color="onInk">
                Swipe to see more
              </AppText>
            </View>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    backgroundColor: colors.champagne,
  },
  viewer: { flex: 1, backgroundColor: colors.inkDeep },
  close: {
    position: "absolute",
    right: spacing.xl,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: "rgba(248, 231, 201, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  hint: { position: "absolute", left: 0, right: 0, alignItems: "center" },
});
