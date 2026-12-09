import { AppText, Avatar, Button, Panel } from "@/components/ui";
import { colors, spacing } from "@/theme";
import type { AssignedTechnician, BookingStatus } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { Linking, StyleSheet, View } from "react-native";

function Check({ text }: { text: string }) {
  return (
    <View style={styles.check}>
      <Ionicons name="checkmark-circle" size={18} color={colors.success} />
      <AppText variant="body">{text}</AppText>
    </View>
  );
}

interface TechnicianCardProps {
  technician: AssignedTechnician;
  status: BookingStatus;
}

// Who is coming, and what we checked about them
export function TechnicianCard({ technician: t, status }: TechnicianCardProps) {
  const first = t.name.split(" ")[0];
  const active = status === "assigned" || status === "ongoing";
  const vouched = t.checks.referencesVouched;

  return (
    <View>
      <AppText variant="h2" style={styles.title}>
        Your technician
      </AppText>

      <Panel tone="outline">
        <View style={styles.row}>
          <Avatar name={t.name} uri={t.avatarUrl} size={64} />

          <View style={styles.text}>
            <AppText variant="h3">{t.name}</AppText>
            <AppText variant="caption" color="textMuted">
              {t.yearsOfExperience}{" "}
              {t.yearsOfExperience === 1 ? "year" : "years"} of experience,{" "}
              {t.completedJobsCount}{" "}
              {t.completedJobsCount === 1 ? "job" : "jobs"} done
            </AppText>
            {t.ratingAverage ? (
              <View style={styles.rating}>
                <Ionicons name="star" size={14} color={colors.brass} />
                <AppText variant="caption" color="textMuted">
                  {t.ratingAverage.toFixed(1)}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.checks}>
          <AppText variant="caption" color="textMuted">
            What we checked
          </AppText>
          <Check text="Approved by ServeNest" />
          {t.checks.idReviewed ? <Check text="Government ID checked" /> : null}
          {vouched > 0 ? (
            <Check
              text={`${vouched} ${vouched === 1 ? "reference" : "references"} vouched`}
            />
          ) : null}
        </View>

        {t.phone ? (
          <Button
            title={`Call ${first}`}
            icon="call-outline"
            variant="tonal"
            size="md"
            onPress={() => void Linking.openURL(`tel:${t.phone}`)}
            style={styles.call}
          />
        ) : active ? (
          <AppText variant="caption" color="textMuted" style={styles.call}>
            You can call {first} once they accept the job.
          </AppText>
        ) : null}
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.lg },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  text: { flex: 1, gap: 2 },
  rating: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  checks: { marginTop: spacing.xl, gap: spacing.sm },
  check: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  call: { marginTop: spacing.xl },
});
