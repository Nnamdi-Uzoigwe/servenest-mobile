import type { ReferenceBody, ReferenceRelationship } from "@/types/api";

export interface ReferenceDraft {
  name: string;
  phone: string;
  relationship: ReferenceRelationship | null;
}

export interface ReferenceErrors {
  name?: string;
  phone?: string;
  relationship?: string;
}

export const emptyReference = (): ReferenceDraft => ({
  name: "",
  phone: "",
  relationship: null,
});

// 0803 123 4567, +234 803 123 4567 and 2348031234567 are all the same number
export function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length === 13)
    return `0${digits.slice(3)}`;
  return digits;
}

// The same rules as the server, so mistakes are caught before anything is sent
export function validateReferences(
  drafts: ReferenceDraft[],
  ownPhone?: string,
) {
  const errors: ReferenceErrors[] = drafts.map(() => ({}));
  const clean: ReferenceBody[] = [];
  const own = ownPhone ? normalizePhone(ownPhone) : null;
  const seen = new Set<string>();

  drafts.forEach((draft, i) => {
    const name = draft.name.trim();
    const phone = draft.phone.replace(/[\s-]/g, "");

    if (name.length < 2) errors[i].name = "Enter their full name";
    else if (name.length > 80)
      errors[i].name = "Keep the name under 80 characters";

    if (!/^\+?\d{10,15}$/.test(phone)) {
      errors[i].phone = "Enter a valid phone number";
    } else {
      const key = normalizePhone(phone);
      if (own && key === own)
        errors[i].phone = "A reference cannot use your own phone number";
      else if (seen.has(key))
        errors[i].phone = "Each reference needs a different phone number";
      seen.add(key);
    }

    if (!draft.relationship)
      errors[i].relationship = "Choose how you know them";

    if (
      !errors[i].name &&
      !errors[i].phone &&
      !errors[i].relationship &&
      draft.relationship
    ) {
      clean.push({ name, phone, relationship: draft.relationship });
    }
  });

  const ok = errors.every((e) => !e.name && !e.phone && !e.relationship);
  return { ok, errors, clean };
}
