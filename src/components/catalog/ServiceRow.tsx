// import { CatalogPicture } from "@/components/catalog/CatalogPicture";
// import { AppText } from "@/components/ui";
// import { useCategoryLookup } from "@/lib/catalog";
// import { formatDuration, formatNaira } from "@/lib/money";
// import { colors, radius, spacing } from "@/theme";
// import type { CatalogService } from "@/types/api";
// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import { Pressable, StyleSheet, View } from "react-native";

// export function ServiceRow({ service }: { service: CatalogService }) {
//   const router = useRouter();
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
//       style={({ pressed }) => [styles.row, pressed && styles.pressed]}
//     >
//       <CatalogPicture
//         image={service.image}
//         fallbackImage={categoryImage}
//         iconKey={service.category.iconKey}
//         size={72}
//       />

//       <View style={styles.text}>
//         <AppText variant="h3" numberOfLines={2}>
//           {service.name}
//         </AppText>
//         <AppText variant="caption" color="textMuted" numberOfLines={1}>
//           {service.category.name}
//         </AppText>

//         <View style={styles.meta}>
//           <AppText variant="bodyMedium" color="ink">
//             From {formatNaira(service.startingPrice)}
//           </AppText>
//           <AppText variant="caption" color="textSubtle">
//             About {formatDuration(service.estimatedDurationMinutes)}
//           </AppText>
//         </View>

//         {!service.isAvailable ? (
//           <View style={styles.paused}>
//             <AppText variant="caption" color="warning">
//               Not taking bookings right now
//             </AppText>
//           </View>
//         ) : null}
//       </View>

//       <Ionicons name="chevron-forward" size={20} color={colors.textSubtle} />
//     </Pressable>
//   );
// }

// const styles = StyleSheet.create({
//   row: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.lg,
//     paddingVertical: spacing.lg,
//     borderBottomWidth: 1,
//     borderBottomColor: colors.line,
//   },
//   pressed: { backgroundColor: colors.paper },
//   text: { flex: 1 },
//   meta: { marginTop: spacing.xs },
//   paused: {
//     alignSelf: "flex-start",
//     marginTop: spacing.sm,
//     paddingHorizontal: spacing.sm,
//     paddingVertical: 2,
//     borderRadius: radius.pill,
//     backgroundColor: colors.warningSoft,
//   },
// });

import { CatalogPicture } from "@/components/catalog/CatalogPicture";
import { AppText } from "@/components/ui";
import { useCategoryLookup } from "@/lib/catalog";
import { formatDuration, formatNaira } from "@/lib/money";
import { colors, radius, spacing } from "@/theme";
import type { CatalogService } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

export function ServiceRow({ service }: { service: CatalogService }) {
  const router = useRouter();
  const categoryImage = useCategoryLookup().get(service.category._id)?.image;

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
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.thumbFrame}>
        <CatalogPicture
          image={service.image}
          fallbackImage={categoryImage}
          iconKey={service.category.iconKey}
          size={76}
        />
      </View>

      <View style={styles.content}>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {service.category.name}
        </AppText>

        <AppText
          variant="h3"
          color="text"
          numberOfLines={1}
          style={styles.title}
        >
          {service.name}
        </AppText>

        <View style={styles.metaRow}>
          <AppText variant="bodyMedium" color="ink">
            From {formatNaira(service.startingPrice)}
          </AppText>
          <AppText variant="caption" color="textSubtle">
            • ~{formatDuration(service.estimatedDurationMinutes)}
          </AppText>
        </View>

        {!service.isAvailable ? (
          <View style={styles.paused}>
            <AppText variant="caption" color="warning">
              Not taking bookings right now
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.chevronBadge}>
        <Ionicons name="chevron-forward" size={16} color={colors.ink} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  pressed: {
    backgroundColor: colors.field,
  },
  thumbFrame: {
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: colors.paper,
  },
  content: {
    flex: 1,
  },
  title: {
    marginTop: 1,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  paused: {
    alignSelf: "flex-start",
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.warningSoft,
  },
  chevronBadge: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
});
