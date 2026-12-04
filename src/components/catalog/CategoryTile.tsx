import { CatalogPicture } from "@/components/catalog/CatalogPicture";
import { AppText } from "@/components/ui";
import { spacing } from "@/theme";
import type { CatalogCategory } from "@/types/api";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet } from "react-native";

const TILE = 104;

export function CategoryTile({ category }: { category: CatalogCategory }) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/catalog",
          params: { category: category.slug },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${category.name}, ${category.serviceCount} ${
        category.serviceCount === 1 ? "service" : "services"
      }`}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <CatalogPicture
        image={category.image}
        iconKey={category.iconKey}
        size={TILE}
      />
      <AppText variant="label" numberOfLines={2} style={styles.label}>
        {category.name}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { width: TILE },
  pressed: { opacity: 0.8 },
  label: { marginTop: spacing.sm },
});

// import { CatalogPicture } from "@/components/catalog/CatalogPicture";
// import { AppText } from "@/components/ui";
// import { colors, radius, spacing } from "@/theme";
// import type { CatalogCategory } from "@/types/api";
// import { useRouter } from "expo-router";
// import { Pressable, StyleSheet, View } from "react-native";

// const TILE = 84;

// export function CategoryTile({ category }: { category: CatalogCategory }) {
//   const router = useRouter();

//   return (
//     <Pressable
//       onPress={() =>
//         router.push({
//           pathname: "/catalog",
//           params: { category: category.slug },
//         })
//       }
//       accessibilityRole="button"
//       accessibilityLabel={`${category.name}, ${category.serviceCount} ${
//         category.serviceCount === 1 ? "service" : "services"
//       }`}
//       style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
//     >
//       <View style={styles.imageFrame}>
//         <CatalogPicture
//           image={category.image}
//           iconKey={category.iconKey}
//           size={TILE}
//         />
//       </View>
//       <AppText
//         variant="label"
//         color="text"
//         numberOfLines={2}
//         style={styles.label}
//       >
//         {category.name}
//       </AppText>
//     </Pressable>
//   );
// }

// const styles = StyleSheet.create({
//   tile: {
//     width: TILE + 12,
//     alignItems: "center",
//   },
//   pressed: {
//     opacity: 0.8,
//     transform: [{ scale: 0.98 }],
//   },
//   imageFrame: {
//     width: TILE,
//     height: TILE,
//     borderRadius: radius.pill,
//     overflow: "hidden",
//     borderWidth: 1,
//     borderColor: colors.line,
//     backgroundColor: colors.white,
//   },
//   label: {
//     marginTop: spacing.sm,
//     lineHeight: 18,
//     minHeight: 36,
//     textAlign: "center",
//   },
// });
