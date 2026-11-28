import { AppText, Button, Panel } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

interface DoneStepProps {
  reference: string;
  onViewBookings: () => void;
  onHome: () => void;
}

const NEXT = [
  "We review your request.",
  "You get a quote to accept or decline.",
  "Once you accept and pay, we assign a technician.",
];

export function DoneStep({ reference, onViewBookings, onHome }: DoneStepProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.tick}>
        <Ionicons name="checkmark" size={36} color={colors.onInk} />
      </View>

      <AppText variant="h1" style={styles.title}>
        Request sent
      </AppText>
      <AppText variant="body" color="textMuted">
        We have your request and will review it shortly.
      </AppText>

      <Panel tone="champagne" style={styles.reference}>
        <AppText variant="caption" color="textMuted">
          Your reference
        </AppText>
        <AppText variant="h1" color="ink" selectable>
          {reference}
        </AppText>
      </Panel>

      <AppText variant="h3" style={styles.nextTitle}>
        What happens next
      </AppText>
      {NEXT.map((line, i) => (
        <View key={line} style={styles.step}>
          <View style={styles.number}>
            <AppText variant="caption" color="onInk">
              {i + 1}
            </AppText>
          </View>
          <AppText variant="body" style={styles.stepText}>
            {line}
          </AppText>
        </View>
      ))}

      <View style={styles.actions}>
        <Button title="View my bookings" onPress={onViewBookings} />
        <Button title="Back to home" variant="ghost" onPress={onHome} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: spacing.xxl },
  tick: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xl,
  },
  title: { marginBottom: spacing.sm },
  reference: { marginTop: spacing.xl },
  nextTitle: { marginTop: spacing.xxl, marginBottom: spacing.md },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  number: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: { flex: 1 },
  actions: { marginTop: spacing.xxl, gap: spacing.sm },
});
