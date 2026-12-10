// import { AppText } from "@/components/ui/AppText";
// import { colors, radius, spacing } from "@/theme";
// import { Pressable, StyleSheet, View } from "react-native";

// interface Option<T extends string> {
//   key: T;
//   label: string;
//   count?: number;
// }

// interface SegmentedControlProps<T extends string> {
//   options: readonly Option<T>[];
//   value: T;
//   onChange: (key: T) => void;
// }

// // A two or three way switch, for views of the same list
// export function SegmentedControl<T extends string>({
//   options,
//   value,
//   onChange,
// }: SegmentedControlProps<T>) {
//   return (
//     <View accessibilityRole="tablist" style={styles.track}>
//       {options.map((option) => {
//         const selected = option.key === value;

//         return (
//           <Pressable
//             key={option.key}
//             onPress={() => onChange(option.key)}
//             accessibilityRole="tab"
//             accessibilityState={{ selected }}
//             style={[styles.option, selected && styles.selected]}
//           >
//             <AppText variant="bodyMedium" color={selected ? "onInk" : "ink"}>
//               {option.label}
//               {option.count !== undefined ? `  ${option.count}` : ""}
//             </AppText>
//           </Pressable>
//         );
//       })}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   track: {
//     flexDirection: "row",
//     padding: 4,
//     borderRadius: radius.pill,
//     backgroundColor: colors.field,
//   },
//   option: {
//     flex: 1,
//     height: 40,
//     borderRadius: radius.pill,
//     alignItems: "center",
//     justifyContent: "center",
//     paddingHorizontal: spacing.md,
//   },
//   selected: { backgroundColor: colors.ink },
// });

import { AppText } from "@/components/ui/AppText";
import { colors, radius, spacing } from "@/theme";
import { Pressable, StyleSheet, View } from "react-native";

interface Option<T extends string> {
  key: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: readonly Option<T>[];
  value: T;
  onChange: (key: T) => void;
}

// A two to four way switch, for views of the same list
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <View accessibilityRole="tablist" style={styles.track}>
      {options.map((option) => {
        const selected = option.key === value;
        const textColor = selected ? "onInk" : "ink";

        return (
          <Pressable
            key={option.key}
            onPress={() => onChange(option.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[styles.option, selected && styles.selected]}
          >
            <View style={styles.content}>
              <AppText
                variant="bodyMedium"
                color={textColor}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {option.label}
              </AppText>
              {option.count !== undefined ? (
                <AppText
                  variant="bodyMedium"
                  color={textColor}
                  numberOfLines={1}
                >
                  {option.count}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.field,
  },
  option: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    height: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  selected: { backgroundColor: colors.ink },
});
