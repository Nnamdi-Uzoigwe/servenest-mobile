import { CatalogHome } from "@/components/catalog/CatalogHome";
import { TabScaffold } from "@/components/shell/TabScaffold";
import { useAuthStore } from "@/store/authStore";
import { useOnboardingStore } from "@/store/onboardingStore";
import { useRouter } from "expo-router";
import { useEffect } from "react";

export default function CustomerHome() {
  const router = useRouter();
  const firstName = useAuthStore(
    (s) => s.user?.fullName.split(" ")[0] ?? "there",
  );
  const takePendingService = useOnboardingStore((s) => s.takePendingService);

  // A guest who signed up from a service page goes straight back to that service
  useEffect(() => {
    const slug = takePendingService();
    if (slug) router.push({ pathname: "/catalog/[slug]", params: { slug } });
  }, [takePendingService, router]);

  return (
    <TabScaffold
      title={`Hello, ${firstName}`}
      subtitle="What needs fixing today?"
    >
      <CatalogHome />
    </TabScaffold>
  );
}
