import { CategoryIcon } from "@/components/catalog/CategoryIcon";
import { AppText } from "@/components/ui";
import { cloudinaryFill } from "@/lib/cloudinary";
import { colors, radius, spacing } from "@/theme";
import type { CatalogCategory } from "@/types/api";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

export const CATEGORY_CARD_WIDTH = 152;
export const CATEGORY_CARD_HEIGHT = 204;

export function CategoryCard({ category }: { category: CatalogCategory }) {
  const router = useRouter();
  const count = category.serviceCount;
  const hasPhoto = !!category.image;

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/catalog",
          params: { category: category.slug },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${category.name}, ${count} ${count === 1 ? "service" : "services"}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {category.image ? (
        <>
          <Image
            source={{
              uri: cloudinaryFill(
                category.image.url,
                CATEGORY_CARD_WIDTH,
                CATEGORY_CARD_HEIGHT,
              ),
            }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={150}
            accessible={false}
          />
          {/* Keeps the name readable on bright photos */}
          <LinearGradient
            colors={["rgba(2, 44, 34, 0)", "rgba(2, 44, 34, 0.9)"]}
            style={styles.fade}
          />
        </>
      ) : (
        <View style={styles.iconWrap}>
          <CategoryIcon
            iconKey={category.iconKey}
            size={40}
            color={colors.ink}
          />
        </View>
      )}

      <View style={styles.text}>
        <AppText
          variant="h3"
          color={hasPhoto ? "onInk" : "ink"}
          numberOfLines={2}
        >
          {category.name}
        </AppText>
        <AppText
          variant="caption"
          color={hasPhoto ? "onInkMuted" : "textMuted"}
        >
          {count} {count === 1 ? "service" : "services"}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CATEGORY_CARD_WIDTH,
    height: CATEGORY_CARD_HEIGHT,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.champagne,
  },
  pressed: { transform: [{ scale: 0.98 }] },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: "62%" },
  iconWrap: { position: "absolute", top: spacing.lg, left: spacing.lg },
  text: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
  },
});
