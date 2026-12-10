import { AppText, Panel } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { colors, spacing } from "@/theme";
import { useEffect, useState } from "react";
import { StyleSheet, Switch, View } from "react-native";

export function AvailabilityToggle() {
  const available = useAuthStore(
    (s) => s.technicianProfile?.isAvailable ?? false,
  );
  const refreshMe = useAuthStore((s) => s.refreshMe);

  const [value, setValue] = useState(available);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setValue(available), [available]);

  async function change(next: boolean) {
    setValue(next);
    setBusy(true);
    setError("");

    try {
      await api.patch("/technicians/me/availability", { isAvailable: next });
      await refreshMe();
    } catch (err) {
      setValue(!next);
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel tone="outline">
      <View style={styles.row}>
        <View style={styles.text}>
          <AppText variant="h3">
            {value ? "Taking new jobs" : "Not taking new jobs"}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {value
              ? "Dispatch can assign you jobs."
              : "Dispatch is warned before it gives you a job."}
          </AppText>
        </View>

        <Switch
          value={value}
          onValueChange={change}
          disabled={busy}
          trackColor={{ false: colors.champagneDeep, true: colors.ink }}
          thumbColor={colors.paper}
          accessibilityLabel="Taking new jobs"
        />
      </View>

      {error ? (
        <AppText variant="caption" color="danger" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  text: { flex: 1 },
  error: { marginTop: spacing.sm },
});
