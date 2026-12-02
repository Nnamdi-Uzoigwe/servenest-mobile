import { StatusPill } from "@/components/booking/StatusPill";
import { AppText } from "@/components/ui";
import { STATUS_INFO, windowLabel } from "@/constants/booking";
import { formatDate } from "@/lib/lagosTime";
import { colors, radius, spacing } from "@/theme";
import type { Booking } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

export function BookingRow({ booking }: { booking: Booking }) {
  const router = useRouter();
  const needsReply = booking.status === "quote_sent";

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/booking/[reference]",
          params: { reference: booking.reference },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${booking.serviceSnapshot.name}, ${STATUS_INFO[booking.status].label}`}
      style={({ pressed }) => [
        styles.row,
        needsReply && styles.action,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.text}>
        <View style={styles.top}>
          <AppText variant="caption" color="textMuted">
            {booking.reference}
          </AppText>
          <StatusPill status={booking.status} />
        </View>

        <AppText variant="h3" style={styles.name}>
          {booking.serviceSnapshot.name}
        </AppText>
        <AppText variant="body" color="textMuted">
          {formatDate(booking.preferredDate)},{" "}
          {windowLabel(booking.preferredWindow)}
        </AppText>

        {needsReply ? (
          <AppText variant="bodyMedium" color="ink" style={styles.reply}>
            Your quote is ready. Tap to review and reply.
          </AppText>
        ) : null}
      </View>

      <Ionicons name="chevron-forward" size={20} color={colors.textSubtle} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  // Rows that are waiting for the customer stand out with a champagne background
  action: {
    backgroundColor: colors.champagne,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    marginVertical: spacing.xs,
    borderBottomWidth: 0,
  },
  pressed: { opacity: 0.85 },
  text: { flex: 1 },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  name: { marginTop: 2 },
  reply: { marginTop: spacing.sm },
});
