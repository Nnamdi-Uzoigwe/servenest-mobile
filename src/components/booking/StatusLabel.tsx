import { AppText } from "@/components/ui";
import { STATUS_INFO, type StatusTone } from "@/constants/booking";
import { colors, radius, spacing, type ColorKey } from "@/theme";
import type { BookingStatus } from "@/types/api";
import { StyleSheet, View } from "react-native";

const TONES: Record<StatusTone, { dot: string; text: ColorKey }> = {
  warning: { dot: colors.warning, text: "warning" },
  info: { dot: colors.ink, text: "ink" },
  success: { dot: colors.success, text: "success" },
  danger: { dot: colors.danger, text: "danger" },
  muted: { dot: colors.textSubtle, text: "textMuted" },
};

// The status as a coloured dot and a few words, quieter than a pill
export function StatusLabel({ status }: { status: BookingStatus }) {
  const info = STATUS_INFO[status];
  const tone = TONES[info.tone];

  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: tone.dot }]} />
      <AppText variant="label" color={tone.text}>
        {info.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill },
});
