import { JobTrack } from "@/components/job/JobTrack";
import { AppText, Button, Panel } from "@/components/ui";
import { windowLabel } from "@/constants/booking";
import { errorMessage } from "@/lib/api";
import { useJobActions } from "@/lib/jobs";
import { dayText } from "@/lib/relativeDay";
import { colors, radius, spacing } from "@/theme";
import type { JobListItem } from "@/types/api";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

// The job that needs the technician next, with its one next step as a button
export function NextJobCard({ job }: { job: JobListItem }) {
  const router = useRouter();
  const actions = useJobActions(job.reference);
  const [error, setError] = useState("");

  const next = job.next;
  const caption =
    job.group === "new"
      ? "New assignment"
      : job.group === "upcoming"
        ? "Your next job"
        : "On now";
  const where = job.address.street
    ? `${job.address.street}, ${job.address.city}`
    : `${job.address.city}, ${job.address.state}`;

  const open = () =>
    router.push({
      pathname: "/job/[reference]",
      params: { reference: job.reference },
    });

  async function act() {
    if (!next) return;
    setError("");

    try {
      if (next.key === "accept") await actions.accept();
      else if (next.key === "on_the_way") await actions.onTheWay();
      else if (next.key === "arrived") await actions.arrived();
      else if (next.key === "start") await actions.start();
      // Completing needs a photo and a summary, so it happens on the job screen
      else open();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Panel tone="ink" onPress={open}>
      <View style={styles.top}>
        <View style={styles.captionRow}>
          <View style={styles.dot} />
          <AppText variant="caption" color="onInkMuted">
            {caption}
          </AppText>
        </View>
        <AppText variant="caption" color="onInkMuted">
          {job.reference}
        </AppText>
      </View>

      <AppText variant="h2" color="onInk" style={styles.name}>
        {job.service.name}
      </AppText>
      <AppText variant="body" color="onInkMuted">
        {dayText(job.preferredDate)}, {windowLabel(job.preferredWindow)}
      </AppText>
      <AppText variant="caption" color="onInkMuted">
        {where}
      </AppText>

      <View style={styles.track}>
        <JobTrack stage={job.jobStage} tone="onInk" />
      </View>

      {next ? (
        <Button
          title={next.label}
          variant="champagne"
          loading={actions.busy !== null}
          disabled={!!next.blockedReason}
          onPress={act}
          style={styles.cta}
        />
      ) : null}

      {next?.blockedReason ? (
        <AppText variant="caption" color="onInkMuted" style={styles.note}>
          {next.blockedReason}
        </AppText>
      ) : null}

      {error ? (
        <AppText variant="caption" color="onInk" style={styles.note}>
          {error}
        </AppText>
      ) : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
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
  track: { marginTop: spacing.lg },
  cta: { marginTop: spacing.lg },
  note: { marginTop: spacing.md },
});
