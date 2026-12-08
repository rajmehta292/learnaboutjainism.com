import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppPalette } from "../../lib/theme";

const tabSymbols = {
  index: { ios: "book.closed.fill", android: "auto_stories", web: "auto_stories" },
  library: { ios: "square.grid.2x2", android: "grid_view", web: "grid_view" },
  saved: { ios: "bookmark", android: "bookmark", web: "bookmark" },
  journal: { ios: "square.and.pencil", android: "edit_note", web: "edit_note" },
  about: { ios: "info.circle", android: "info", web: "info" },
  reflect: { ios: "sparkles", android: "auto_awesome", web: "auto_awesome" },
} as const;

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const palette = useAppPalette();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.textSecondary,
        tabBarIconStyle: { marginTop: 1 },
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.divider,
          height: 62 + insets.bottom,
          paddingTop: 6,
          paddingBottom: Math.max(8, insets.bottom),
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", marginTop: 1 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Study", tabBarIcon: ({ color }) => <SymbolView name={tabSymbols.index} size={21} tintColor={color} /> }} />
      <Tabs.Screen name="library" options={{ title: "Library", tabBarIcon: ({ color }) => <SymbolView name={tabSymbols.library} size={21} tintColor={color} /> }} />
      <Tabs.Screen name="saved" options={{ title: "My study", tabBarIcon: ({ color }) => <SymbolView name={tabSymbols.saved} size={21} tintColor={color} /> }} />
      <Tabs.Screen name="reflect" options={{ title: "Reflect", tabBarIcon: ({ color }) => <SymbolView name={tabSymbols.reflect} size={21} tintColor={color} /> }} />
      <Tabs.Screen name="journal" options={{ title: "Journal", tabBarIcon: ({ color }) => <SymbolView name={tabSymbols.journal} size={21} tintColor={color} /> }} />
      <Tabs.Screen name="about" options={{ title: "About", tabBarIcon: ({ color }) => <SymbolView name={tabSymbols.about} size={21} tintColor={color} /> }} />
    </Tabs>
  );
}
