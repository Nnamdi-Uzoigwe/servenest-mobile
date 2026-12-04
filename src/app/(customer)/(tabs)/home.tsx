// import { CatalogHome } from "@/components/catalog/CatalogHome";
// import { TabScaffold } from "@/components/shell/TabScaffold";
// import { useAuthStore } from "@/store/authStore";
// import { useOnboardingStore } from "@/store/onboardingStore";
// import { useRouter } from "expo-router";
// import { useEffect } from "react";

// export default function CustomerHome() {
//   const router = useRouter();
//   const firstName = useAuthStore(
//     (s) => s.user?.fullName.split(" ")[0] ?? "there",
//   );
//   const takePendingService = useOnboardingStore((s) => s.takePendingService);

//   // A guest who signed up from a service page goes straight back to that service
//   useEffect(() => {
//     const slug = takePendingService();
//     if (slug) router.push({ pathname: "/catalog/[slug]", params: { slug } });
//   }, [takePendingService, router]);

//   return (
//     <TabScaffold
//       title={`Hello, ${firstName}`}
//       subtitle="What needs fixing today?"
//     >
//       <CatalogHome />
//     </TabScaffold>
//   );
// }

import { CatalogSections, SearchPill } from "@/components/catalog/CatalogHome";
import { ActiveBooking } from "@/components/home/ActiveBooking";
import { AppText, Avatar } from "@/components/ui";
import { bookingsKey } from "@/lib/bookings";
import { lagosNow } from "@/lib/lagosTime";
import { useAuthStore } from "@/store/authStore";
import { useOnboardingStore } from "@/store/onboardingStore";
import { colors, layout, spacing } from "@/theme";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Worked out in Nigerian time, so it is right whatever the phone's clock is set to
function greeting() {
  const hour = lagosNow().hour;
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function CustomerHome() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const takePendingService = useOnboardingStore((s) => s.takePendingService);
  const [refreshing, setRefreshing] = useState(false);

  // A guest who signed up from a service page goes straight back to that service
  useEffect(() => {
    const slug = takePendingService();
    if (slug) router.push({ pathname: "/catalog/[slug]", params: { slug } });
  }, [takePendingService, router]);

  async function refresh() {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["catalog"] }),
        queryClient.invalidateQueries({ queryKey: bookingsKey }),
      ]);
    } finally {
      setRefreshing(false);
    }
  }

  const firstName = user?.fullName.split(" ")[0] ?? "there";

  return (
    <SafeAreaView edges={["top"]} style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.ink}
            colors={[colors.ink]}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <AppText variant="body" color="textMuted">
              {greeting()}, {firstName}
            </AppText>
            <AppText variant="h1" color="ink" style={styles.headline}>
              What needs fixing today?
            </AppText>
          </View>

          <Pressable
            onPress={() => router.navigate("/profile")}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Open your profile"
          >
            <Avatar
              name={user?.fullName ?? ""}
              uri={user?.avatar?.url}
              size={44}
            />
          </Pressable>
        </View>

        <View style={styles.search}>
          <SearchPill />
        </View>

        <ActiveBooking />

        <CatalogSections />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  header: { flexDirection: "row", alignItems: "flex-start", gap: spacing.lg },
  headerText: { flex: 1 },
  headline: { marginTop: spacing.xs },
  search: { marginTop: spacing.xl },
});
