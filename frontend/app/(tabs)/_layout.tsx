import { View } from "react-native";
import { Tabs } from "expo-router";
import { BottomNav, TabId } from "@/components/navigation/BottomNav";
import { FloatingComposeButton } from "@/components/home/FloatingComposeButton";
import { router } from "expo-router";

// Route name -> TabId mapping (file order: index, explore, write, library, profile)
const routeToTabId: Record<string, TabId> = {
  index: "home",
  explore: "explore",
  write: "write",
  library: "library",
  profile: "profile",
};

export default function TabsLayout() {
  return (
    <View className="flex-1">
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={({ state, navigation }) => {
          const activeRouteName = state.routes[state.index].name;
          const activeTab = routeToTabId[activeRouteName] ?? "home";

          return (
            <BottomNav
              activeTab={activeTab}
              onTabChange={(tab) => {
                const routeName = Object.keys(routeToTabId).find(
                  (key) => routeToTabId[key] === tab,
                );
                if (routeName) navigation.navigate(routeName);
              }}
            />
          );
        }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="explore" />
        <Tabs.Screen name="write" />
        <Tabs.Screen name="library" />
        <Tabs.Screen name="profile" />
      </Tabs>

      {/* Floating Compose Button — sabhi tabs ke upar */}
      <FloatingComposeButton onPress={() => router.push("/write")} />
    </View>
  );
}
