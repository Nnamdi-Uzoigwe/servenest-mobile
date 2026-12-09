import { StageTrack } from "@/components/booking/StageTrack";
import { StatusLabel } from "@/components/booking/StatusLabel";
import { AppText, Panel } from "@/components/ui";
import { windowLabel } from "@/constants/booking";
import { formatDate } from "@/lib/lagosTime";
import { colors, radius, spacing } from "@/theme";
import type { Booking } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

// A booking as a job ticket: what, when, where, who, and how far along it is
export function BookingCard({ booking }: { booking: Booking }) {
  const router = useRouter();
  const needsReply = booking.status === "quote_sent";

  const open = () =>
    router.push({
      pathname: "/booking/[reference]",
      params: { reference: booking.reference },
    });

  const when = `${formatDate(booking.preferredDate)}, ${windowLabel(booking.preferredWindow)}`;
  const where = `${booking.address.city}, ${booking.address.state}`;

  if (needsReply) {
    return (
      <Panel tone="ink" padded={false} onPress={open} style={styles.card}>
        <View style={styles.top}>
          <View style={styles.captionRow}>
            <View style={styles.dot} />
            <AppText variant="caption" color="onInkMuted">
              Needs your reply
            </AppText>
          </View>
          <AppText variant="caption" color="onInkMuted">
            {booking.reference}
          </AppText>
        </View>

        <AppText variant="h2" color="onInk" style={styles.name}>
          {booking.serviceSnapshot.name}
        </AppText>
        <AppText variant="body" color="onInkMuted">
          {when}
        </AppText>
        <AppText variant="caption" color="onInkMuted">
          {where}
        </AppText>

        <View style={styles.track}>
          <StageTrack status={booking.status} tone="onInk" />
        </View>

        <View style={styles.footer}>
          <AppText variant="bodyMedium" color="onInk">
            Your quote is ready
          </AppText>
          <Ionicons name="chevron-forward" size={20} color={colors.onInk} />
        </View>
      </Panel>
    );
  }

  return (
    <Panel tone="outline" padded={false} onPress={open} style={styles.card}>
      <AppText variant="caption" color="textMuted">
        {booking.reference}
      </AppText>

      <AppText variant="h3" style={styles.name}>
        {booking.serviceSnapshot.name}
      </AppText>
      <AppText variant="body" color="textMuted">
        {when}
      </AppText>
      <AppText variant="caption" color="textSubtle">
        {where}
      </AppText>

      {booking.technicianName ? (
        <AppText variant="bodyMedium" color="ink" style={styles.technician}>
          With {booking.technicianName}
        </AppText>
      ) : null}

      <View style={styles.track}>
        <StageTrack status={booking.status} />
      </View>

      <View style={styles.footer}>
        <StatusLabel status={booking.status} />
        <Ionicons name="chevron-forward" size={20} color={colors.textSubtle} />
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.xl, marginBottom: spacing.md },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  captionRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.champagne,
  },
  name: { marginTop: spacing.xs, marginBottom: 2 },
  technician: { marginTop: spacing.sm },
  track: { marginTop: spacing.lg },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
});
