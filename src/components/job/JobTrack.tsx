import { AppText } from "@/components/ui";
import { JOB_STEPS, STAGE_TEXT, stepOf } from "@/constants/job";
import { colors, radius, spacing } from "@/theme";
import type { JobStage } from "@/types/api";
import { StyleSheet, View } from "react-native";

interface JobTrackProps {
  stage: JobStage;
  tone?: "paper" | "onInk";
  showLabel?: boolean;
}

// Five segments: accepted, on the way, arrived, working, done
export function JobTrack({
  stage,
  tone = "paper",
  showLabel = true,
}: JobTrackProps) {
  const done = stepOf(stage);
  const fill = tone === "onInk" ? colors.champagne : colors.ink;
  const empty = tone === "onInk" ? colors.inkLine : colors.champagneDeep;

  return (
    <View>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`${STAGE_TEXT[stage]}, step ${done} of ${JOB_STEPS.length}`}
        accessibilityValue={{ min: 0, max: JOB_STEPS.length, now: done }}
        style={styles.row}
      >
        {JOB_STEPS.map((name, i) => (
          <View
            key={name}
            style={[
              styles.segment,
              { backgroundColor: i < done ? fill : empty },
            ]}
          />
        ))}
      </View>

      {showLabel ? (
        <AppText
          variant="caption"
          color={tone === "onInk" ? "onInkMuted" : "textMuted"}
          style={styles.label}
        >
          {STAGE_TEXT[stage]}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 4 },
  segment: { flex: 1, height: 4, borderRadius: radius.pill },
  label: { marginTop: spacing.sm },
});
