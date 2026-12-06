import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import { ReferenceFields } from "@/components/technician/ReferenceFields";
import {
    AppText,
    BackButton,
    Button,
    Loader,
    Notice,
    Screen,
} from "@/components/ui";
import {
    MAX_REFERENCES,
    MIN_REFERENCES,
    OUTCOME_TEXT,
} from "@/constants/trust";
import { api, errorMessage, fieldErrors } from "@/lib/api";
import {
    emptyReference,
    normalizePhone,
    validateReferences,
    type ReferenceDraft,
    type ReferenceErrors,
} from "@/lib/references";
import {
    technicianProfileKey,
    useTechnicianProfile,
} from "@/lib/useTechnicianProfile";
import { useAuthStore } from "@/store/authStore";
import { spacing, type ColorKey } from "@/theme";
import type { TechnicianProfile } from "@/types/api";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

function ReferencesForm({
  profile,
  ownPhone,
}: {
  profile: TechnicianProfile;
  ownPhone?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const original = profile.references ?? [];

  const [drafts, setDrafts] = useState<ReferenceDraft[]>(() => {
    const list: ReferenceDraft[] = original.map((r) => ({
      name: r.name,
      phone: r.phone,
      relationship: r.relationship,
    }));
    while (list.length < MIN_REFERENCES) list.push(emptyReference());
    return list;
  });
  const [errors, setErrors] = useState<ReferenceErrors[]>([]);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // How the call went, as long as the name and number are still the ones that were called
  function statusFor(
    index: number,
    draft: ReferenceDraft,
  ): { text: string; color: ColorKey } | undefined {
    const was = original[index];
    if (!was) return undefined;

    const same =
      normalizePhone(draft.phone) === normalizePhone(was.phone) &&
      draft.name.trim().toLowerCase() === was.name.trim().toLowerCase();

    if (!same)
      return {
        text: "Changed. We will call the new details.",
        color: "textMuted",
      };
    return OUTCOME_TEXT[was.outcome];
  }

  function change(index: number, patch: Partial<ReferenceDraft>) {
    setDrafts((list) =>
      list.map((d, i) => (i === index ? { ...d, ...patch } : d)),
    );
    setErrors((list) => list.map((e, i) => (i === index ? {} : e)));
    setFormError("");
  }

  async function save() {
    const check = validateReferences(drafts, ownPhone);
    setErrors(check.errors);
    setFormError("");
    if (!check.ok) return;

    setSaving(true);
    try {
      await api.put("/technicians/me/references", { references: check.clean });
      await queryClient.invalidateQueries({ queryKey: technicianProfileKey });
      router.back();
    } catch (err) {
      setFormError(fieldErrors(err).references ?? errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Screen scroll avoidKeyboard contentContainerStyle={styles.content}>
      <BackButton />

      <AppText variant="h1" style={styles.title}>
        Your references
      </AppText>
      <AppText variant="body" color="textMuted" style={styles.sub}>
        We call {MIN_REFERENCES} people who know your work before we approve
        you. Tell them to expect a call from ServeNest.
      </AppText>

      <View style={styles.notice}>
        <Notice
          tone="info"
          message="Someone we could not reach can be replaced. Change their name or number and we will call the new details. People you leave alone keep their result."
        />
      </View>

      {formError ? (
        <View style={styles.notice}>
          <Notice message={formError} />
        </View>
      ) : null}

      {drafts.map((draft, i) => (
        <ReferenceFields
          key={i}
          index={i}
          value={draft}
          errors={errors[i]}
          status={statusFor(i, draft)}
          onChange={(patch) => change(i, patch)}
          onRemove={
            i >= MIN_REFERENCES
              ? () => {
                  setDrafts((list) => list.filter((_, idx) => idx !== i));
                  setErrors((list) => list.filter((_, idx) => idx !== i));
                }
              : undefined
          }
        />
      ))}

      {drafts.length < MAX_REFERENCES ? (
        <Button
          title="Add a third reference"
          variant="tonal"
          size="md"
          fullWidth={false}
          icon="add"
          onPress={() => setDrafts((list) => [...list, emptyReference()])}
        />
      ) : null}

      <Button
        title="Save references"
        loading={saving}
        onPress={save}
        style={styles.submit}
      />
    </Screen>
  );
}

export default function EditReferences() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, isError, refetch } = useTechnicianProfile();

  if (isLoading) {
    return (
      <Screen>
        <Loader />
      </Screen>
    );
  }

  if (isError || !data) {
    return (
      <Screen contentContainerStyle={styles.content}>
        <BackButton />
        <View style={styles.sub}>
          <ErrorNotice
            message="We could not load your references."
            onRetry={() => void refetch()}
          />
        </View>
      </Screen>
    );
  }

  return <ReferencesForm profile={data} ownPhone={user?.phone} />;
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md, paddingBottom: spacing.xl },
  title: { marginTop: spacing.xxl },
  sub: { marginTop: spacing.xs, marginBottom: spacing.lg },
  notice: { marginBottom: spacing.lg },
  submit: { marginTop: spacing.xl },
});
