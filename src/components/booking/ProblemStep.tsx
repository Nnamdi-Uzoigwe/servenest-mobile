import { PhotoPicker } from "@/components/booking/PhotoPicker";
import { AppText, Button, Input, Notice, Panel } from "@/components/ui";
import { formatNaira } from "@/lib/money";
import { MAX_PHOTOS, type PhotoUploads } from "@/lib/usePhotoUploads";
import { spacing } from "@/theme";
import type { CatalogService } from "@/types/api";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

interface ProblemStepProps {
  service: CatalogService;
  description: string;
  phone: string;
  photos: PhotoUploads;
  onChange: (patch: { description?: string; phone?: string }) => void;
  onNext: () => void;
}

interface Errors {
  description?: string;
  phone?: string;
  photos?: string;
}

export function ProblemStep({
  service,
  description,
  phone,
  photos,
  onChange,
  onNext,
}: ProblemStepProps) {
  const [errors, setErrors] = useState<Errors>({});

  function addPhotos() {
    Alert.alert("Add photos", undefined, [
      {
        text: "Choose from gallery",
        onPress: () => void photos.add("library"),
      },
      { text: "Take a photo", onPress: () => void photos.add("camera") },
      { text: "Cancel", style: "cancel" },
    ]);
  }

  function next() {
    const found: Errors = {};
    const text = description.trim();
    const cleanPhone = phone.replace(/[\s-]/g, "");

    if (text.length < 10)
      found.description = "Describe the problem in at least 10 characters";
    if (text.length > 1000)
      found.description = "Keep the description under 1000 characters";
    if (!/^\+?\d{10,15}$/.test(cleanPhone))
      found.phone = "Enter a valid phone number";
    if (photos.uploading)
      found.photos = "Wait for your photos to finish uploading.";
    else if (photos.failed)
      found.photos = "Retry or remove the photos that failed to upload.";

    setErrors(found);
    if (Object.keys(found).length) return;

    onChange({ description: text, phone: cleanPhone });
    onNext();
  }

  return (
    <View>
      <AppText variant="h1">Describe the problem</AppText>
      <AppText variant="body" color="textMuted" style={styles.sub}>
        The more detail you give, the more accurate your quote will be.
      </AppText>

      <Panel tone="champagne" style={styles.service}>
        <AppText variant="bodyMedium">{service.name}</AppText>
        <AppText variant="caption" color="textMuted">
          From {formatNaira(service.startingPrice)}
        </AppText>
      </Panel>

      <Input
        label="What needs fixing?"
        placeholder="For example: the kitchen tap drips all night and the pipe under the sink is wet."
        value={description}
        onChangeText={(v) => {
          onChange({ description: v });
          if (errors.description)
            setErrors((e) => ({ ...e, description: undefined }));
        }}
        error={errors.description}
        hint={`${description.length}/1000`}
        multiline
        maxLength={1000}
        containerStyle={styles.field}
      />

      <AppText variant="label" style={styles.label}>
        Photos (optional)
      </AppText>
      <PhotoPicker
        photos={photos.photos}
        max={MAX_PHOTOS}
        onAdd={addPhotos}
        onRemove={photos.remove}
        onRetry={photos.retry}
      />
      <AppText
        variant="caption"
        color={errors.photos ? "danger" : "textMuted"}
        style={styles.hint}
      >
        {errors.photos ??
          `Up to ${MAX_PHOTOS}. Clear photos help us quote correctly.`}
      </AppText>
      {photos.error ? (
        <View style={styles.notice}>
          <Notice message={photos.error} />
        </View>
      ) : null}

      <Input
        label="Phone number"
        icon="call-outline"
        placeholder="08012345678"
        value={phone}
        onChangeText={(v) => {
          onChange({ phone: v });
          if (errors.phone) setErrors((e) => ({ ...e, phone: undefined }));
        }}
        error={errors.phone}
        hint="Your technician uses this to reach you."
        keyboardType="phone-pad"
        autoComplete="tel"
        containerStyle={styles.phone}
      />

      <Button title="Continue" onPress={next} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: spacing.xs, marginBottom: spacing.xl },
  service: { marginBottom: spacing.xl },
  field: { marginBottom: spacing.xl },
  label: { marginBottom: spacing.md },
  hint: { marginTop: spacing.sm },
  notice: { marginTop: spacing.md },
  phone: { marginTop: spacing.xl },
  submit: { marginTop: spacing.xxl },
});
