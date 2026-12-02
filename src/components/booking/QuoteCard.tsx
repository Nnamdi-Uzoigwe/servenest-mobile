import { AppText, Button, Panel } from "@/components/ui";
import { QUOTE_LABEL } from "@/constants/booking";
import { formatDateLong } from "@/lib/lagosTime";
import { formatNaira } from "@/lib/money";
import { colors, spacing } from "@/theme";
import type { Quote } from "@/types/api";
import { StyleSheet, View } from "react-native";

interface QuoteCardProps {
  quote: Quote;
  // True while the customer can still accept or decline it
  active: boolean;
  busy: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

// An open quote is an emerald panel, so it cannot be missed. An answered one settles to champagne.
export function QuoteCard({
  quote,
  active,
  busy,
  onAccept,
  onDecline,
}: QuoteCardProps) {
  const fg = active ? "onInk" : "text";
  const muted = active ? "onInkMuted" : "textMuted";
  const line = active ? colors.inkLine : colors.champagneDeep;

  const expired =
    quote.status === "expired" || (quote.status === "sent" && quote.isExpired);
  const status = expired ? QUOTE_LABEL.expired : QUOTE_LABEL[quote.status];

  return (
    <Panel tone={active ? "ink" : "champagne"}>
      <View style={styles.head}>
        <AppText variant="caption" color={muted}>
          {quote.version > 1
            ? `Revised quote, version ${quote.version}`
            : "Quote"}
        </AppText>
        <AppText variant="caption" color={muted}>
          {status}
        </AppText>
      </View>

      <AppText
        variant="h1"
        color={fg}
        numberOfLines={1}
        adjustsFontSizeToFit
        style={styles.total}
      >
        {formatNaira(quote.total)}
      </AppText>

      <View style={[styles.items, { borderTopColor: line }]}>
        {quote.items.map((item, i) => (
          <View
            key={`${item.label}-${i}`}
            style={[styles.item, { borderBottomColor: line }]}
          >
            <View style={styles.itemText}>
              <AppText variant="bodyMedium" color={fg}>
                {item.label}
              </AppText>
              {item.quantity > 1 ? (
                <AppText variant="caption" color={muted}>
                  {item.quantity} x {formatNaira(item.unitPrice)}
                </AppText>
              ) : null}
            </View>
            <AppText variant="bodyMedium" color={fg}>
              {formatNaira(item.amount)}
            </AppText>
          </View>
        ))}

        {quote.discount > 0 ? (
          <>
            <View style={styles.sum}>
              <AppText variant="body" color={muted}>
                Items
              </AppText>
              <AppText variant="body" color={fg}>
                {formatNaira(quote.subtotal)}
              </AppText>
            </View>
            <View style={styles.sum}>
              <AppText variant="body" color={muted}>
                Discount
              </AppText>
              <AppText variant="body" color={fg}>
                -{formatNaira(quote.discount)}
              </AppText>
            </View>
          </>
        ) : null}

        <View style={styles.sum}>
          <AppText variant="bodyMedium" color={fg}>
            Total
          </AppText>
          <AppText variant="bodyMedium" color={fg}>
            {formatNaira(quote.total)}
          </AppText>
        </View>
      </View>

      {quote.notes ? (
        <View style={styles.notes}>
          <AppText variant="caption" color={muted}>
            Notes from us
          </AppText>
          <AppText variant="body" color={fg}>
            {quote.notes}
          </AppText>
        </View>
      ) : null}

      {quote.status === "sent" && !quote.isExpired ? (
        <AppText variant="caption" color={muted} style={styles.valid}>
          Valid until {formatDateLong(quote.validUntil)}
        </AppText>
      ) : null}

      {expired ? (
        <AppText variant="caption" color={muted} style={styles.valid}>
          Expired at the end of {formatDateLong(quote.validUntil)}. We will send
          a new one.
        </AppText>
      ) : null}

      {quote.status === "declined" && quote.declineReason ? (
        <AppText variant="caption" color={muted} style={styles.valid}>
          Your reason: {quote.declineReason}
        </AppText>
      ) : null}

      {active ? (
        <View style={styles.actions}>
          <Button
            title="Accept quote"
            variant="champagne"
            loading={busy}
            onPress={onAccept}
          />
          <Button
            title="Decline"
            variant="ghostOnInk"
            disabled={busy}
            onPress={onDecline}
          />
        </View>
      ) : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", justifyContent: "space-between" },
  total: { marginTop: spacing.xs },
  items: { marginTop: spacing.lg, borderTopWidth: 1 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  itemText: { flex: 1 },
  sum: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: spacing.md,
  },
  notes: { marginTop: spacing.lg, gap: 2 },
  valid: { marginTop: spacing.lg },
  actions: { marginTop: spacing.xl, gap: spacing.sm },
});
