import { BookingRow } from "@/components/booking/BookingRow";
import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import { TabScaffold } from "@/components/shell/TabScaffold";
import { Chip, EmptyState, Loader } from "@/components/ui";
import { BOOKING_TABS } from "@/constants/booking";
import { useBookingList } from "@/lib/bookings";
import { useRefetchOnFocus } from "@/lib/useRefetchOnFocus";
import { spacing } from "@/theme";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

// Customers have few bookings, so every page is loaded (up to 250) and grouped on the phone
const MAX_PAGES = 5;

export default function CustomerBookings() {
  const router = useRouter();
  const list = useBookingList();
  const [tab, setTab] = useState("all");

  useRefetchOnFocus(list.refetch);

  const { hasNextPage, isFetchingNextPage, fetchNextPage } = list;
  const loadedPages = list.data?.pages.length ?? 0;

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && loadedPages < MAX_PAGES)
      void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, loadedPages, fetchNextPage]);

  const items = useMemo(
    () => list.data?.pages.flatMap((page) => page.items) ?? [],
    [list.data],
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        BOOKING_TABS.map((t) => [
          t.key,
          t.statuses
            ? items.filter((b) => t.statuses!.includes(b.status)).length
            : items.length,
        ]),
      ),
    [items],
  );

  // Groups with nothing in them are hidden, and "All" is always there
  const visibleTabs = BOOKING_TABS.filter(
    (t) => t.key === "all" || (counts[t.key] ?? 0) > 0,
  );
  const active = visibleTabs.find((t) => t.key === tab) ?? visibleTabs[0];
  const shown = active.statuses
    ? items.filter((b) => active.statuses!.includes(b.status))
    : items;

  return (
    <TabScaffold
      title="Bookings"
      subtitle="Your requests and jobs"
      onRefresh={() => void list.refetch()}
      refreshing={list.isRefetching && !list.isFetchingNextPage}
    >
      {list.isLoading ? <Loader /> : null}

      {list.isError && !list.data ? (
        <ErrorNotice onRetry={() => void list.refetch()} />
      ) : null}

      {!list.isLoading && !list.isError && items.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No bookings yet"
          message="Services you book will appear here with their status."
          actionLabel="Browse services"
          onAction={() => router.push("/catalog")}
        />
      ) : null}

      {items.length > 0 ? (
        <>
          {/* Runs to the screen edges, so the next group peeks in and hints that it scrolls */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tabs}
            contentContainerStyle={styles.tabsContent}
          >
            {visibleTabs.map((t) => (
              <Chip
                key={t.key}
                label={`${t.label} ${counts[t.key] ?? 0}`}
                selected={t.key === active.key}
                onPress={() => setTab(t.key)}
              />
            ))}
          </ScrollView>

          <View>
            {shown.map((booking) => (
              <BookingRow key={booking._id} booking={booking} />
            ))}
          </View>
        </>
      ) : null}
    </TabScaffold>
  );
}

const styles = StyleSheet.create({
  tabs: { marginHorizontal: -spacing.xl, marginBottom: spacing.sm },
  tabsContent: { paddingHorizontal: spacing.xl, gap: spacing.sm },
});
