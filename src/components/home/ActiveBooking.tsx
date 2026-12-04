import { AppText, Button, Panel } from "@/components/ui";
import { STATUS_INFO, windowLabel } from "@/constants/booking";
import { useBookingList } from "@/lib/bookings";
import { formatDate } from "@/lib/lagosTime";
import { useRefetchOnFocus } from "@/lib/useRefetchOnFocus";
import { colors, radius, spacing } from "@/theme";
import type { Booking, BookingStatus } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

// Most urgent first. A booking that is waiting for the customer always wins.
const PRIORITY: BookingStatus[] = [
  "quote_sent",
  "ongoing",
  "assigned",
  "awaiting_payment",
  "confirmed",
  "awaiting_quotation",
  "pending_review",
];

function pickBooking(open: Booking[]): Booking | null {
  for (const status of PRIORITY) {
    // The list comes newest first, so this is the most recent one in that status
    const match = open.find((b) => b.status === status);
    if (match) return match;
  }
  return null;
}

// Puts the booking that matters most at the top of Home. It shows nothing if there is none.
export function ActiveBooking() {
  const router = useRouter();
  const list = useBookingList();

  // Coming back from a booking, or from another tab, shows its newest status
  useRefetchOnFocus(list.refetch);

  const open = (list.data?.pages[0]?.items ?? []).filter((b) =>
    PRIORITY.includes(b.status),
  );
  const booking = pickBooking(open);
  if (!booking) return null;

  const others = open.length - 1;
  const needsReply = booking.status === "quote_sent";

  const view = () =>
    router.push({
      pathname: "/booking/[reference]",
      params: { reference: booking.reference },
    });

  return (
    <View style={styles.wrap}>
      {needsReply ? (
        <Panel tone="ink" onPress={view}>
          <View style={styles.captionRow}>
            <View style={styles.dot} />
            <AppText variant="caption" color="onInkMuted">
              Needs your reply
            </AppText>
          </View>

          <AppText variant="h2" color="onInk" style={styles.name}>
            {booking.serviceSnapshot.name}
          </AppText>
          <AppText variant="body" color="onInkMuted">
            Your quote is ready to review.
          </AppText>

          <Button
            title="Review quote"
            variant="champagne"
            size="md"
            fullWidth={false}
            onPress={view}
            style={styles.cta}
          />
        </Panel>
      ) : (
        <Panel tone="champagne" onPress={view}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <AppText variant="caption" color="textMuted">
                {STATUS_INFO[booking.status].label}
              </AppText>
              <AppText variant="h3" style={styles.name}>
                {booking.serviceSnapshot.name}
              </AppText>
              <AppText variant="body" color="textMuted">
                {formatDate(booking.preferredDate)},{" "}
                {windowLabel(booking.preferredWindow)}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.ink} />
          </View>
        </Panel>
      )}

      {others > 0 ? (
        <Pressable
          onPress={() => router.navigate("/bookings")}
          hitSlop={10}
          accessibilityRole="button"
          style={styles.more}
        >
          <AppText variant="bodyMedium" color="ink">
            {others} more {others === 1 ? "booking" : "bookings"} in Bookings
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.xl },
  captionRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.champagne,
  },
  name: { marginTop: spacing.sm, marginBottom: 2 },
  cta: { marginTop: spacing.lg },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  rowText: { flex: 1 },
  more: { alignSelf: "flex-start", marginTop: spacing.md },
});
