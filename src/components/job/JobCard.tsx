import { JobTrack } from "@/components/job/JobTrack";
import { TextSheet } from "@/components/job/TextSheet";
import { AppText, Button } from "@/components/ui";
import { windowLabel } from "@/constants/booking";
import { errorMessage } from "@/lib/api";
import { useJobActions } from "@/lib/jobs";
import { formatDateTime } from "@/lib/lagosTime";
import { dayText, relativeDay } from "@/lib/relativeDay";
import { colors, radius, spacing } from "@/theme";
import type { JobListItem } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

export function JobCard({ job }: { job: JobListItem }) {
  const router = useRouter();
  const actions = useJobActions(job.reference);
  const [declining, setDeclining] = useState(false);
  const [error, setError] = useState("");

  const isNew = job.group === "new";
  const done = job.group === "completed";
  const day = relativeDay(job.preferredDate);
  const where = `${job.address.city}, ${job.address.state}`;

  const open = () =>
    router.push({
      pathname: "/job/[reference]",
      params: { reference: job.reference },
    });

  async function accept() {
    setError("");
    try {
      await actions.accept();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <View style={styles.card}>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${job.service.name}, ${dayText(job.preferredDate)}, ${windowLabel(job.preferredWindow)}`}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <View style={styles.top}>
          <AppText variant="caption" color="textMuted">
            {job.reference}
          </AppText>
          {!done ? (
            <View
              style={[
                styles.day,
                day === "Today" || day === "Overdue" ? styles.dayHot : null,
              ]}
            >
              <AppText
                variant="caption"
                color={
                  day === "Overdue"
                    ? "danger"
                    : day === "Today"
                      ? "warning"
                      : "textMuted"
                }
              >
                {day === "Overdue" ? "Overdue" : dayText(job.preferredDate)}
              </AppText>
            </View>
          ) : null}
        </View>

        <AppText variant="h3" style={styles.name}>
          {job.service.name}
        </AppText>

        {done ? (
          <AppText variant="body" color="textMuted">
            Finished{" "}
            {job.times.completedAt ? formatDateTime(job.times.completedAt) : ""}
          </AppText>
        ) : (
          <AppText variant="body" color="textMuted">
            {dayText(job.preferredDate)}, {windowLabel(job.preferredWindow)}
          </AppText>
        )}
        <AppText variant="caption" color="textSubtle">
          {where}
        </AppText>

        {!isNew && !done ? (
          <View style={styles.track}>
            <JobTrack stage={job.jobStage} />
          </View>
        ) : null}

        {!isNew ? (
          <View style={styles.chevron}>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSubtle}
            />
          </View>
        ) : null}
      </Pressable>

      {isNew ? (
        <View style={styles.actions}>
          <Button
            title="Accept job"
            size="md"
            fullWidth={false}
            loading={actions.busy === "accept"}
            disabled={actions.busy !== null}
            onPress={accept}
          />
          <Button
            title="Decline"
            variant="ghost"
            size="md"
            fullWidth={false}
            disabled={actions.busy !== null}
            onPress={() => setDeclining(true)}
          />
        </View>
      ) : null}

      {error ? (
        <AppText variant="caption" color="danger" style={styles.error}>
          {error}
        </AppText>
      ) : null}

      <TextSheet
        visible={declining}
        title="Decline this job?"
        description="It goes back to dispatch, who will find someone else. The customer is only told that we are finding them a technician."
        label="Why can you not take it?"
        placeholder="For example: I am travelling that day"
        submitLabel="Decline job"
        minLength={5}
        maxLength={300}
        destructive
        onClose={() => setDeclining(false)}
        onSubmit={actions.decline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.line,
    marginBottom: spacing.md,
    overflow: "hidden",
  },
  body: { padding: spacing.xl },
  pressed: { backgroundColor: colors.champagne },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  day: {
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.field,
  },
  dayHot: { backgroundColor: colors.warningSoft },
  name: { marginTop: spacing.xs, marginBottom: 2 },
  track: { marginTop: spacing.lg },
  chevron: { position: "absolute", right: spacing.lg, bottom: spacing.lg },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  error: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg },
});
