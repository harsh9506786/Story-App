import { createStackNavigator } from "@react-navigation/stack";
import { withLayoutContext } from "expo-router";

const { Navigator } = createStackNavigator();
const JsStack = withLayoutContext(Navigator);

export default function AuthLayout() {
  return (
    <JsStack
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        gestureDirection: "horizontal",
        cardStyleInterpolator: ({ current, layouts }) => ({
          cardStyle: {
            transform: [
              {
                translateX: current.progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [layouts.screen.width, 0],
                }),
              },
            ],
          },
        }),
        transitionSpec: {
          open: { animation: "timing", config: { duration: 250 } },
          close: { animation: "timing", config: { duration: 250 } },
        },
      }}
    >
      <JsStack.Screen name="login" />
      <JsStack.Screen name="signup" />
      <JsStack.Screen name="forgot-password" />
    </JsStack>
  );
}