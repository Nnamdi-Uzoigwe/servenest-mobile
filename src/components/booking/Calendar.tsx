import { AppText } from "@/components/ui";
import { MAX_DAYS_AHEAD } from "@/constants/booking";
import {
    MONTH_NAMES,
    addDays,
    formatDateLong,
    lagosNow,
    pad,
} from "@/lib/lagosTime";
import { colors, radius, spacing } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface CalendarProps {
  value: string | null;
  onSelect: (date: string) => void;
}

const monthIndex = (year: number, month: number) => year * 12 + month;

// A month grid that only offers days the server will accept: today up to 60 days ahead
export function Calendar({ value, onSelect }: CalendarProps) {
  const today = lagosNow().date;
  const last = addDays(today, MAX_DAYS_AHEAD);

  const start = value ?? today;
  const [view, setView] = useState({
    year: Number(start.slice(0, 4)),
    month: Number(start.slice(5, 7)) - 1,
  });

  const lead =
    (new Date(Date.UTC(view.year, view.month, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(
    Date.UTC(view.year, view.month + 1, 0),
  ).getUTCDate();

  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => `${view.year}-${pad(view.month + 1)}-${pad(i + 1)}`,
    ),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const current = monthIndex(view.year, view.month);
  const canPrev =
    current >
    monthIndex(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1);
  const canNext =
    current <
    monthIndex(Number(last.slice(0, 4)), Number(last.slice(5, 7)) - 1);

  function shift(delta: number) {
    setView((v) => {
      const total = monthIndex(v.year, v.month) + delta;
      return { year: Math.floor(total / 12), month: total % 12 };
    });
  }

  return (
    <View>
      <View style={styles.head}>
        <AppText variant="h3">
          {MONTH_NAMES[view.month]} {view.year}
        </AppText>

        <View style={styles.arrows}>
          <Pressable
            onPress={() => shift(-1)}
            disabled={!canPrev}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            style={[styles.arrow, !canPrev && styles.arrowOff]}
          >
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </Pressable>
          <Pressable
            onPress={() => shift(1)}
            disabled={!canNext}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Next month"
            style={[styles.arrow, !canNext && styles.arrowOff]}
          >
            <Ionicons name="chevron-forward" size={20} color={colors.ink} />
          </Pressable>
        </View>
      </View>

      <View style={styles.week}>
        {DAY_LABELS.map((label) => (
          <View key={label} style={styles.cell}>
            <AppText variant="caption" color="textSubtle">
              {label}
            </AppText>
          </View>
        ))}
      </View>

      {weeks.map((week, row) => (
        <View key={row} style={styles.week}>
          {week.map((date, col) => {
            if (!date) return <View key={col} style={styles.cell} />;

            const disabled = date < today || date > last;
            const selected = date === value;
            const isToday = date === today;

            return (
              <Pressable
                key={col}
                disabled={disabled}
                onPress={() => onSelect(date)}
                accessibilityRole="button"
                accessibilityLabel={formatDateLong(date)}
                accessibilityState={{ selected, disabled }}
                style={styles.cell}
              >
                <View
                  style={[
                    styles.day,
                    selected && styles.daySelected,
                    !selected && isToday && styles.dayToday,
                  ]}
                >
                  <AppText
                    variant="bodyMedium"
                    color={
                      selected ? "onInk" : disabled ? "textSubtle" : "text"
                    }
                    style={disabled && styles.dayOff}
                  >
                    {Number(date.slice(8))}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  arrows: { flexDirection: "row", gap: spacing.sm },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.field,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowOff: { opacity: 0.35 },
  week: { flexDirection: "row" },
  cell: { flex: 1, alignItems: "center", paddingVertical: 3 },
  day: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  daySelected: { backgroundColor: colors.ink },
  dayToday: { borderWidth: 1.5, borderColor: colors.ink },
  dayOff: { opacity: 0.45 },
});
