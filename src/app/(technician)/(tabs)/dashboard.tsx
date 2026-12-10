import { ErrorNotice } from "@/components/catalog/ErrorNotice";
import { AvailabilityToggle } from "@/components/job/AvailabilityToggle";
import { JobCard } from "@/components/job/JobCard";
import { NextJobCard } from "@/components/job/NextJobCard";
import { TabScaffold } from "@/components/shell/TabScaffold";
import { EmptyState, Loader, SegmentedControl } from "@/components/ui";
import { EMPTY, GROUPS } from "@/constants/job";
import { useJobSummary, useJobs } from "@/lib/jobs";
import { useRefetchOnFocus } from "@/lib/useRefetchOnFocus";
import { spacing } from "@/theme";
import type { JobGroup } from "@/types/api";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export default function TechnicianJobs() {
  const summary = useJobSummary();
  const [chosen, setChosen] = useState<JobGroup | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const counts = summary.data?.counts;

  // Until the technician picks a view, open the first one that has something in it
  const group: JobGroup =
    chosen ??
    (counts?.new
      ? "new"
      : counts?.active
        ? "active"
        : counts?.upcoming
          ? "upcoming"
          : "active");

  const list = useJobs(group);
  useRefetchOnFocus(summary.refetch);
  useRefetchOnFocus(list.refetch);

  async function refresh() {
    setRefreshing(true);
    try {
      await Promise.all([summary.refetch(), list.refetch()]);
    } finally {
      setRefreshing(false);
    }
  }

  // The subtitle says something real, instead of describing the screen
  const subtitle = !counts
    ? "Loading your jobs"
    : counts.new > 0
      ? `${counts.new} new ${plural(counts.new, "job needs", "jobs need")} your reply`
      : counts.active > 0
        ? `${counts.active} ${plural(counts.active, "job", "jobs")} in progress`
        : counts.upcoming > 0
          ? `${counts.upcoming} coming up`
          : "Nothing scheduled right now";

  const items = list.data?.items ?? [];
  const next = summary.data?.next;

  return (
    <TabScaffold
      title="Jobs"
      subtitle={subtitle}
      onRefresh={refresh}
      refreshing={refreshing}
    >
      <AvailabilityToggle />

      {next ? (
        <View style={styles.next}>
          <NextJobCard job={next} />
        </View>
      ) : null}

      <View style={styles.tabs}>
        <SegmentedControl
          options={GROUPS.map((g) => ({
            key: g.key,
            label: g.label,
            count: counts ? counts[g.key] : undefined,
          }))}
          value={group}
          onChange={setChosen}
        />
      </View>

      <View style={styles.list}>
        {list.isLoading ? <Loader /> : null}

        {list.isError && !list.data ? (
          <ErrorNotice onRetry={() => void list.refetch()} />
        ) : null}

        {!list.isLoading && !list.isError && items.length === 0 ? (
          <EmptyState
            icon={EMPTY[group].icon}
            title={EMPTY[group].title}
            message={EMPTY[group].message}
          />
        ) : null}

        {items.map((job) => (
          <JobCard key={job._id} job={job} />
        ))}
      </View>
    </TabScaffold>
  );
}

const styles = StyleSheet.create({
  next: { marginTop: spacing.lg },
  tabs: { marginTop: spacing.xl },
  list: { marginTop: spacing.xl },
});
