// import { CategoryTile } from "@/components/catalog/CategoryTile";
// import { ErrorNotice } from "@/components/catalog/ErrorNotice";
// import { ServiceRow } from "@/components/catalog/ServiceRow";
// import { AppText, Button, EmptyState, Loader } from "@/components/ui";
// import { useCategories, useFeaturedServices } from "@/lib/catalog";
// import { colors, layout, radius, spacing } from "@/theme";
// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import { Pressable, ScrollView, StyleSheet, View } from "react-native";

// function SearchPill() {
//   const router = useRouter();

//   return (
//     <Pressable
//       onPress={() =>
//         router.push({ pathname: "/catalog", params: { focus: "1" } })
//       }
//       accessibilityRole="search"
//       accessibilityLabel="Search services"
//       style={styles.search}
//     >
//       <Ionicons name="search-outline" size={20} color={colors.textSubtle} />
//       <AppText variant="body" color="textSubtle">
//         Search plumbing, cleaning, repairs
//       </AppText>
//     </Pressable>
//   );
// }

// function SectionHeader({
//   title,
//   actionLabel,
//   onAction,
// }: {
//   title: string;
//   actionLabel?: string;
//   onAction?: () => void;
// }) {
//   return (
//     <View style={styles.sectionHeader}>
//       <AppText variant="h2">{title}</AppText>
//       {actionLabel && onAction ? (
//         <Pressable onPress={onAction} hitSlop={10}>
//           <AppText variant="bodyMedium" color="ink">
//             {actionLabel}
//           </AppText>
//         </Pressable>
//       ) : null}
//     </View>
//   );
// }

// // The catalogue sections shared by the customer Home and the guest home
// export function CatalogHome() {
//   const router = useRouter();
//   const categories = useCategories();
//   const featured = useFeaturedServices();

//   const loading = categories.isLoading || featured.isLoading;
//   const failed = categories.isError || featured.isError;
//   const visibleCategories = (categories.data ?? []).filter(
//     (c) => c.serviceCount > 0,
//   );
//   const popular = featured.data ?? [];

//   return (
//     <View>
//       <SearchPill />

//       {failed ? (
//         <ErrorNotice
//           onRetry={() => {
//             void categories.refetch();
//             void featured.refetch();
//           }}
//         />
//       ) : null}

//       {loading ? <Loader /> : null}

//       {visibleCategories.length > 0 ? (
//         <View style={styles.section}>
//           <SectionHeader
//             title="Categories"
//             actionLabel="See all"
//             onAction={() => router.push("/catalog")}
//           />
//           {/* Runs to the screen edges, so the next tile peeks in and hints that it scrolls */}
//           <ScrollView
//             horizontal
//             showsHorizontalScrollIndicator={false}
//             style={styles.rail}
//             contentContainerStyle={styles.railContent}
//           >
//             {visibleCategories.map((category) => (
//               <CategoryTile key={category._id} category={category} />
//             ))}
//           </ScrollView>
//         </View>
//       ) : null}

//       {popular.length > 0 ? (
//         <View style={styles.section}>
//           <SectionHeader title="Popular services" />
//           <View>
//             {popular.map((service) => (
//               <ServiceRow key={service._id} service={service} />
//             ))}
//           </View>
//         </View>
//       ) : null}

//       {!loading && !failed && visibleCategories.length === 0 ? (
//         <EmptyState
//           icon="construct-outline"
//           title="No services yet"
//           message="Services will show up here as soon as they are added."
//         />
//       ) : null}

//       {visibleCategories.length > 0 ? (
//         <Button
//           title="Browse all services"
//           variant="tonal"
//           onPress={() => router.push("/catalog")}
//           style={styles.browseAll}
//         />
//       ) : null}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   search: {
//     height: layout.inputHeight,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.md,
//     paddingHorizontal: spacing.lg,
//     borderRadius: radius.md,
//     backgroundColor: colors.field,
//   },
//   section: { marginTop: spacing.xxl },
//   sectionHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: spacing.lg,
//   },
//   rail: { marginHorizontal: -layout.screenPadding },
//   railContent: { paddingHorizontal: layout.screenPadding, gap: spacing.md },
//   browseAll: { marginTop: spacing.xl },
// });

// import { CategoryTile } from "@/components/catalog/CategoryTile";
// import { ErrorNotice } from "@/components/catalog/ErrorNotice";
// import { FeaturedServiceCard } from "@/components/catalog/FeaturedServiceCard";
// import { AppText, Button, EmptyState, Loader } from "@/components/ui";
// import { useCategories, useFeaturedServices } from "@/lib/catalog";
// import { colors, layout, radius, spacing } from "@/theme";
// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import { Pressable, ScrollView, StyleSheet, View } from "react-native";

// function SearchPill() {
//   const router = useRouter();

//   return (
//     <Pressable
//       onPress={() =>
//         router.push({ pathname: "/catalog", params: { focus: "1" } })
//       }
//       accessibilityRole="search"
//       accessibilityLabel="Search services"
//       style={({ pressed }) => [styles.search, pressed && styles.searchPressed]}
//     >
//       <Ionicons name="search-outline" size={20} color={colors.champagne} />
//       <AppText variant="body" color="onInkMuted" style={styles.searchText}>
//         Search plumbing, cleaning, repairs
//       </AppText>
//       <View style={styles.searchBadge}>
//         <Ionicons name="arrow-forward" size={16} color={colors.ink} />
//       </View>
//     </Pressable>
//   );
// }

// function SectionHeader({
//   title,
//   actionLabel,
//   onAction,
// }: {
//   title: string;
//   actionLabel?: string;
//   onAction?: () => void;
// }) {
//   return (
//     <View style={styles.sectionHeader}>
//       <AppText variant="h2" color="text">
//         {title}
//       </AppText>
//       {actionLabel && onAction ? (
//         <Pressable onPress={onAction} hitSlop={10} style={styles.actionButton}>
//           <AppText variant="bodyMedium" color="ink">
//             {actionLabel}
//           </AppText>
//           <Ionicons name="arrow-forward" size={14} color={colors.ink} />
//         </Pressable>
//       ) : null}
//     </View>
//   );
// }

// // The catalogue sections shared by the customer Home and the guest home
// export function CatalogHome() {
//   const router = useRouter();
//   const categories = useCategories();
//   const featured = useFeaturedServices();

//   const loading = categories.isLoading || featured.isLoading;
//   const failed = categories.isError || featured.isError;
//   const visibleCategories = (categories.data ?? []).filter(
//     (c) => c.serviceCount > 0,
//   );
//   const popular = featured.data ?? [];

//   return (
//     <View>
//       <SearchPill />

//       {failed ? (
//         <ErrorNotice
//           onRetry={() => {
//             void categories.refetch();
//             void featured.refetch();
//           }}
//         />
//       ) : null}

//       {loading ? <Loader /> : null}

//       {visibleCategories.length > 0 ? (
//         <View style={styles.section}>
//           <SectionHeader
//             title="Categories"
//             actionLabel="See all"
//             onAction={() => router.push("/catalog")}
//           />
//           {/* Runs to the screen edges, so the next tile peeks in and hints that it scrolls */}
//           <ScrollView
//             horizontal
//             showsHorizontalScrollIndicator={false}
//             style={styles.rail}
//             contentContainerStyle={styles.railContent}
//           >
//             {visibleCategories.map((category) => (
//               <CategoryTile key={category._id} category={category} />
//             ))}
//           </ScrollView>
//         </View>
//       ) : null}

//       {popular.length > 0 ? (
//         <View style={styles.section}>
//           <SectionHeader title="Popular services" />
//           <ScrollView
//             style={styles.rail}
//             contentContainerStyle={styles.railContent}
//           >
//             {popular.map((service) => (
//               <FeaturedServiceCard key={service._id} service={service} />
//             ))}
//           </ScrollView>
//         </View>
//       ) : null}

//       {!loading && !failed && visibleCategories.length === 0 ? (
//         <EmptyState
//           icon="construct-outline"
//           title="No services yet"
//           message="Services will show up here as soon as they are added."
//         />
//       ) : null}

//       {visibleCategories.length > 0 ? (
//         <Button
//           title="Browse all services"
//           variant="tonal"
//           onPress={() => router.push("/catalog")}
//           style={styles.browseAll}
//         />
//       ) : null}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   search: {
//     height: layout.inputHeight,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: spacing.sm,
//     paddingLeft: spacing.lg,
//     paddingRight: spacing.sm,
//     borderRadius: radius.md,
//     backgroundColor: colors.ink,
//   },
//   searchPressed: {
//     backgroundColor: colors.inkLift,
//   },
//   searchText: { flex: 1 },
//   searchBadge: {
//     width: 34,
//     height: 34,
//     borderRadius: radius.md,
//     backgroundColor: colors.champagne,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   section: {
//     marginTop: spacing.xl,
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: spacing.md,
//   },
//   actionButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   rail: {
//     marginHorizontal: -layout.screenPadding,
//   },
//   railContent: {
//     paddingHorizontal: layout.screenPadding,
//     gap: spacing.md,
//   },
//   serviceList: {
//     gap: spacing.md,
//   },
//   browseAll: {
//     marginTop: spacing.xl,
//   },
// });

import {
  CATEGORY_CARD_HEIGHT,
  CATEGORY_CARD_WIDTH,
  CategoryCard,
} from "@/components/catalog/CategoryCard";
import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import { FeaturedServiceCard } from "@/components/catalog/FeaturedServiceCard";
import { ServiceRow } from "@/components/catalog/ServiceRow";
import { AppText, EmptyState } from "@/components/ui";
import { useCategories, useFeaturedServices } from "@/lib/catalog";
import { colors, layout, radius, spacing } from "@/theme";
import type { CatalogService } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

export function SearchPill() {
  const router = useRouter();

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/catalog", params: { focus: "1" } })
      }
      accessibilityRole="search"
      accessibilityLabel="Search services"
      style={styles.search}
    >
      <Ionicons name="search-outline" size={20} color={colors.textSubtle} />
      <AppText variant="body" color="textSubtle">
        Search plumbing, cleaning, repairs
      </AppText>
    </Pressable>
  );
}

function SectionHeader({
  title,
  onSeeAll,
}: {
  title: string;
  onSeeAll: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <AppText variant="h2">{title}</AppText>
      <Pressable onPress={onSeeAll} hitSlop={10} accessibilityRole="button">
        <AppText variant="bodyMedium" color="ink">
          See all
        </AppText>
      </Pressable>
    </View>
  );
}

// Shown while the categories load, in the same shape as the real cards
function RailSkeleton() {
  return (
    <View style={styles.skeletonRow}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.skeleton} />
      ))}
    </View>
  );
}

// The category photo cards and the popular services, shared by the customer Home and the guest home
export function CatalogSections() {
  const router = useRouter();
  const categories = useCategories();
  const featured = useFeaturedServices();

  const loading = categories.isLoading || featured.isLoading;
  const failed = categories.isError || featured.isError;
  const visibleCategories = (categories.data ?? []).filter(
    (c) => c.serviceCount > 0,
  );
  const popular = featured.data ?? [];
  const lead: CatalogService | undefined = popular[0];
  const rest = popular.slice(1);

  return (
    <View>
      {failed ? (
        <ErrorNotice
          onRetry={() => {
            void categories.refetch();
            void featured.refetch();
          }}
        />
      ) : null}

      {categories.isLoading ? (
        <View style={styles.section}>
          <RailSkeleton />
        </View>
      ) : null}

      {visibleCategories.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader
            title="Browse by category"
            onSeeAll={() => router.push("/catalog")}
          />
          {/* Runs to the screen edges, so the next card peeks in and hints that it scrolls */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.rail}
            contentContainerStyle={styles.railContent}
          >
            {visibleCategories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {lead ? (
        <View style={styles.section}>
          <SectionHeader
            title="Popular services"
            onSeeAll={() => router.push("/catalog")}
          />
          <FeaturedServiceCard service={lead} />
          {rest.length > 0 ? (
            <View style={styles.rows}>
              {rest.map((service) => (
                <ServiceRow key={service._id} service={service} />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {!loading && !failed && visibleCategories.length === 0 ? (
        <View style={styles.section}>
          <EmptyState
            icon="construct-outline"
            title="No services yet"
            message="Services will show up here as soon as they are added."
          />
        </View>
      ) : null}
    </View>
  );
}

// The guest home: search, then the catalogue
export function CatalogHome() {
  return (
    <View>
      <SearchPill />
      <CatalogSections />
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    height: layout.inputHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.field,
  },
  section: { marginTop: spacing.xxl },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  rail: { marginHorizontal: -layout.screenPadding },
  railContent: { paddingHorizontal: layout.screenPadding, gap: spacing.md },
  rows: { marginTop: spacing.sm },
  skeletonRow: { flexDirection: "row", gap: spacing.md },
  skeleton: {
    width: CATEGORY_CARD_WIDTH,
    height: CATEGORY_CARD_HEIGHT,
    borderRadius: radius.lg,
    backgroundColor: colors.champagne,
    opacity: 0.6,
  },
});
