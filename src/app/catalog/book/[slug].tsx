import { AddressStep } from "@/components/booking/AddressStep";
import { DoneStep } from "@/components/booking/DoneStep";
import { ProblemStep } from "@/components/booking/ProblemStep";
import { ReviewStep } from "@/components/booking/ReviewStep";
import { ScheduleStep } from "@/components/booking/ScheduleStep";
import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import {
    BackButton,
    Loader,
    Notice,
    Screen,
    StepHeader,
} from "@/components/ui";
import { ApiError, errorMessage } from "@/lib/api";
import { useAddresses, useCreateBooking } from "@/lib/bookings";
import { useService } from "@/lib/catalog";
import { usePhotoUploads } from "@/lib/usePhotoUploads";
import { useAuthStore } from "@/store/authStore";
import { colors, layout, spacing } from "@/theme";
import type { BookingWindow } from "@/types/api";
import {
    Redirect,
    useFocusEffect,
    useLocalSearchParams,
    useRouter,
} from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, BackHandler, ScrollView, StyleSheet, View } from "react-native";

type Step = 0 | 1 | 2 | 3 | 4;

const newRequestId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

// Which step to send someone back to when the server rejects a field
function stepForError(err: unknown): Step | undefined {
  if (!(err instanceof ApiError) || !err.details) return undefined;

  const keys = Object.keys(err.details);
  if (keys.some((k) => k === "preferredDate" || k === "preferredWindow"))
    return 2;
  if (keys.includes("addressId")) return 1;
  if (keys.some((k) => ["description", "photos", "contactPhone"].includes(k)))
    return 0;
  return undefined;
}

export default function BookScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();

  const user = useAuthStore((s) => s.user);
  const signedIn = useAuthStore((s) => s.status === "signedIn");

  const { data: service, isLoading, isError, refetch } = useService(slug ?? "");
  const addresses = useAddresses();
  const createBooking = useCreateBooking();
  const photos = usePhotoUploads();

  const [step, setStep] = useState<Step>(0);
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [addressId, setAddressId] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<BookingWindow | null>(null);
  const [reference, setReference] = useState("");
  const [submitError, setSubmitError] = useState<{
    message: string;
    step?: number;
  } | null>(null);

  // The same id is sent on every attempt, so a retry never creates a second booking
  const requestId = useRef(newRequestId());
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const goBack = useCallback(() => {
    if (step === 4) {
      router.dismissTo("/home");
      return;
    }
    if (step > 0) {
      setStep((step - 1) as Step);
      return;
    }

    const started = description.trim().length > 0 || photos.photos.length > 0;
    if (!started) {
      router.back();
      return;
    }

    Alert.alert("Leave this request?", "What you entered will be lost.", [
      { text: "Stay", style: "cancel" },
      { text: "Leave", style: "destructive", onPress: () => router.back() },
    ]);
  }, [step, description, photos.photos.length, router]);

  // The phone's back button steps back through the flow instead of leaving it
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          goBack();
          return true;
        },
      );
      return () => subscription.remove();
    }, [goBack]),
  );

  if (!signedIn) return <Redirect href="/login" />;

  if (isLoading) {
    return (
      <Screen ground="white">
        <Loader />
      </Screen>
    );
  }

  if (isError || !service) {
    return (
      <Screen ground="white" contentContainerStyle={styles.problem}>
        <BackButton />
        <View style={styles.problemBody}>
          <ErrorNotice onRetry={() => void refetch()} />
        </View>
      </Screen>
    );
  }

  if (!service.isAvailable) {
    return (
      <Screen ground="white" contentContainerStyle={styles.problem}>
        <BackButton />
        <View style={styles.problemBody}>
          <Notice
            tone="info"
            message="This service is not taking new bookings right now. Check back soon."
          />
        </View>
      </Screen>
    );
  }

  const address = addresses.data?.find((a) => a._id === addressId);

  async function submit() {
    if (!service || !addressId || !date || !slot) return;
    setSubmitError(null);

    try {
      const booking = await createBooking.mutateAsync({
        serviceId: service._id,
        description,
        photos: photos.ready,
        addressId,
        contactPhone: phone,
        preferredDate: date,
        preferredWindow: slot,
        clientRequestId: requestId.current,
      });

      setReference(booking.reference);
      setStep(4);
    } catch (err) {
      setSubmitError({ message: errorMessage(err), step: stepForError(err) });
    }
  }

  return (
    <Screen ground="white" avoidKeyboard padded={false}>
      {step < 4 ? (
        <View style={styles.header}>
          <StepHeader
            total={4}
            current={step}
            onBack={goBack}
            onSelect={(i) => setStep(i as Step)}
          />
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {step === 0 ? (
          <ProblemStep
            service={service}
            description={description}
            phone={phone}
            photos={photos}
            onChange={(patch) => {
              if (patch.description !== undefined)
                setDescription(patch.description);
              if (patch.phone !== undefined) setPhone(patch.phone);
            }}
            onNext={() => setStep(1)}
          />
        ) : null}

        {step === 1 ? (
          <AddressStep
            selectedId={addressId}
            onSelect={setAddressId}
            onNext={() => setStep(2)}
          />
        ) : null}

        {step === 2 ? (
          <ScheduleStep
            date={date}
            slot={slot}
            onChange={(patch) => {
              if (patch.date !== undefined) setDate(patch.date);
              if (patch.slot !== undefined) setSlot(patch.slot);
            }}
            onNext={() => setStep(3)}
          />
        ) : null}

        {step === 3 && date && slot ? (
          <ReviewStep
            service={service}
            description={description}
            phone={phone}
            photoUris={photos.photos.map((p) => p.localUri)}
            address={address}
            date={date}
            slot={slot}
            submitting={createBooking.isPending}
            error={submitError}
            onEdit={(i) => {
              setSubmitError(null);
              setStep(i as Step);
            }}
            onSubmit={submit}
          />
        ) : null}

        {step === 4 ? (
          <DoneStep
            reference={reference}
            onViewBookings={() => router.dismissTo("/bookings")}
            onHome={() => router.dismissTo("/home")}
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  content: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  problem: { paddingTop: spacing.md, backgroundColor: colors.white },
  problemBody: { marginTop: spacing.xl },
});
