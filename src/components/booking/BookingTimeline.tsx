import { AppText } from "@/components/ui";
import { formatDateTime } from "@/lib/lagosTime";
import { colors, radius, spacing } from "@/theme";
import type { BookingStatus } from "@/types/api";
import { StyleSheet, View } from "react-native";

const LABELS: Record<BookingStatus, string> = {
  pending_review: "Request sent",
  awaiting_quotation: "Preparing your quote",
  quote_sent: "Quote ready",
  awaiting_payment: "Quote accepted",
  confirmed: "Confirmed",
  assigned: "Technician assigned",
  ongoing: "Work started",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Request declined",
};

interface BookingTimelineProps {
  events: { status: BookingStatus; at: string; note?: string }[];
}

export function BookingTimeline({ events }: BookingTimelineProps) {
  // Oldest first, like a job log
  return (
    <View>
      {events.map((event, i) => {
        // A reschedule keeps the booking's status, so it is recognised by its note
        const rescheduled = event.note?.startsWith("Rescheduled to") ?? false;
        const last = i === events.length - 1;

        return (
          <View
            key={`${event.at}-${i}`}
            style={[styles.item, last && styles.itemLast]}
          >
            {!last ? <View style={styles.line} /> : null}
            <View
              style={[
                styles.dot,
                rescheduled && styles.dotBrass,
                last && styles.dotCurrent,
              ]}
            />

            <AppText variant="bodyMedium">
              {rescheduled ? "Rescheduled" : LABELS[event.status]}
            </AppText>
            <AppText variant="caption" color="textSubtle">
              {formatDateTime(event.at)}
            </AppText>
            {event.note ? (
              <AppText variant="body" color="textMuted" style={styles.note}>
                {event.note}
              </AppText>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { paddingLeft: spacing.xl + spacing.sm, paddingBottom: spacing.xl },
  itemLast: { paddingBottom: 0 },
  line: {
    position: "absolute",
    left: 5,
    top: 18,
    bottom: 0,
    width: 2,
    backgroundColor: colors.line,
  },
  dot: {
    position: "absolute",
    left: 0,
    top: 6,
    width: 12,
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.champagneDeep,
  },
  dotBrass: { backgroundColor: colors.brass },
  dotCurrent: { backgroundColor: colors.ink },
  note: { marginTop: spacing.xs },
});
