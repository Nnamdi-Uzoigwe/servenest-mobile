import { AppText } from "@/components/ui";
import { STATUS_INFO, type StatusTone } from "@/constants/booking";
import { colors, radius, spacing, type ColorKey } from "@/theme";
import type { BookingStatus } from "@/types/api";
import { StyleSheet, View } from "react-native";

const TONES: Record<StatusTone, { bg: string; fg: ColorKey }> = {
  warning: { bg: colors.warningSoft, fg: "warning" },
  info: { bg: colors.champagne, fg: "ink" },
  success: { bg: colors.successSoft, fg: "success" },
  danger: { bg: colors.dangerSoft, fg: "danger" },
  muted: { bg: colors.field, fg: "textMuted" },
};

export function StatusPill({ status }: { status: BookingStatus }) {
  const info = STATUS_INFO[status];
  const tone = TONES[info.tone];

  return (
    <View style={[styles.pill, { backgroundColor: tone.bg }]}>
      <AppText variant="caption" color={tone.fg}>
        {info.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
});
