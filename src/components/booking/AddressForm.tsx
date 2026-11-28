import {
    AppText,
    Button,
    Chip,
    Input,
    Notice,
    SelectField,
} from "@/components/ui";
import { STATE_OPTIONS } from "@/constants/nigeria";
import { errorMessage, fieldErrors } from "@/lib/api";
import { useCreateAddress } from "@/lib/bookings";
import { spacing } from "@/theme";
import type { SavedAddress } from "@/types/api";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

const LABELS = ["Home", "Office", "Other"];

interface AddressFormProps {
  onSaved: (address: SavedAddress) => void;
  onCancel?: () => void;
}

export function AddressForm({ onSaved, onCancel }: AddressFormProps) {
  const create = useCreateAddress();

  const [label, setLabel] = useState("Home");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [state, setState] = useState<string | undefined>();
  const [city, setCity] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const clear = (key: string) => setErrors((e) => ({ ...e, [key]: "" }));

  async function save() {
    const found: Record<string, string> = {};
    if (!label.trim()) found.label = "Give this address a name";
    if (label.trim().length > 30)
      found.label = "Keep the name under 30 characters";
    if (street.trim().length < 5) found.street = "Enter the street address";
    if (!state) found.state = "Choose a state";
    if (city.trim().length < 2) found.city = "Enter the city or area";

    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) return;

    try {
      const saved = await create.mutateAsync({
        label: label.trim(),
        street: street.trim(),
        landmark: landmark.trim(),
        city: city.trim(),
        state: state!,
      });
      onSaved(saved);
    } catch (err) {
      const fromServer = fieldErrors(err);
      setErrors(fromServer);
      if (Object.keys(fromServer).length === 0) setFormError(errorMessage(err));
    }
  }

  return (
    <View>
      <AppText variant="h2">Add an address</AppText>
      <AppText variant="body" color="textMuted" style={styles.sub}>
        This is where the technician will come.
      </AppText>

      {formError ? (
        <View style={styles.notice}>
          <Notice message={formError} />
        </View>
      ) : null}

      <AppText variant="label" style={styles.chipLabel}>
        Name this address
      </AppText>
      <View style={styles.chips}>
        {LABELS.map((name) => (
          <Chip
            key={name}
            label={name}
            selected={label === name}
            onPress={() => {
              setLabel(name);
              clear("label");
            }}
          />
        ))}
      </View>
      {errors.label ? (
        <AppText variant="caption" color="danger" style={styles.error}>
          {errors.label}
        </AppText>
      ) : null}

      <Input
        label="Street address"
        icon="home-outline"
        placeholder="12 Gwarinpa Estate, 3rd Avenue"
        value={street}
        onChangeText={(v) => {
          setStreet(v);
          clear("street");
        }}
        error={errors.street}
        autoComplete="street-address"
        containerStyle={styles.field}
      />

      <Input
        label="Landmark (optional)"
        icon="flag-outline"
        placeholder="Near the pharmacy"
        value={landmark}
        onChangeText={setLandmark}
        error={errors.landmark}
        hint="Helps the technician find you."
        containerStyle={styles.field}
      />

      <SelectField
        label="State"
        title="Choose a state"
        placeholder="Choose a state"
        icon="location-outline"
        options={STATE_OPTIONS}
        value={state}
        onChange={(v) => {
          setState(v);
          clear("state");
        }}
        searchable
        error={errors.state}
        containerStyle={styles.field}
      />

      <Input
        label="City or area"
        icon="navigate-outline"
        placeholder="Wuse 2"
        value={city}
        onChangeText={(v) => {
          setCity(v);
          clear("city");
        }}
        error={errors.city}
        autoCapitalize="words"
        containerStyle={styles.field}
      />

      <Button
        title="Save address"
        loading={create.isPending}
        onPress={save}
        style={styles.submit}
      />
      {onCancel ? (
        <Button
          title="Cancel"
          variant="ghost"
          onPress={onCancel}
          style={styles.cancel}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: spacing.xs, marginBottom: spacing.xl },
  notice: { marginBottom: spacing.lg },
  chipLabel: { marginBottom: spacing.md },
  chips: { flexDirection: "row", gap: spacing.sm },
  error: { marginTop: spacing.sm },
  field: { marginTop: spacing.xl },
  submit: { marginTop: spacing.xxl },
  cancel: { marginTop: spacing.sm },
});
