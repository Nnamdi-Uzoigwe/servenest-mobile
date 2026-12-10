import { PhotoStrip } from "@/components/booking/PhotoStrip";
import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import { EvidenceSection } from "@/components/job/EvidenceSection";
import { JobTrack } from "@/components/job/JobTrack";
import { TextSheet } from "@/components/job/TextSheet";
import {
    AppText,
    BackButton,
    Button,
    EmptyState,
    Loader,
    Notice,
    Panel,
    Screen,
} from "@/components/ui";
import { WINDOWS } from "@/constants/booking";
import { ApiError, errorMessage } from "@/lib/api";
import { useJob, useJobActions } from "@/lib/jobs";
import { formatDateLong, formatDateTime } from "@/lib/lagosTime";
import { pickImage } from "@/lib/pickImage";
import { useRefetchOnFocus } from "@/lib/useRefetchOnFocus";
import { colors, spacing } from "@/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Linking, StyleSheet, View } from "react-native";

type Sheet = "decline" | "complete" | "note" | "issue" | null;

export default function JobScreen() {
  const { reference } = useLocalSearchParams<{ reference: string }>();
  const router = useRouter();
  const query = useJob(reference);
  const actions = useJobActions(reference);

  const [sheet, setSheet] = useState<Sheet>(null);
  const [message, setMessage] = useState("");

  useRefetchOnFocus(query.refetch);

  const job = query.data;

  if (query.isLoading) {
    return (
      <Screen>
        <Loader />
      </Screen>
    );
  }

  // Reassigned or declined: the job is no longer theirs, and the server says so with a 404
  if (query.error instanceof ApiError && query.error.status === 404) {
    return (
      <Screen contentContainerStyle={styles.content}>
        <BackButton />
        <View style={styles.gone}>
          <EmptyState
            icon="swap-horizontal-outline"
            title="This job is no longer yours"
            message="Dispatch may have moved it to someone else."
            actionLabel="Back to my jobs"
            onAction={() => router.back()}
          />
        </View>
      </Screen>
    );
  }

  if (query.isError || !job) {
    return (
      <Screen contentContainerStyle={styles.content}>
        <BackButton />
        <View style={styles.gone}>
          <ErrorNotice
            message="We could not load this job."
            onRetry={() => void query.refetch()}
          />
        </View>
      </Screen>
    );
  }

  const accepted = job.jobStage !== "assigned";
  const finished = job.status === "completed";
  const editable = accepted && !finished;
  const window = WINDOWS.find((w) => w.value === job.preferredWindow);
  const next = job.next;

  const times: [string, string | undefined][] = [
    ["Accepted", job.times.acceptedAt],
    ["Set off", job.times.onTheWayAt],
    ["Arrived", job.times.arrivedAt],
    ["Started work", job.times.startedAt],
    ["Completed", job.times.completedAt],
  ];

  async function doNext() {
    if (!next) return;
    setMessage("");

    try {
      switch (next.key) {
        case "accept":
          await actions.accept();
          break;
        case "on_the_way":
          await actions.onTheWay();
          break;
        case "arrived":
          await actions.arrived();
          break;
        case "start":
          await actions.start();
          break;
        case "complete":
          if (!job?.evidence?.photos.some((p) => p.kind === "after")) {
            setMessage("Add at least one photo of the finished work first.");
            return;
          }
          setSheet("complete");
          break;
      }
    } catch (err) {
      setMessage(errorMessage(err));
    }
  }

  async function addPhoto(
    kind: "before" | "after",
    source: "library" | "camera",
  ) {
    setMessage("");
    try {
      const image = await pickImage(source);
      if (image) await actions.addPhoto(kind, image);
    } catch (err) {
      setMessage(errorMessage(err));
    }
  }

  async function removePhoto(id: string) {
    setMessage("");
    try {
      await actions.removePhoto(id);
    } catch (err) {
      setMessage(errorMessage(err));
    }
  }

  const directions = () => {
    const address = `${job.address.street ?? ""}, ${job.address.city}, ${job.address.state}`;
    void Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
    );
  };

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <BackButton />

      <AppText variant="caption" color="textMuted" style={styles.reference}>
        {job.reference}
      </AppText>
      <AppText variant="h1">{job.service.name}</AppText>
      <AppText variant="body" color="textMuted">
        {job.service.categoryName}
      </AppText>

      {message ? (
        <View style={styles.block}>
          <Notice message={message} />
        </View>
      ) : null}

      {finished ? (
        <Panel tone="champagne" style={styles.block}>
          <AppText variant="h3">Job complete</AppText>
          <AppText variant="caption" color="textMuted">
            {job.times.completedAt ? formatDateTime(job.times.completedAt) : ""}
          </AppText>
          {job.evidence?.summary ? (
            <AppText variant="body" style={styles.summary}>
              {job.evidence.summary}
            </AppText>
          ) : null}
        </Panel>
      ) : (
        <Panel tone="ink" style={styles.block}>
          <AppText variant="caption" color="onInkMuted">
            {accepted ? "Your next step" : "New assignment"}
          </AppText>
          <View style={styles.track}>
            <JobTrack stage={job.jobStage} tone="onInk" />
          </View>

          {next ? (
            <Button
              title={next.label}
              variant="champagne"
              loading={actions.busy !== null && actions.busy !== "decline"}
              disabled={!!next.blockedReason || actions.busy === "decline"}
              onPress={doNext}
              style={styles.cta}
            />
          ) : null}

          {next?.blockedReason ? (
            <AppText variant="caption" color="onInkMuted" style={styles.note}>
              {next.blockedReason}
            </AppText>
          ) : null}

          {!accepted ? (
            <Button
              title="Decline this job"
              variant="ghostOnInk"
              size="md"
              onPress={() => setSheet("decline")}
              style={styles.decline}
            />
          ) : null}
        </Panel>
      )}

      {accepted
        ? (() => {
            const seen = times.filter(([, at]) => !!at);
            return seen.length > 0 ? (
              <View style={styles.timeline}>
                {seen.map(([label, at]) => (
                  <View key={label} style={styles.timeRow}>
                    <AppText variant="caption" color="textMuted">
                      {label}
                    </AppText>
                    <AppText variant="caption">{formatDateTime(at!)}</AppText>
                  </View>
                ))}
              </View>
            ) : null;
          })()
        : null}

      <Panel tone="outline" style={styles.block}>
        <AppText variant="h3">When</AppText>
        <AppText variant="body">{formatDateLong(job.preferredDate)}</AppText>
        <AppText variant="caption" color="textMuted">
          {window?.label} window, {window?.range}
        </AppText>

        <View style={styles.divider} />

        <AppText variant="h3">Where</AppText>
        {accepted && job.address.street ? (
          <>
            <AppText variant="body">{job.address.street}</AppText>
            {job.address.landmark ? (
              <AppText variant="caption" color="textMuted">
                Near {job.address.landmark}
              </AppText>
            ) : null}
            <AppText variant="caption" color="textMuted">
              {job.address.city}, {job.address.state}
            </AppText>
            <Button
              title="Get directions"
              variant="tonal"
              size="md"
              fullWidth={false}
              icon="navigate-outline"
              onPress={directions}
              style={styles.action}
            />
          </>
        ) : (
          <>
            <AppText variant="body">
              {job.address.city}, {job.address.state}
            </AppText>
            <AppText variant="caption" color="textMuted">
              You will see the full address and the customer's number once you
              accept.
            </AppText>
          </>
        )}

        {accepted && job.customer ? (
          <>
            <View style={styles.divider} />
            <AppText variant="h3">Customer</AppText>
            <AppText variant="body">{job.customer.name}</AppText>
            <Button
              title="Call customer"
              variant="tonal"
              size="md"
              fullWidth={false}
              icon="call-outline"
              onPress={() => void Linking.openURL(`tel:${job.customer!.phone}`)}
              style={styles.action}
            />
          </>
        ) : null}
      </Panel>

      <Panel tone="outline" style={styles.block}>
        <AppText variant="h3">The problem</AppText>
        <AppText variant="body" style={styles.problem}>
          {job.description}
        </AppText>
        {job.problemPhotos && job.problemPhotos.length > 0 ? (
          <View style={styles.photos}>
            <PhotoStrip photos={job.problemPhotos} />
          </View>
        ) : null}
        <AppText variant="caption" color="textSubtle" style={styles.problem}>
          About {job.service.estimatedDurationMinutes} minutes
        </AppText>
      </Panel>

      {accepted ? (
        <View style={styles.evidence}>
          <EvidenceSection
            job={job}
            editable={editable}
            busy={actions.busy}
            onAddPhoto={(kind, source) => void addPhoto(kind, source)}
            onRemovePhoto={(id) => void removePhoto(id)}
            onAddNote={() => setSheet("note")}
            onFlagIssue={() => setSheet("issue")}
          />
        </View>
      ) : null}

      <TextSheet
        visible={sheet === "decline"}
        title="Decline this job?"
        description="It goes back to dispatch, who will find someone else. The customer is only told that we are finding them a technician."
        label="Why can you not take it?"
        placeholder="For example: I am travelling that day"
        submitLabel="Decline job"
        minLength={5}
        maxLength={300}
        destructive
        onClose={() => setSheet(null)}
        onSubmit={async (text) => {
          await actions.decline(text);
          router.back();
        }}
      />

      <TextSheet
        visible={sheet === "complete"}
        title="Complete this job"
        description="Say what you did. The team and the customer see that the job is complete, and your photos stay on record."
        label="What did you do?"
        placeholder="For example: Replaced the leaking tap washer and tested for leaks"
        submitLabel="Complete job"
        minLength={10}
        maxLength={1000}
        onClose={() => setSheet(null)}
        onSubmit={(text) => actions.complete(text)}
      />

      <TextSheet
        visible={sheet === "note"}
        title="Add a note"
        label="Note"
        placeholder="For example: The customer asked me to keep the old part"
        submitLabel="Save note"
        minLength={2}
        maxLength={500}
        onClose={() => setSheet(null)}
        onSubmit={(text) => actions.addNote(text)}
      />

      <TextSheet
        visible={sheet === "issue"}
        title="Report a problem"
        description="Tell the team if more work is needed or something is wrong. They will follow up with you and the customer."
        label="What is the problem?"
        placeholder="For example: The pipe behind the wall is rotten and needs replacing too"
        submitLabel="Send to the team"
        minLength={5}
        maxLength={500}
        onClose={() => setSheet(null)}
        onSubmit={(text) => actions.flagIssue(text)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md, paddingBottom: spacing.xxxl },
  gone: { marginTop: spacing.xxl },
  reference: { marginTop: spacing.xl },
  block: { marginTop: spacing.xl },
  track: { marginTop: spacing.md },
  cta: { marginTop: spacing.lg },
  note: { marginTop: spacing.md },
  decline: { marginTop: spacing.sm },
  summary: { marginTop: spacing.md },
  timeline: { marginTop: spacing.lg, gap: spacing.xs },
  timeRow: { flexDirection: "row", justifyContent: "space-between" },
  divider: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: spacing.lg,
  },
  action: { marginTop: spacing.md },
  problem: { marginTop: spacing.sm },
  photos: { marginTop: spacing.md },
  evidence: { marginTop: spacing.xxl },
});
