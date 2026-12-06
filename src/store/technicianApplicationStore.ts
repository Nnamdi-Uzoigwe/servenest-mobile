import { WORK_WEEK } from "@/constants/weekdays";
import { emptyReference, type ReferenceDraft } from "@/lib/references";
import type { Weekday, WorkingLocation } from "@/types/api";
import { create } from "zustand";

interface Fields {
  // Step 1
  fullName: string;
  email: string;
  phone: string;
  password: string;
  // Step 2
  residentialAddress: string;
  bio: string;
  yearsOfExperience: string;
  // Step 3
  specializations: string[];
  workingLocations: WorkingLocation[];
  // Step 4
  days: Weekday[];
  startTime: string;
  endTime: string;
  // Step 5
  references: ReferenceDraft[];
  // Set when the server says the email or phone is taken, so step 1 can show it
  accountError: { field: "email" | "phone"; message: string } | null;
  // Set when the server rejects the references, so step 5 can show it
  referencesError: string | null;
}

const initial: Fields = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  residentialAddress: "",
  bio: "",
  yearsOfExperience: "",
  specializations: [],
  workingLocations: [],
  days: WORK_WEEK,
  startTime: "08:00",
  endTime: "17:00",
  references: [emptyReference(), emptyReference()],
  accountError: null,
  referencesError: null,
};

interface ApplicationState extends Fields {
  update: (patch: Partial<Fields>) => void;
  reset: () => void;
}

// Held in memory only, never saved to the phone. The password is cleared on submit.
export const useApplicationStore = create<ApplicationState>((set) => ({
  ...initial,
  update: (patch) => set(patch),
  reset: () => set(initial),
}));
