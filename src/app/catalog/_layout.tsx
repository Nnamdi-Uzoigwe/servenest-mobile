import { colors } from "@/theme";
import { Stack } from "expo-router";

export default function CatalogLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.white },
      }}
    >
      {/* The booking flow has its own back handling, so a swipe cannot throw the answers away */}
      <Stack.Screen name="book/[slug]" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
