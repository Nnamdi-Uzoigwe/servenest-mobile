import { AppText, BottomSheet, Button, Notice } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import { colors, radius, spacing, textVariants } from "@/theme";
import { useEffect, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

interface TextSheetProps {
  visible: boolean;
  title: string;
  description?: string;
  label: string;
  placeholder?: string;
  submitLabel: string;
  minLength: number;
  maxLength: number;
  destructive?: boolean;
  onClose: () => void;
  onSubmit: (text: string) => Promise<unknown>;
}

// One bottom sheet for every "write a few words" step: declining, notes, problems and the completion summary
export function TextSheet({
  visible,
  title,
  description,
  label,
  placeholder,
  submitLabel,
  minLength,
  maxLength,
  destructive = false,
  onClose,
  onSubmit,
}: TextSheetProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) {
      setText("");
      setError("");
    }
  }, [visible]);

  async function submit() {
    const value = text.trim();
    if (value.length < minLength) {
      setError(`Write at least ${minLength} characters.`);
      return;
    }

    setBusy(true);
    setError("");
    try {
      await onSubmit(value);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      {description ? (
        <AppText variant="body" color="textMuted" style={styles.description}>
          {description}
        </AppText>
      ) : null}

      <AppText variant="label" style={styles.label}>
        {label}
      </AppText>
      <TextInput
        value={text}
        onChangeText={(v) => {
          setText(v);
          setError("");
        }}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        selectionColor={colors.ink}
        multiline
        maxLength={maxLength}
        textAlignVertical="top"
        style={styles.input}
      />
      <AppText variant="caption" color="textSubtle" style={styles.count}>
        {text.trim().length} of {maxLength}
      </AppText>

      {error ? (
        <View style={styles.error}>
          <Notice message={error} />
        </View>
      ) : null}

      <Button
        title={submitLabel}
        variant={destructive ? "danger" : "primary"}
        loading={busy}
        onPress={submit}
      />
      <Button
        title="Cancel"
        variant="ghost"
        disabled={busy}
        onPress={onClose}
        style={styles.cancel}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  description: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.sm },
  input: {
    ...textVariants.body,
    minHeight: 120,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.field,
    color: colors.text,
  },
  count: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    textAlign: "right",
  },
  error: { marginBottom: spacing.lg },
  cancel: { marginTop: spacing.sm },
});
