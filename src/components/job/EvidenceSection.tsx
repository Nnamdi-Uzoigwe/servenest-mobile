import { AppText, Button } from "@/components/ui";
import { cloudinaryThumb } from "@/lib/cloudinary";
import { formatDateTime } from "@/lib/lagosTime";
import { colors, radius, spacing } from "@/theme";
import type { Job, JobPhoto } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    StyleSheet,
    View,
} from "react-native";

const MAX_PER_KIND = 6;
const THUMB = 84;

type Kind = "before" | "after";

interface PhotoGroupProps {
  title: string;
  hint: string;
  kind: Kind;
  photos: JobPhoto[];
  editable: boolean;
  busy: string | null;
  onAdd: (kind: Kind, source: "library" | "camera") => void;
  onRemove: (id: string) => void;
}

function PhotoGroup({
  title,
  hint,
  kind,
  photos,
  editable,
  busy,
  onAdd,
  onRemove,
}: PhotoGroupProps) {
  const adding = busy === `photo-${kind}`;

  function choose() {
    Alert.alert(`${title} photo`, undefined, [
      { text: "Take a photo", onPress: () => onAdd(kind, "camera") },
      { text: "Choose from gallery", onPress: () => onAdd(kind, "library") },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  function confirmRemove(id: string) {
    Alert.alert("Remove this photo?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => onRemove(id) },
    ]);
  }

  return (
    <View style={styles.group}>
      <View style={styles.groupHead}>
        <AppText variant="h3">{title}</AppText>
        <AppText variant="caption" color="textMuted">
          {photos.length} of {MAX_PER_KIND}
        </AppText>
      </View>
      <AppText variant="caption" color="textMuted" style={styles.hint}>
        {hint}
      </AppText>

      <View style={styles.thumbs}>
        {photos.map((photo) => (
          <View key={photo._id} style={styles.thumbWrap}>
            <Image
              source={{ uri: cloudinaryThumb(photo.url, THUMB) }}
              style={styles.thumb}
              contentFit="cover"
              accessibilityLabel={`${title} photo`}
            />
            {editable ? (
              <Pressable
                onPress={() => confirmRemove(photo._id)}
                disabled={busy !== null}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Remove photo"
                style={styles.remove}
              >
                {busy === `remove-${photo._id}` ? (
                  <ActivityIndicator size="small" color={colors.onInk} />
                ) : (
                  <Ionicons name="close" size={14} color={colors.onInk} />
                )}
              </Pressable>
            ) : null}
          </View>
        ))}

        {editable && photos.length < MAX_PER_KIND ? (
          <Pressable
            onPress={choose}
            disabled={busy !== null}
            accessibilityRole="button"
            accessibilityLabel={`Add ${kind} photo`}
            style={styles.addTile}
          >
            {adding ? (
              <ActivityIndicator color={colors.ink} />
            ) : (
              <Ionicons name="camera-outline" size={26} color={colors.ink} />
            )}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

interface EvidenceSectionProps {
  job: Job;
  editable: boolean;
  busy: string | null;
  onAddPhoto: (kind: Kind, source: "library" | "camera") => void;
  onRemovePhoto: (id: string) => void;
  onAddNote: () => void;
  onFlagIssue: () => void;
}

// What the technician records while working: photos, notes, and anything that is wrong
export function EvidenceSection({
  job,
  editable,
  busy,
  onAddPhoto,
  onRemovePhoto,
  onAddNote,
  onFlagIssue,
}: EvidenceSectionProps) {
  const evidence = job.evidence;
  const photos = evidence?.photos ?? [];
  const notes = evidence?.notes ?? [];
  const issues = evidence?.issues ?? [];

  return (
    <View>
      <AppText variant="h2" style={styles.title}>
        Your work
      </AppText>

      <PhotoGroup
        title="Before"
        hint="Optional. Show how it was when you arrived."
        kind="before"
        photos={photos.filter((p) => p.kind === "before")}
        editable={editable}
        busy={busy}
        onAdd={onAddPhoto}
        onRemove={onRemovePhoto}
      />

      <PhotoGroup
        title="After"
        hint="Required. At least one photo of the finished work."
        kind="after"
        photos={photos.filter((p) => p.kind === "after")}
        editable={editable}
        busy={busy}
        onAdd={onAddPhoto}
        onRemove={onRemovePhoto}
      />

      <View style={styles.group}>
        <AppText variant="h3">Notes</AppText>
        {notes.length === 0 ? (
          <AppText variant="caption" color="textMuted" style={styles.hint}>
            Anything worth remembering about this job.
          </AppText>
        ) : (
          notes.map((note) => (
            <View key={note._id} style={styles.entry}>
              <AppText variant="body">{note.text}</AppText>
              <AppText variant="caption" color="textSubtle">
                {formatDateTime(note.at)}
              </AppText>
            </View>
          ))
        )}
        {editable ? (
          <Button
            title="Add a note"
            variant="tonal"
            size="md"
            fullWidth={false}
            icon="create-outline"
            onPress={onAddNote}
            style={styles.add}
          />
        ) : null}
      </View>

      <View style={styles.group}>
        <AppText variant="h3">Problems</AppText>
        {issues.length === 0 ? (
          <AppText variant="caption" color="textMuted" style={styles.hint}>
            Tell the team if more work is needed or something is wrong. They
            will follow up.
          </AppText>
        ) : (
          issues.map((issue) => (
            <View key={issue._id} style={styles.entry}>
              <AppText variant="body">{issue.note}</AppText>
              <AppText
                variant="caption"
                color={issue.resolved ? "success" : "warning"}
              >
                {issue.resolved
                  ? "The team has followed up"
                  : "Sent to the team"}
                {", "}
                {formatDateTime(issue.at)}
              </AppText>
            </View>
          ))
        )}
        {editable ? (
          <Button
            title="Report a problem"
            variant="tonal"
            size="md"
            fullWidth={false}
            icon="alert-circle-outline"
            onPress={onFlagIssue}
            style={styles.add}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.lg },
  group: { marginBottom: spacing.xxl },
  groupHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hint: { marginTop: 2 },
  thumbs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    marginTop: spacing.md,
  },
  thumbWrap: { width: THUMB, height: THUMB },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    backgroundColor: colors.champagneDeep,
  },
  remove: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  addTile: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  entry: {
    marginTop: spacing.md,
    paddingLeft: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.champagneDeep,
    gap: 2,
  },
  add: { marginTop: spacing.lg },
});
