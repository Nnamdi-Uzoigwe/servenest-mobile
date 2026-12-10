import { tabIcon } from "@/components/shell/tabIcon";
import { tabScreenOptions } from "@/components/shell/tabScreenOptions";
import { useJobSummary } from "@/lib/jobs";
import { colors, fonts } from "@/theme";
import { Tabs } from "expo-router";

export default function TechnicianTabs() {
  const { data } = useJobSummary();
  const fresh = data?.counts.new ?? 0;

  return (
    <Tabs screenOptions={tabScreenOptions}>
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Jobs",
          tabBarIcon: tabIcon("briefcase", "briefcase-outline"),
          tabBarBadge: fresh > 0 ? fresh : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.champagne,
            color: colors.ink,
            fontFamily: fonts.semibold,
          },
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{
          title: "Earnings",
          tabBarIcon: tabIcon("wallet", "wallet-outline"),
        }}
      />
      <Tabs.Screen
        name="tech-profile"
        options={{
          title: "Profile",
          tabBarIcon: tabIcon("person", "person-outline"),
        }}
      />
    </Tabs>
  );
}
