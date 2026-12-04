import { colors, radius } from "@/theme";
import type { BookingStatus } from "@/types/api";
import { StyleSheet, View } from "react-native";

const STAGES = ["Review", "Quote", "Payment", "Job", "Done"] as const;

// Where a booking is on its way. Cancelled and declined bookings have no stage.
export function stageOf(status: BookingStatus): number | null {
  switch (status) {
    case "pending_review":
      return 1;
    case "awaiting_quotation":
    case "quote_sent":
      return 2;
    case "awaiting_payment":
      return 3;
    case "confirmed":
    case "assigned":
    case "ongoing":
      return 4;
    case "completed":
      return 5;
    default:
      return null;
  }
}

interface StageTrackProps {
  status: BookingStatus;
  tone?: "paper" | "onInk";
}

export function StageTrack({ status, tone = "paper" }: StageTrackProps) {
  const stage = stageOf(status);
  if (stage === null) return null;

  const fill = tone === "onInk" ? colors.champagne : colors.ink;
  const empty = tone === "onInk" ? colors.inkLine : colors.champagneDeep;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Stage ${stage} of ${STAGES.length}, ${STAGES[stage - 1]}`}
      accessibilityValue={{ min: 1, max: STAGES.length, now: stage }}
      style={styles.row}
    >
      {STAGES.map((name, i) => (
        <View
          key={name}
          style={[
            styles.segment,
            { backgroundColor: i < stage ? fill : empty },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 4 },
  segment: { flex: 1, height: 4, borderRadius: radius.pill },
});
