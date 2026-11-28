import { AppText, Button, Notice, Panel } from "@/components/ui";
import { windowLabel } from "@/constants/booking";
import { formatDateLong } from "@/lib/lagosTime";
import { formatDuration, formatNaira } from "@/lib/money";
import { colors, radius, spacing } from "@/theme";
import type { BookingWindow, CatalogService, SavedAddress } from "@/types/api";
import { Image } from "expo-image";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface ReviewStepProps {
  service: CatalogService;
  description: string;
  phone: string;
  photoUris: string[];
  address: SavedAddress | undefined;
  date: string;
  slot: BookingWindow;
  submitting: boolean;
  error: { message: string; step?: number } | null;
  onEdit: (step: number) => void;
  onSubmit: () => void;
}

function Section({
  title,
  step,
  onEdit,
  children,
}: {
  title: string;
  step: number;
  onEdit: (step: number) => void;
  children: ReactNode;
}) {
  return (
    <Panel tone="champagne" style={styles.section}>
      <View style={styles.sectionHead}>
        <AppText variant="h3">{title}</AppText>
        <Pressable
          onPress={() => onEdit(step)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${title}`}
        >
          <AppText variant="bodyMedium" color="ink">
            Edit
          </AppText>
        </Pressable>
      </View>
      {children}
    </Panel>
  );
}

export function ReviewStep({
  service,
  description,
  phone,
  photoUris,
  address,
  date,
  slot,
  submitting,
  error,
  onEdit,
  onSubmit,
}: ReviewStepProps) {
  return (
    <View>
      <AppText variant="h1">Review your request</AppText>
      <AppText variant="body" color="textMuted" style={styles.sub}>
        Check everything, then send it. You can still edit any part.
      </AppText>

      <Panel tone="ink" style={styles.service}>
        <AppText variant="h3" color="onInk">
          {service.name}
        </AppText>
        <AppText variant="body" color="onInkMuted">
          Starting from {formatNaira(service.startingPrice)}, about{" "}
          {formatDuration(service.estimatedDurationMinutes)}
        </AppText>
        <AppText variant="caption" color="onInkMuted" style={styles.note}>
          {service.pricingNote || "The final price is confirmed in your quote."}
        </AppText>
      </Panel>

      <Section title="The problem" step={0} onEdit={onEdit}>
        <AppText variant="body">{description}</AppText>

        {photoUris.length > 0 ? (
          <View style={styles.thumbs}>
            {photoUris.map((uri) => (
              <Image
                key={uri}
                source={{ uri }}
                style={styles.thumb}
                contentFit="cover"
              />
            ))}
          </View>
        ) : null}

        <AppText variant="caption" color="textMuted" style={styles.meta}>
          Phone: {phone}
        </AppText>
      </Section>

      <Section title="Address" step={1} onEdit={onEdit}>
        {address ? (
          <>
            <AppText variant="body">{address.street}</AppText>
            {address.landmark ? (
              <AppText variant="caption" color="textMuted">
                {address.landmark}
              </AppText>
            ) : null}
            <AppText variant="caption" color="textMuted">
              {address.city}, {address.state}
            </AppText>
          </>
        ) : (
          <AppText variant="body" color="danger">
            No address chosen
          </AppText>
        )}
      </Section>

      <Section title="Date and time" step={2} onEdit={onEdit}>
        <AppText variant="body">{formatDateLong(date)}</AppText>
        <AppText variant="caption" color="textMuted">
          {windowLabel(slot)} window
        </AppText>
      </Section>

      <Notice
        tone="info"
        message="This is a request, not a payment. We review it, send you a quote, and you only pay once you accept it."
      />

      {error ? (
        <View style={styles.error}>
          <Notice message={error.message} />
          {error.step !== undefined ? (
            <Button
              title="Fix this"
              variant="tonal"
              size="md"
              fullWidth={false}
              onPress={() => onEdit(error.step!)}
              style={styles.fix}
            />
          ) : null}
        </View>
      ) : null}

      <Button
        title="Send request"
        loading={submitting}
        disabled={!address}
        onPress={onSubmit}
        style={styles.submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: spacing.xs, marginBottom: spacing.xl },
  service: { marginBottom: spacing.md },
  note: { marginTop: spacing.xs },
  section: { marginBottom: spacing.md },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  thumbs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.champagneDeep,
  },
  meta: { marginTop: spacing.md },
  error: { marginTop: spacing.lg },
  fix: { marginTop: spacing.md },
  submit: { marginTop: spacing.xl },
});
