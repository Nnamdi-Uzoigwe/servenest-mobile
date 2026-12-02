import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";

// Reloads when the person comes back to a screen, for example from another screen or a different tab.
// The first focus is skipped, because the screen has just loaded its data.
// Pass a function that does not change between renders.
export function useRefetchOnFocus(refetch: () => unknown) {
  const first = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      void refetch();
    }, [refetch]),
  );
}
