import type { ColorKey } from "@/theme";
import type {
    ReferenceOutcome,
    ReferenceRelationship,
    RejectionCode,
} from "@/types/api";

export const MIN_REFERENCES = 2;
export const MAX_REFERENCES = 3;

export const RELATIONSHIPS: { value: ReferenceRelationship; label: string }[] =
  [
    { value: "previous_employer", label: "Previous employer" },
    { value: "colleague", label: "Colleague" },
    { value: "past_customer", label: "Past customer" },
    { value: "community_leader", label: "Community leader" },
    { value: "relative", label: "Relative" },
    { value: "other", label: "Other" },
  ];

export const relationshipLabel = (value: ReferenceRelationship) =>
  RELATIONSHIPS.find((r) => r.value === value)?.label ?? "Reference";

// These sentences must stay identical to REJECTION_REASON_LABELS in the backend (constants/trust.ts),
// because the API joins them into the message that splitRejection takes apart again below.
export const REJECTION_MESSAGES: Record<
  Exclude<RejectionCode, "other">,
  string
> = {
  id_missing: "Your government ID is missing.",
  id_unclear: "Your government ID photo is not clear enough to read.",
  id_mismatch: "The name on your ID does not match your application.",
  certificate_needed:
    "A trade certificate is needed for the services you chose.",
  details_incomplete: "Some of your application details are incomplete.",
  references_needed: "We need two references we can reach.",
  reference_unreachable: "We could not reach one of your references.",
};

// What is left of the message once the standard sentences are removed: the note staff typed
export function splitRejection(
  text: string | undefined,
  codes: readonly RejectionCode[],
): string {
  let rest = text ?? "";

  for (const code of codes) {
    if (code !== "other") rest = rest.replace(REJECTION_MESSAGES[code], "");
  }

  return rest.replace(/\s+/g, " ").trim();
}

export const OUTCOME_TEXT: Record<
  ReferenceOutcome,
  { text: string; color: ColorKey }
> = {
  pending: { text: "Waiting for our call", color: "textMuted" },
  vouched: { text: "Vouched for you", color: "success" },
  unreachable: {
    text: "We could not reach them. Replace them or check the number.",
    color: "warning",
  },
  declined: {
    text: "They could not vouch for you. Replace them with someone else.",
    color: "danger",
  },
};
