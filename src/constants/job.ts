import type { JobGroup, JobStage } from "@/types/api";

export const JOB_STEPS = [
  "Accepted",
  "On the way",
  "Arrived",
  "Working",
  "Done",
] as const;

// How far along a job is: 0 is not accepted yet, 5 is done
export function stepOf(stage: JobStage): number {
  switch (stage) {
    case "assigned":
      return 0;
    case "accepted":
      return 1;
    case "on_the_way":
      return 2;
    case "arrived":
      return 3;
    case "in_progress":
      return 4;
    case "completed":
      return 5;
  }
}

export const STAGE_TEXT: Record<JobStage, string> = {
  assigned: "Waiting for you to accept",
  accepted: "Accepted",
  on_the_way: "On the way",
  arrived: "Arrived",
  in_progress: "Work in progress",
  completed: "Complete",
};

export const GROUPS: { key: JobGroup; label: string }[] = [
  { key: "active", label: "Today" },
  { key: "new", label: "New" },
  { key: "upcoming", label: "Later" },
  { key: "completed", label: "Done" },
];

export const EMPTY: Record<
  JobGroup,
  {
    icon:
      | "briefcase-outline"
      | "sparkles-outline"
      | "calendar-outline"
      | "checkmark-done-outline";
    title: string;
    message: string;
  }
> = {
  active: {
    icon: "briefcase-outline",
    title: "Nothing in progress",
    message: "Jobs you have accepted for today show up here.",
  },
  new: {
    icon: "sparkles-outline",
    title: "No new assignments",
    message:
      "When dispatch gives you a job, it appears here for you to accept.",
  },
  upcoming: {
    icon: "calendar-outline",
    title: "Nothing coming up",
    message: "Jobs you have accepted for later days show up here.",
  },
  completed: {
    icon: "checkmark-done-outline",
    title: "No finished jobs yet",
    message: "Jobs you complete are kept here.",
  },
};
