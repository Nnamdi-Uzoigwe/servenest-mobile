// import { CatalogPicture } from "@/components/catalog/CatalogPicture";
// import { AppText } from "@/components/ui";
// import { useCategoryLookup } from "@/lib/catalog";
// import { formatDuration, formatNaira } from "@/lib/money";
// import { colors, radius, spacing } from "@/theme";
// import type { CatalogService } from "@/types/api";
// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";

// const IMAGE_HEIGHT = 170;

// export function FeaturedServiceCard({ service }: { service: CatalogService }) {
//   const router = useRouter();
//   const { width } = useWindowDimensions();
//   const cardWidth = width - spacing.xl * 2;
//   const categoryImage = useCategoryLookup().get(service.category._id)?.image;

//   return (
//     <Pressable
//       onPress={() =>
//         router.push({
//           pathname: "/catalog/[slug]",
//           params: { slug: service.slug },
//         })
//       }
//       accessibilityRole="button"
//       accessibilityLabel={`${service.name}, from ${formatNaira(service.startingPrice)}`}
//       style={({ pressed }) => [styles.card, pressed && styles.pressed]}
//     >
//       <View style={[styles.imageFrame, { width: cardWidth }]}>
//         <View style={{ marginTop: -(cardWidth - IMAGE_HEIGHT) / 2 }}>
//           <CatalogPicture
//             image={service.image}
//             fallbackImage={categoryImage}
//             iconKey={service.category.iconKey}
//             size={cardWidth}
//           />
//         </View>
//       </View>

//       <View style={styles.content}>
//         <View style={styles.textBlock}>
//           <AppText variant="caption" color="textMuted" numberOfLines={1}>
//             {service.category.name}
//           </AppText>
//           <AppText
//             variant="h3"
//             color="text"
//             numberOfLines={2}
//             style={styles.title}
//           >
//             {service.name}
//           </AppText>
//           <View style={styles.footer}>
//             <View style={styles.pricePill}>
//               <AppText variant="bodyMedium" color="ink">
//                 From {formatNaira(service.startingPrice)}
//               </AppText>
//             </View>
//             <AppText variant="caption" color="textSubtle">
//               ~{formatDuration(service.estimatedDurationMinutes)}
//             </AppText>
//           </View>
//           {!service.isAvailable ? (
//             <View style={styles.paused}>
//               <AppText variant="caption" color="warning">
//                 Not taking bookings right now
//               </AppText>
//             </View>
//           ) : null}
//         </View>

//         <View style={styles.chevronBadge}>
//           <Ionicons name="arrow-forward" size={16} color={colors.champagne} />
//         </View>
//       </View>
//     </Pressable>
//   );
// }

// const styles = StyleSheet.create({
//   card: {
//     borderRadius: radius.lg,
//     backgroundColor: colors.white,
//     borderWidth: 1,
//     borderColor: colors.line,
//     overflow: "hidden",
//   },
//   pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
//   imageFrame: {
//     height: IMAGE_HEIGHT,
//     overflow: "hidden",
//     backgroundColor: colors.paper,
//   },
//   content: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.md,
//     padding: spacing.lg,
//   },
//   textBlock: { flex: 1 },
//   title: { marginTop: 2 },
//   footer: {
//     flexDirection: "row",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: spacing.sm,
//     marginTop: spacing.sm,
//   },
//   pricePill: {
//     paddingHorizontal: spacing.sm,
//     paddingVertical: 3,
//     borderRadius: radius.pill,
//     backgroundColor: colors.champagne,
//   },
//   paused: {
//     alignSelf: "flex-start",
//     marginTop: spacing.sm,
//     paddingHorizontal: spacing.sm,
//     paddingVertical: 2,
//     borderRadius: radius.pill,
//     backgroundColor: colors.warningSoft,
//   },
//   chevronBadge: {
//     width: 36,
//     height: 36,
//     borderRadius: radius.pill,
//     backgroundColor: colors.ink,
//     alignItems: "center",
//     justifyContent: "center",
//   },
// });

import { CategoryIcon } from "@/components/catalog/CategoryIcon";
import { AppText } from "@/components/ui";
import { useCategoryLookup } from "@/lib/catalog";
import { cloudinaryFill } from "@/lib/cloudinary";
import { formatDuration, formatNaira } from "@/lib/money";
import { colors, layout, radius, spacing } from "@/theme";
import type { CatalogService } from "@/types/api";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";

// The lead card of the popular services: the photo, the name and the price in one glance
export function FeaturedServiceCard({ service }: { service: CatalogService }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const categoryImage = useCategoryLookup().get(service.category._id)?.image;
  const image = service.image ?? categoryImage;

  const cardWidth = width - layout.screenPadding * 2;
  const cardHeight = Math.round(cardWidth * 0.66);

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/catalog/[slug]",
          params: { slug: service.slug },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${service.name}, from ${formatNaira(service.startingPrice)}`}
      style={({ pressed }) => [
        styles.card,
        { height: cardHeight },
        pressed && styles.pressed,
      ]}
    >
      {image ? (
        <>
          <Image
            source={{ uri: cloudinaryFill(image.url, cardWidth, cardHeight) }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={150}
            accessible={false}
          />
          <LinearGradient
            colors={["rgba(2, 44, 34, 0)", "rgba(2, 44, 34, 0.92)"]}
            style={styles.fade}
          />
        </>
      ) : (
        <View style={styles.iconWrap}>
          <CategoryIcon
            iconKey={service.category.iconKey}
            size={56}
            color={colors.ink}
          />
        </View>
      )}

      {!service.isAvailable ? (
        <View style={styles.paused}>
          <AppText variant="caption" color="warning">
            Not taking bookings right now
          </AppText>
        </View>
      ) : null}

      <View style={styles.text}>
        <AppText variant="caption" color={image ? "onInkMuted" : "textMuted"}>
          {service.category.name}
        </AppText>
        <AppText variant="h2" color={image ? "onInk" : "ink"} numberOfLines={2}>
          {service.name}
        </AppText>
        <AppText
          variant="bodyMedium"
          color={image ? "onInk" : "ink"}
          style={styles.price}
        >
          From {formatNaira(service.startingPrice)}
          <AppText variant="caption" color={image ? "onInkMuted" : "textMuted"}>
            {"   "}About {formatDuration(service.estimatedDurationMinutes)}
          </AppText>
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    overflow: "hidden",
    backgroundColor: colors.champagne,
  },
  pressed: { transform: [{ scale: 0.99 }] },
  fade: { position: "absolute", left: 0, right: 0, bottom: 0, height: "70%" },
  iconWrap: { position: "absolute", top: spacing.xl, right: spacing.xl },
  paused: {
    position: "absolute",
    top: spacing.lg,
    left: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.warningSoft,
  },
  text: {
    position: "absolute",
    left: spacing.xl,
    right: spacing.xl,
    bottom: spacing.xl,
  },
  price: { marginTop: spacing.xs },
});
