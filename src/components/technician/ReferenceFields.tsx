import { AppText, Chip, Input, Panel } from "@/components/ui";
import { RELATIONSHIPS } from "@/constants/trust";
import type { ReferenceDraft, ReferenceErrors } from "@/lib/references";
import { spacing, type ColorKey } from "@/theme";
import { Pressable, StyleSheet, View } from "react-native";

interface ReferenceFieldsProps {
  index: number;
  value: ReferenceDraft;
  errors?: ReferenceErrors;
  onChange: (patch: Partial<ReferenceDraft>) => void;
  // Only offered for the optional third reference
  onRemove?: () => void;
  // How the call went, shown when editing a reference that was already added
  status?: { text: string; color: ColorKey };
}

export function ReferenceFields({
  index,
  value,
  errors,
  onChange,
  onRemove,
  status,
}: ReferenceFieldsProps) {
  return (
    <Panel tone="outline" style={styles.panel}>
      <View style={styles.head}>
        <AppText variant="h3">Reference {index + 1}</AppText>
        {onRemove ? (
          <Pressable
            onPress={onRemove}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Remove reference ${index + 1}`}
          >
            <AppText variant="bodyMedium" color="danger">
              Remove
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {status ? (
        <AppText variant="caption" color={status.color} style={styles.status}>
          {status.text}
        </AppText>
      ) : null}

      <Input
        label="Full name"
        icon="person-outline"
        placeholder="Tunde Bakare"
        value={value.name}
        onChangeText={(v) => onChange({ name: v })}
        error={errors?.name}
        autoCapitalize="words"
        containerStyle={styles.field}
      />

      <Input
        label="Phone number"
        icon="call-outline"
        placeholder="08012345678"
        value={value.phone}
        onChangeText={(v) => onChange({ phone: v })}
        error={errors?.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        containerStyle={styles.field}
      />

      <AppText variant="label" style={styles.label}>
        How do you know them?
      </AppText>
      <View style={styles.chips}>
        {RELATIONSHIPS.map((r) => (
          <Chip
            key={r.value}
            label={r.label}
            selected={value.relationship === r.value}
            onPress={() => onChange({ relationship: r.value })}
          />
        ))}
      </View>
      {errors?.relationship ? (
        <AppText variant="caption" color="danger" style={styles.error}>
          {errors.relationship}
        </AppText>
      ) : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  panel: { marginBottom: spacing.lg },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  status: { marginTop: spacing.xs },
  field: { marginTop: spacing.lg },
  label: { marginTop: spacing.xl, marginBottom: spacing.md },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  error: { marginTop: spacing.sm },
});
