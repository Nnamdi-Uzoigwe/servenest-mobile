import { Calendar } from "@/components/booking/Calendar";
import { AppText, Button } from "@/components/ui";
import { WINDOWS } from "@/constants/booking";
import { formatDateLong, lagosNow } from "@/lib/lagosTime";
import { colors, radius, spacing } from "@/theme";
import type { BookingWindow } from "@/types/api";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface ScheduleStepProps {
  date: string | null;
  slot: BookingWindow | null;
  onChange: (patch: {
    date?: string | null;
    slot?: BookingWindow | null;
  }) => void;
  onNext: () => void;
}

export function ScheduleStep({
  date,
  slot,
  onChange,
  onNext,
}: ScheduleStepProps) {
  const [errors, setErrors] = useState<{ date?: string; slot?: string }>({});

  const now = lagosNow();
  // The server refuses a window with less than an hour left, so it is not offered
  const closed = (end: number) => date === now.date && end - now.hour < 1;

  function selectDate(next: string) {
    const stillOpen = slot
      ? !(
          next === now.date &&
          WINDOWS.find((w) => w.value === slot)!.end - now.hour < 1
        )
      : false;
    onChange({ date: next, slot: stillOpen ? slot : null });
    setErrors({});
  }

  function next() {
    const found: { date?: string; slot?: string } = {};
    if (!date) found.date = "Choose a date";
    if (!slot) found.slot = "Choose a time window";

    setErrors(found);
    if (found.date || found.slot) return;
    onNext();
  }

  return (
    <View>
      <AppText variant="h1">When should we come?</AppText>
      <AppText variant="body" color="textMuted" style={styles.sub}>
        Pick the day and time that suits you. We confirm it when we review your
        request.
      </AppText>

      <Calendar value={date} onSelect={selectDate} />
      {errors.date ? (
        <AppText variant="caption" color="danger" style={styles.error}>
          {errors.date}
        </AppText>
      ) : null}

      <AppText variant="h3" style={styles.windowTitle}>
        {date ? formatDateLong(date) : "Time window"}
      </AppText>

      <View style={styles.windows}>
        {WINDOWS.map((w) => {
          const disabled = closed(w.end);
          const selected = slot === w.value;

          return (
            <Pressable
              key={w.value}
              disabled={disabled}
              onPress={() => {
                onChange({ slot: w.value });
                setErrors((e) => ({ ...e, slot: undefined }));
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled }}
              style={[
                styles.window,
                selected && styles.windowSelected,
                disabled && styles.windowOff,
              ]}
            >
              <View style={styles.windowText}>
                <AppText
                  variant="bodyMedium"
                  color={selected ? "onInk" : "text"}
                >
                  {w.label}
                </AppText>
                <AppText
                  variant="caption"
                  color={selected ? "onInkMuted" : "textMuted"}
                >
                  {disabled ? "Already passed today" : w.range}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
      {errors.slot ? (
        <AppText variant="caption" color="danger" style={styles.error}>
          {errors.slot}
        </AppText>
      ) : null}

      <Button title="Continue" onPress={next} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: spacing.xs, marginBottom: spacing.xl },
  error: { marginTop: spacing.sm },
  windowTitle: { marginTop: spacing.xl, marginBottom: spacing.md },
  windows: { gap: spacing.sm },
  window: {
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.field,
  },
  windowSelected: { backgroundColor: colors.ink },
  windowOff: { opacity: 0.45 },
  windowText: { gap: 2 },
  submit: { marginTop: spacing.xxl },
});
