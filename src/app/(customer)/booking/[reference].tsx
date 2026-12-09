import { BookingTimeline } from "@/components/booking/BookingTimeline";
import { PhotoStrip } from "@/components/booking/PhotoStrip";
import { QuoteCard } from "@/components/booking/QuoteCard";
import { StatusPill } from "@/components/booking/StatusPill";
import { TechnicianCard } from "@/components/booking/TechnicianCard";
import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import {
  AppText,
  BackButton,
  BottomSheet,
  Button,
  Input,
  Loader,
  Notice,
  Panel,
} from "@/components/ui";
import {
  CANCELLABLE,
  QUOTE_LABEL,
  STATUS_MESSAGE,
  windowLabel,
} from "@/constants/booking";
import { ApiError, errorMessage } from "@/lib/api";
import {
  useAcceptQuote,
  useBooking,
  useBookingQuotes,
  useCancelBooking,
  useDeclineQuote,
} from "@/lib/bookings";
import { formatDateLong } from "@/lib/lagosTime";
import { formatDuration, formatNaira } from "@/lib/money";
import { useRefetchOnFocus } from "@/lib/useRefetchOnFocus";
import { colors, layout, spacing } from "@/theme";
import type { Quote } from "@/types/api";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.detailRow}>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
      {children}
    </View>
  );
}

function EarlierQuote({ quote }: { quote: Quote }) {
  const expired =
    quote.status === "expired" || (quote.status === "sent" && quote.isExpired);

  return (
    <View style={styles.earlier}>
      <View style={styles.earlierTop}>
        <AppText variant="bodyMedium">Version {quote.version}</AppText>
        <AppText variant="bodyMedium">{formatNaira(quote.total)}</AppText>
      </View>
      <AppText variant="caption" color="textMuted">
        {expired ? QUOTE_LABEL.expired : QUOTE_LABEL[quote.status]}
        {quote.status === "declined" && quote.declineReason
          ? `. Your reason: ${quote.declineReason}`
          : ""}
      </AppText>
    </View>
  );
}

export default function BookingDetail() {
  const router = useRouter();
  const { reference = "" } = useLocalSearchParams<{ reference?: string }>();

  const bookingQuery = useBooking(reference);
  const quotesQuery = useBookingQuotes(reference);
  const accept = useAcceptQuote(reference);
  const decline = useDeclineQuote(reference);
  const cancel = useCancelBooking(reference);

  const [sheet, setSheet] = useState<"decline" | "cancel" | null>(null);
  const [reason, setReason] = useState("");
  const [sheetError, setSheetError] = useState("");
  const [actionError, setActionError] = useState("");
  const [flash, setFlash] = useState("");

  const booking = bookingQuery.data;
  const quotes = quotesQuery.data ?? [];
  const latest = quotes[0];

  const { refetch: refetchBooking } = bookingQuery;
  const { refetch: refetchQuotes } = quotesQuery;

  const refreshAll = useCallback(() => {
    void refetchBooking();
    void refetchQuotes();
  }, [refetchBooking, refetchQuotes]);

  // Staff change things on their side, so reload when the person comes back to this screen
  useRefetchOnFocus(refreshAll);

  // A quote can run out while the screen is open. The server closes it when the quotes load,
  // so if the booking still says "quote ready" the booking is reloaded to match.
  const bookingStatus = booking?.status;
  const latestStatus = latest?.status;
  const latestExpired = latest?.isExpired;

  useEffect(() => {
    if (
      bookingStatus === "quote_sent" &&
      latest &&
      (latestStatus !== "sent" || latestExpired)
    ) {
      void refetchBooking();
    }
  }, [bookingStatus, latest, latestStatus, latestExpired, refetchBooking]);

  if (bookingQuery.isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <Loader fullScreen />
      </SafeAreaView>
    );
  }

  if (bookingQuery.isError || !booking) {
    const missing =
      bookingQuery.error instanceof ApiError &&
      bookingQuery.error.status === 404;

    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.padded}>
          <BackButton />
          <View style={styles.errorBody}>
            {missing ? (
              <Notice message="We could not find that booking." />
            ) : (
              <ErrorNotice onRetry={refreshAll} />
            )}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const message = STATUS_MESSAGE[booking.status];

  let extra = "";
  if (booking.status === "rejected" && booking.rejectionReason) {
    extra = `Reason: ${booking.rejectionReason}`;
  }
  if (booking.status === "cancelled" && booking.cancellation) {
    extra =
      `${booking.cancellation.by === "customer" ? "You cancelled this booking." : "Our team cancelled this booking."}` +
      (booking.cancellation.reason
        ? ` Reason: ${booking.cancellation.reason}`
        : "");
  }

  const canReply =
    booking.status === "quote_sent" &&
    latest?.status === "sent" &&
    !latest.isExpired;
  const canCancel = CANCELLABLE.includes(booking.status);
  const closed =
    booking.status === "completed" ||
    booking.status === "cancelled" ||
    booking.status === "rejected";

  function openSheet(which: "decline" | "cancel") {
    setReason("");
    setSheetError("");
    setActionError("");
    setFlash("");
    setSheet(which);
  }

  function confirmAccept() {
    if (!latest) return;

    Alert.alert(
      "Accept this quote?",
      `You are accepting a quote of ${formatNaira(latest.total)}. You will pay once online payment opens.`,
      [
        { text: "Not yet", style: "cancel" },
        {
          text: "Accept quote",
          onPress: async () => {
            setActionError("");
            setFlash("");
            try {
              await accept.mutateAsync();
              setFlash(
                "Quote accepted. We will tell you here when payment opens.",
              );
            } catch (err) {
              setActionError(errorMessage(err));
            }
          },
        },
      ],
    );
  }

  async function submitDecline() {
    setSheetError("");
    try {
      await decline.mutateAsync(reason.trim() || undefined);
      setSheet(null);
      setFlash("Quote declined. We will prepare a revised one.");
    } catch (err) {
      setSheetError(errorMessage(err));
    }
  }

  async function submitCancel() {
    setSheetError("");
    try {
      await cancel.mutateAsync(reason.trim() || undefined);
      setSheet(null);
      setFlash("Your booking was cancelled.");
    } catch (err) {
      setSheetError(errorMessage(err));
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={bookingQuery.isRefetching}
            onRefresh={refreshAll}
            tintColor={colors.ink}
            colors={[colors.ink]}
          />
        }
      >
        <BackButton />

        <View style={styles.title}>
          <AppText variant="caption" color="textMuted">
            {booking.reference}
          </AppText>
          <AppText variant="h1" style={styles.name}>
            {booking.serviceSnapshot.name}
          </AppText>
          <StatusPill status={booking.status} />
        </View>

        {flash ? (
          <View style={styles.block}>
            <Notice tone="info" message={flash} />
          </View>
        ) : null}

        <Panel tone="champagne" style={styles.block}>
          <AppText variant="h3">{message.title}</AppText>
          <AppText variant="body" color="textMuted" style={styles.statusText}>
            {message.text}
          </AppText>
          {extra ? (
            <AppText variant="body" style={styles.statusText}>
              {extra}
            </AppText>
          ) : null}
        </Panel>

        {booking.assignedTechnician ? (
          <View style={styles.section}>
            <TechnicianCard
              technician={booking.assignedTechnician}
              status={booking.status}
            />
          </View>
        ) : null}

        {latest ? (
          <View style={styles.section}>
            <AppText variant="h2" style={styles.sectionTitle}>
              Quote
            </AppText>

            <QuoteCard
              quote={latest}
              active={canReply}
              busy={accept.isPending}
              onAccept={confirmAccept}
              onDecline={() => openSheet("decline")}
            />

            {actionError ? (
              <View style={styles.block}>
                <Notice message={actionError} />
              </View>
            ) : null}

            {booking.status === "awaiting_payment" ? (
              <Button
                title="Payment opens soon"
                disabled
                style={styles.block}
              />
            ) : null}

            {quotes.length > 1 ? (
              <View style={styles.block}>
                <AppText
                  variant="label"
                  color="textMuted"
                  style={styles.earlierTitle}
                >
                  Earlier quotes
                </AppText>
                {quotes.slice(1).map((quote) => (
                  <EarlierQuote key={quote._id} quote={quote} />
                ))}
              </View>
            ) : null}
          </View>
        ) : quotesQuery.isError ? (
          <View style={styles.block}>
            <ErrorNotice
              message="We could not load your quote."
              onRetry={refreshAll}
            />
          </View>
        ) : null}

        <View style={styles.section}>
          <AppText variant="h2" style={styles.sectionTitle}>
            The job
          </AppText>

          <DetailRow label="When">
            <AppText variant="body">
              {formatDateLong(booking.preferredDate)}
            </AppText>
            <AppText variant="caption" color="textMuted">
              {windowLabel(booking.preferredWindow)} window
            </AppText>
          </DetailRow>

          <DetailRow label="Where">
            <AppText variant="body">{booking.address.street}</AppText>
            {booking.address.landmark ? (
              <AppText variant="caption" color="textMuted">
                {booking.address.landmark}
              </AppText>
            ) : null}
            <AppText variant="caption" color="textMuted">
              {booking.address.city}, {booking.address.state}
            </AppText>
          </DetailRow>

          <DetailRow label="Your phone number">
            <AppText variant="body">{booking.contactPhone}</AppText>
          </DetailRow>

          <DetailRow label="Starting price">
            <AppText variant="body">
              {formatNaira(booking.serviceSnapshot.startingPrice)}
            </AppText>
            <AppText variant="caption" color="textMuted">
              About{" "}
              {formatDuration(booking.serviceSnapshot.estimatedDurationMinutes)}
              . The final price is in your quote.
            </AppText>
          </DetailRow>
        </View>

        <View style={styles.section}>
          <AppText variant="h2" style={styles.sectionTitle}>
            The problem
          </AppText>
          <AppText variant="body" color="textMuted">
            {booking.description}
          </AppText>
          <View style={styles.photos}>
            <PhotoStrip photos={booking.photos} />
          </View>
        </View>

        {booking.statusHistory && booking.statusHistory.length > 0 ? (
          <View style={styles.section}>
            <AppText variant="h2" style={styles.sectionTitle}>
              History
            </AppText>
            <BookingTimeline events={booking.statusHistory} />
          </View>
        ) : null}

        <View style={styles.actions}>
          {closed ? (
            <Button
              title="Book this service again"
              variant="tonal"
              onPress={() =>
                router.push({
                  pathname: "/catalog/[slug]",
                  params: { slug: booking.service },
                })
              }
            />
          ) : null}

          {canCancel ? (
            <Button
              title="Cancel booking"
              variant="ghost"
              onPress={() => openSheet("cancel")}
            />
          ) : null}
        </View>
      </ScrollView>

      <BottomSheet
        visible={sheet === "decline"}
        title="Decline this quote?"
        onClose={() => !decline.isPending && setSheet(null)}
      >
        <AppText variant="body" color="textMuted">
          Tell us why, so we can send a better one. This is optional.
        </AppText>

        <Input
          placeholder="For example: it is more than my budget"
          value={reason}
          onChangeText={setReason}
          multiline
          maxLength={300}
          containerStyle={styles.sheetField}
        />

        {sheetError ? <Notice message={sheetError} /> : null}

        <View style={styles.sheetActions}>
          <Button
            title="Decline quote"
            variant="danger"
            loading={decline.isPending}
            onPress={submitDecline}
          />
          <Button
            title="Back"
            variant="ghost"
            disabled={decline.isPending}
            onPress={() => setSheet(null)}
          />
        </View>
      </BottomSheet>

      <BottomSheet
        visible={sheet === "cancel"}
        title="Cancel this booking?"
        onClose={() => !cancel.isPending && setSheet(null)}
      >
        <AppText variant="body" color="textMuted">
          Any open quote is closed. This cannot be undone, but you can send a
          new request any time.
        </AppText>

        <Input
          placeholder="Why are you cancelling? (optional)"
          value={reason}
          onChangeText={setReason}
          multiline
          maxLength={300}
          containerStyle={styles.sheetField}
        />

        {sheetError ? <Notice message={sheetError} /> : null}

        <View style={styles.sheetActions}>
          <Button
            title="Cancel booking"
            variant="danger"
            loading={cancel.isPending}
            onPress={submitCancel}
          />
          <Button
            title="Keep booking"
            variant="ghost"
            disabled={cancel.isPending}
            onPress={() => setSheet(null)}
          />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  padded: { padding: layout.screenPadding },
  errorBody: { marginTop: spacing.xl },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  title: { marginTop: spacing.xl, alignItems: "flex-start" },
  name: { marginTop: 2, marginBottom: spacing.md },
  block: { marginTop: spacing.lg },
  statusText: { marginTop: spacing.xs },
  section: { marginTop: spacing.xxl },
  sectionTitle: { marginBottom: spacing.lg },
  detailRow: { marginBottom: spacing.lg },
  photos: { marginTop: spacing.lg },
  earlierTitle: { marginBottom: spacing.sm },
  earlier: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  earlierTop: { flexDirection: "row", justifyContent: "space-between" },
  actions: { marginTop: spacing.xxl, gap: spacing.sm },
  sheetField: { marginVertical: spacing.lg },
  sheetActions: { marginTop: spacing.lg, gap: spacing.sm },
});
