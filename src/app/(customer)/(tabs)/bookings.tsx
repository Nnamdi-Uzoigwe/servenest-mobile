import { StatusPill } from "@/components/booking/StatusPill";
import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import { TabScaffold } from "@/components/shell/TabScaffold";
import { AppText, EmptyState, Loader } from "@/components/ui";
import { windowLabel } from "@/constants/booking";
import { useMyBookings } from "@/lib/bookings";
import { formatDate } from "@/lib/lagosTime";
import { colors, spacing } from "@/theme";
import type { Booking } from "@/types/api";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

function BookingRow({ booking }: { booking: Booking }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption" color="textMuted">
        {booking.reference}
      </AppText>
      <AppText variant="h3" style={styles.name}>
        {booking.serviceSnapshot.name}
      </AppText>
      <AppText variant="body" color="textMuted">
        {formatDate(booking.preferredDate)},{" "}
        {windowLabel(booking.preferredWindow)}
      </AppText>
      <View style={styles.pill}>
        <StatusPill status={booking.status} />
      </View>
    </View>
  );
}

export default function CustomerBookings() {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useMyBookings();
  const items = data?.items ?? [];

  return (
    <TabScaffold title="Bookings" subtitle="Your requests and jobs">
      {isLoading ? <Loader /> : null}

      {isError ? <ErrorNotice onRetry={() => void refetch()} /> : null}

      {!isLoading && !isError && items.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No bookings yet"
          message="Services you book will appear here with their status."
          actionLabel="Browse services"
          onAction={() => router.push("/catalog")}
        />
      ) : null}

      {items.map((booking) => (
        <BookingRow key={booking._id} booking={booking} />
      ))}
    </TabScaffold>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  name: { marginTop: 2 },
  pill: { marginTop: spacing.sm },
});
