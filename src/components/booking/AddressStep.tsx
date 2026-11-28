import { AddressForm } from "@/components/booking/AddressForm";
import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import { AppText, Button, Loader } from "@/components/ui";
import { useAddresses } from "@/lib/bookings";
import { colors, radius, spacing } from "@/theme";
import type { SavedAddress } from "@/types/api";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

interface AddressStepProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNext: () => void;
}

function AddressOption({
  address,
  selected,
  onPress,
}: {
  address: SavedAddress;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${address.label}, ${address.street}, ${address.city}`}
      style={[styles.option, selected && styles.optionSelected]}
    >
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? (
          <Ionicons name="checkmark" size={14} color={colors.onInk} />
        ) : null}
      </View>

      <View style={styles.optionText}>
        <AppText variant="h3">{address.label}</AppText>
        <AppText variant="body" color="textMuted">
          {address.street}
        </AppText>
        {address.landmark ? (
          <AppText variant="caption" color="textMuted">
            {address.landmark}
          </AppText>
        ) : null}
        <AppText variant="caption" color="textSubtle">
          {address.city}, {address.state}
          {address.isDefault ? "  Default" : ""}
        </AppText>
      </View>
    </Pressable>
  );
}

export function AddressStep({
  selectedId,
  onSelect,
  onNext,
}: AddressStepProps) {
  const { data, isLoading, isError, refetch } = useAddresses();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  // Start with the default address already chosen
  useEffect(() => {
    if (!selectedId && data && data.length > 0) {
      onSelect((data.find((a) => a.isDefault) ?? data[0])._id);
    }
  }, [data, selectedId, onSelect]);

  if (isLoading) return <Loader />;
  if (isError || !data) return <ErrorNotice onRetry={() => void refetch()} />;

  if (adding || data.length === 0) {
    return (
      <AddressForm
        onSaved={(address) => {
          onSelect(address._id);
          setAdding(false);
          setError("");
        }}
        onCancel={data.length > 0 ? () => setAdding(false) : undefined}
      />
    );
  }

  function next() {
    if (!selectedId) {
      setError("Choose where the technician should come.");
      return;
    }
    onNext();
  }

  return (
    <View>
      <AppText variant="h1">Where is the job?</AppText>
      <AppText variant="body" color="textMuted" style={styles.sub}>
        Choose an address, or add a new one.
      </AppText>

      <View style={styles.list}>
        {data.map((address) => (
          <AddressOption
            key={address._id}
            address={address}
            selected={address._id === selectedId}
            onPress={() => {
              onSelect(address._id);
              setError("");
            }}
          />
        ))}
      </View>

      {error ? (
        <AppText variant="caption" color="danger" style={styles.error}>
          {error}
        </AppText>
      ) : null}

      <Button
        title="Add a new address"
        variant="tonal"
        icon="add"
        onPress={() => setAdding(true)}
        style={styles.add}
      />
      <Button title="Continue" onPress={next} style={styles.submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: spacing.xs, marginBottom: spacing.xl },
  list: { gap: spacing.md },
  option: {
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  optionSelected: {
    borderColor: colors.ink,
    backgroundColor: colors.champagne,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.borderStrongFallback,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  radioSelected: { borderColor: colors.ink, backgroundColor: colors.ink },
  optionText: { flex: 1 },
  error: { marginTop: spacing.md },
  add: { marginTop: spacing.xl },
  submit: { marginTop: spacing.md },
});
