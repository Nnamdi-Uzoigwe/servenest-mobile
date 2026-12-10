import { api } from "@/lib/api";
import type { PickedImage } from "@/lib/pickImage";
import { uploadImage } from "@/lib/upload";
import type { Job, JobGroup, JobList, JobsSummary } from "@/types/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";

export const jobsKey = ["jobs"] as const;
const listKey = (group: JobGroup) => [...jobsKey, "list", group] as const;
const summaryKey = [...jobsKey, "summary"] as const;
const detailKey = (reference: string) =>
  [...jobsKey, "detail", reference] as const;

const path = (reference: string) => `/jobs/${encodeURIComponent(reference)}`;

// New assignments should show up without the technician having to pull down
const POLL_MS = 60_000;

export function useJobSummary() {
  return useQuery({
    queryKey: summaryKey,
    queryFn: () => api.get<JobsSummary>("/jobs/summary"),
    refetchInterval: POLL_MS,
  });
}

export function useJobs(group: JobGroup) {
  return useQuery({
    queryKey: listKey(group),
    queryFn: () => api.get<JobList>(`/jobs?group=${group}&limit=50`),
    refetchInterval: POLL_MS,
  });
}

export function useJob(reference: string) {
  return useQuery({
    queryKey: detailKey(reference),
    queryFn: () => api.get<Job>(path(reference)),
  });
}

// Every step the technician can take on a job. Each call returns the updated job,
// so the screen changes straight away and the lists refresh in the background.
export function useJobActions(reference: string) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);

  const refreshLists = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: [...jobsKey, "list"] });
    void queryClient.invalidateQueries({ queryKey: summaryKey });
  }, [queryClient]);

  const run = useCallback(
    async (key: string, call: () => Promise<Job>) => {
      setBusy(key);
      try {
        const job = await call();
        queryClient.setQueryData(detailKey(reference), job);
        refreshLists();
        return job;
      } finally {
        setBusy(null);
      }
    },
    [queryClient, reference, refreshLists],
  );

  const p = path(reference);

  return {
    busy,
    accept: () => run("accept", () => api.post<Job>(`${p}/accept`, {})),
    onTheWay: () =>
      run("on_the_way", () => api.post<Job>(`${p}/on-the-way`, {})),
    arrived: () => run("arrived", () => api.post<Job>(`${p}/arrived`, {})),
    start: () => run("start", () => api.post<Job>(`${p}/start`, {})),
    complete: (summary: string) =>
      run("complete", () => api.post<Job>(`${p}/complete`, { summary })),
    addNote: (text: string) =>
      run("note", () => api.post<Job>(`${p}/notes`, { text })),
    flagIssue: (note: string) =>
      run("issue", () => api.post<Job>(`${p}/issues`, { note })),
    removePhoto: (id: string) =>
      run(`remove-${id}`, () => api.delete<Job>(`${p}/photos/${id}`)),
    addPhoto: (kind: "before" | "after", image: PickedImage) =>
      run(`photo-${kind}`, async () => {
        const uploaded = await uploadImage(
          "job_photo",
          image.uri,
          image.mimeType,
          image.fileName,
        );
        return api.post<Job>(`${p}/photos`, {
          kind,
          url: uploaded.url,
          publicId: uploaded.publicId,
        });
      }),
    // Declining hands the job back to dispatch, so there is no job to show afterwards
    decline: async (reason: string) => {
      setBusy("decline");
      try {
        await api.post(`${p}/decline`, { reason });
        queryClient.removeQueries({ queryKey: detailKey(reference) });
        refreshLists();
      } finally {
        setBusy(null);
      }
    },
  };
}
