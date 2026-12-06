import { TechnicianStepHeader } from "@/components/onboarding/TechnicianStepHeader";
import { ReferenceFields } from "@/components/technician/ReferenceFields";
import { AppText, Button, Notice, Screen } from "@/components/ui";
import { MAX_REFERENCES, MIN_REFERENCES } from "@/constants/trust";
import {
    emptyReference,
    validateReferences,
    type ReferenceDraft,
    type ReferenceErrors,
} from "@/lib/references";
import { useApplicationStore } from "@/store/technicianApplicationStore";
import { spacing } from "@/theme";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

export default function TechnicianReferencesStep() {
  const router = useRouter();
  const { references, phone, referencesError, update } = useApplicationStore();

  const [errors, setErrors] = useState<ReferenceErrors[]>([]);
  const [formError, setFormError] = useState("");

  // The review step sends us back here if the server did not accept the references
  useEffect(() => {
    if (referencesError) {
      setFormError(referencesError);
      update({ referencesError: null });
    }
  }, [referencesError, update]);

  function change(index: number, patch: Partial<ReferenceDraft>) {
    update({
      references: references.map((r, i) =>
        i === index ? { ...r, ...patch } : r,
      ),
    });
    setErrors((list) => list.map((e, i) => (i === index ? {} : e)));
    setFormError("");
  }

  function next() {
    const check = validateReferences(references, phone);
    setErrors(check.errors);
    if (!check.ok) return;

    // Keep the trimmed, cleaned versions
    update({ references: check.clean });
    router.push("/technician/review");
  }

  return (
    <Screen scroll avoidKeyboard contentContainerStyle={styles.content}>
      <TechnicianStepHeader current={4} />

      <AppText variant="h1" style={styles.title}>
        Your references
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.sub}>
        We call {MIN_REFERENCES} people who know your work before we approve
        you. Choose people who will pick up, and tell them to expect a call from
        ServeNest.
      </AppText>

      <View style={styles.notice}>
        <Notice
          tone="info"
          message="A previous employer, a colleague or a past customer works best."
        />
      </View>

      {formError ? (
        <View style={styles.notice}>
          <Notice message={formError} />
        </View>
      ) : null}

      {references.map((reference, i) => (
        <ReferenceFields
          key={i}
          index={i}
          value={reference}
          errors={errors[i]}
          onChange={(patch) => change(i, patch)}
          onRemove={
            i >= MIN_REFERENCES
              ? () => {
                  update({
                    references: references.filter((_, idx) => idx !== i),
                  });
                  setErrors((list) => list.filter((_, idx) => idx !== i));
                }
              : undefined
          }
        />
      ))}

      {references.length < MAX_REFERENCES ? (
        <Button
          title="Add a third reference"
          variant="tonal"
          size="md"
          fullWidth={false}
          icon="add"
          onPress={() =>
            update({ references: [...references, emptyReference()] })
          }
        />
      ) : null}

      <Button title="Continue" onPress={next} style={styles.submit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md, paddingBottom: spacing.xl },
  title: { marginTop: spacing.xxl },
  sub: { marginTop: spacing.xs, marginBottom: spacing.lg },
  notice: { marginBottom: spacing.lg },
  submit: { marginTop: spacing.xl },
});
