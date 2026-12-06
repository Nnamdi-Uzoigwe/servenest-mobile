import {
  ApplicationChecklist,
  type ChecklistAttention,
} from "@/components/technician/ApplicationChecklist";
import { AppText, Button, Notice, Panel, Screen } from "@/components/ui";
import {
  MIN_REFERENCES,
  REJECTION_MESSAGES,
  splitRejection,
} from "@/constants/trust";
import { api, errorMessage } from "@/lib/api";
import {
  technicianProfileKey,
  useTechnicianProfile,
} from "@/lib/useTechnicianProfile";
import { useAuthStore } from "@/store/authStore";
import { colors, radius, spacing } from "@/theme";
import type { RejectionCode, TechnicianApprovalStatus } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

type Blocked = Exclude<TechnicianApprovalStatus, "approved">;

const COPY: Record<
  Blocked,
  { icon: keyof typeof Ionicons.glyphMap; title: string; message: string }
> = {
  pending: {
    icon: "time-outline",
    title: "Your application is being reviewed",
    message:
      "We check your details and documents, and call your references, before technicians can take jobs. Tap Check status to see if you have been approved.",
  },
  rejected: {
    icon: "close-circle-outline",
    title: "Your application was not approved",
    message:
      "Fix what is listed below, then resubmit. Contact support if you think this is a mistake.",
  },
  suspended: {
    icon: "ban-outline",
    title: "Your account is suspended",
    message: "You cannot take jobs while your account is suspended.",
  },
};

// Which parts of the checklist the ticked reasons point at
function fixesFor(codes: readonly RejectionCode[]) {
  const has = (...wanted: RejectionCode[]) =>
    wanted.some((c) => codes.includes(c));

  return {
    id: has("id_missing", "id_unclear", "id_mismatch"),
    certificate: has("certificate_needed"),
    references: has("references_needed", "reference_unreachable"),
    details: has("details_incomplete"),
  };
}

export default function ApprovalStatus() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.technicianProfile);
  const refreshMe = useAuthStore((s) => s.refreshMe);
  const signOut = useAuthStore((s) => s.signOut);
  const { data: full } = useTechnicianProfile();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const status: Blocked =
    profile?.approvalStatus && profile.approvalStatus !== "approved"
      ? profile.approvalStatus
      : "pending";
  const copy = COPY[status];

  const codes = profile?.rejectionReasons ?? [];
  const fixes = fixesFor(codes);
  const fixCodes = codes.filter((c) => c !== "other") as Exclude<
    RejectionCode,
    "other"
  >[];
  const showFixList = status === "rejected" && codes.length > 0;
  const note = showFixList
    ? splitRejection(profile?.rejectionReason, codes)
    : "";

  // Rejections from before the tick list only have one written message
  const reason =
    status === "rejected" && !showFixList
      ? profile?.rejectionReason
      : status === "suspended"
        ? profile?.suspensionReason
        : undefined;

  const attention: ChecklistAttention | undefined = showFixList
    ? {
        id: fixes.id,
        certificate: fixes.certificate,
        references: fixes.references,
      }
    : undefined;

  const hasId = !!full?.documents.some((d) => d.type === "id_card");
  const referenceCount = full?.references?.length ?? 0;
  const needsReferences =
    !!full && referenceCount < MIN_REFERENCES && status !== "suspended";

  async function check() {
    setLoading(true);
    setError("");
    try {
      // If the account was approved, the route guards switch to the dashboard.
      // The references are reloaded too, so a call that was just recorded shows up.
      await Promise.all([
        refreshMe(),
        queryClient.invalidateQueries({ queryKey: technicianProfileKey }),
      ]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function resubmit() {
    if (!hasId) {
      setError("Add your government ID before you resubmit.");
      return;
    }
    if (referenceCount < MIN_REFERENCES) {
      setError(`Add ${MIN_REFERENCES} references before you resubmit.`);
      return;
    }

    setLoading(true);
    setError("");
    try {
      await api.post("/technicians/me/resubmit", {});
      await refreshMe();
      await queryClient.invalidateQueries({ queryKey: technicianProfileKey });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <View style={styles.tile}>
        <Ionicons name={copy.icon} size={30} color={colors.ink} />
      </View>

      <AppText variant="h1" style={styles.title}>
        {copy.title}
      </AppText>
      <AppText variant="body" color="textMuted">
        {copy.message}
      </AppText>

      {showFixList ? (
        <Panel tone="champagne" style={styles.reason}>
          <AppText variant="h3">What to fix</AppText>

          <View style={styles.fixList}>
            {fixCodes.map((code) => (
              <View key={code} style={styles.fixRow}>
                <View style={styles.bullet} />
                <AppText variant="body" style={styles.fixText}>
                  {REJECTION_MESSAGES[code]}
                </AppText>
              </View>
            ))}
          </View>

          {fixes.details ? (
            <Button
              title="Update my details"
              variant="tonal"
              size="md"
              fullWidth={false}
              onPress={() => router.push("/edit-application")}
              style={styles.fixButton}
            />
          ) : null}

          {note ? (
            <View style={styles.note}>
              <AppText variant="caption" color="textMuted">
                Note from our team
              </AppText>
              <AppText variant="body">{note}</AppText>
            </View>
          ) : null}
        </Panel>
      ) : reason ? (
        <Panel tone="champagne" style={styles.reason}>
          <AppText variant="caption" color="textMuted">
            Reason from the admin team
          </AppText>
          <AppText variant="body" style={styles.reasonText}>
            {reason}
          </AppText>
        </Panel>
      ) : null}

      {needsReferences ? (
        <View style={styles.notice}>
          <Notice
            tone="info"
            message={`Add ${MIN_REFERENCES} references. We call them before we approve you, and we cannot approve an application without them.`}
          />
        </View>
      ) : null}

      {status !== "suspended" ? (
        <View style={styles.checklist}>
          <ApplicationChecklist attention={attention} />
        </View>
      ) : null}

      {error ? (
        <View style={styles.notice}>
          <Notice message={error} />
        </View>
      ) : null}

      <View style={styles.actions}>
        {status === "rejected" ? (
          <Button
            title="Resubmit application"
            loading={loading}
            onPress={resubmit}
          />
        ) : (
          <Button title="Check status" loading={loading} onPress={check} />
        )}

        {status !== "suspended" ? (
          <Button
            title="Edit details"
            variant="tonal"
            onPress={() => router.push("/edit-application")}
          />
        ) : null}

        <Button title="Sign out" variant="ghost" onPress={() => signOut()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.xxxl, paddingBottom: spacing.xl },
  tile: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.champagne,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xl,
  },
  title: { marginBottom: spacing.md },
  reason: { marginTop: spacing.xl },
  reasonText: { marginTop: spacing.xs },
  fixList: { marginTop: spacing.md, gap: spacing.md },
  fixRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.warning,
    marginTop: 8,
  },
  fixText: { flex: 1 },
  fixButton: { marginTop: spacing.lg },
  note: { marginTop: spacing.lg, gap: 2 },
  checklist: { marginTop: spacing.xxl },
  notice: { marginTop: spacing.lg },
  actions: { marginTop: spacing.xxl, gap: spacing.sm },
});
