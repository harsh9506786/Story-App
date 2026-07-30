import { useState } from "react";
import { View } from "react-native";
import { router, usePathname, withLayoutContext } from "expo-router";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import type { MaterialTopTabNavigationOptions } from "@react-navigation/material-top-tabs";
import type { ParamListBase, TabNavigationState } from "@react-navigation/native";
import { Drawer } from "react-native-drawer-layout";
import { BottomNav, TabId } from "@/components/navigation/BottomNav";
import { FloatingComposeButton } from "@/components/home/FloatingComposeButton";
import { SideDrawer } from "@/components/home/SideDrawer";
import { DrawerProvider, useDrawer } from "@/context/DrawerContext";
import { signOut } from "firebase/auth";
import { auth } from "@/config/firebase";
import Toast from "react-native-toast-message";

const { Navigator } = createMaterialTopTabNavigator();

const MaterialTopTabs = withLayoutContext<
  MaterialTopTabNavigationOptions,
  typeof Navigator,
  TabNavigationState<ParamListBase>,
  any
>(Navigator);

const routeToTabId: Record<string, TabId> = {
  index: "home",
  explore: "explore",
  write: "write",
  library: "library",
  profile: "profile",
};

function TabsWithDrawer() {
  const pathname = usePathname();
  const isOnWriteScreen = pathname === "/write";
  const isHomeScreen = pathname === "/";
  const { isOpen, setOpen } = useDrawer();

  // Tab-icon tap se hone waale jump ke waqt hi animation off karte hain,
  // taaki wo instant ho (koi beech ki screen se guzre bina).
  // Finger-swipe iske se bilkul independent hai — wo hamesha smooth rahega.
  const [instantJump, setInstantJump] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Toast.show({
        type: "success",
        text1: "Logged out",
        text2: "See you again soon!",
      });
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <Drawer
      open={isOpen}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      drawerType="front"
      drawerStyle={{ width: 288 }}
      swipeEnabled={isHomeScreen}
      renderDrawerContent={() => (
        <SideDrawer onClose={() => setOpen(false)} onLogout={handleLogout} />
      )}
    >
      <View className="flex-1">
        <MaterialTopTabs
          screenOptions={{
            swipeEnabled: true,
            lazy: true,
            animationEnabled: !instantJump, // 👈 tab-tap ke waqt false, swipe ke waqt hamesha true
          }}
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
                  if (!routeName) return;

                  setInstantJump(true);
                  requestAnimationFrame(() => {
                    navigation.navigate(routeName);
                    // thodi der baad wapas normal (smooth) mode pe le aao,
                    // taaki agli baar swipe phir se buttery-smooth rahe
                    setTimeout(() => setInstantJump(false), 50);
                  });
                }}
              />
            );
          }}
        >
          <MaterialTopTabs.Screen name="index" />
          <MaterialTopTabs.Screen name="explore" />
          <MaterialTopTabs.Screen name="write" />
          <MaterialTopTabs.Screen name="library" />
          <MaterialTopTabs.Screen name="profile" />
        </MaterialTopTabs>

        {!isOnWriteScreen && (
          <FloatingComposeButton onPress={() => router.push("/write")} />
        )}
      </View>
    </Drawer>
  );
}

export default function TabsLayout() {
  return (
    <DrawerProvider>
      <TabsWithDrawer />
    </DrawerProvider>
  );
}