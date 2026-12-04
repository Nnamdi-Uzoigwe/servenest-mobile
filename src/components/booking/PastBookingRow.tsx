import { StatusLabel } from "@/components/booking/StatusLabel";
import { AppText } from "@/components/ui";
import { STATUS_INFO } from "@/constants/booking";
import { formatDate } from "@/lib/lagosTime";
import { colors, spacing } from "@/theme";
import type { Booking } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

// Finished bookings are kept quiet: a name, a date and how it ended
export function PastBookingRow({ booking }: { booking: Booking }) {
  const router = useRouter();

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
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {booking.serviceSnapshot.name}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {formatDate(booking.preferredDate)}
        </AppText>
      </View>

      <StatusLabel status={booking.status} />
      <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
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
  pressed: { backgroundColor: colors.paper },
  text: { flex: 1 },
});
