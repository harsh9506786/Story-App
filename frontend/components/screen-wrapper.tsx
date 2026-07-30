import { SafeAreaView } from "react-native-safe-area-context";
import { ReactNode } from "react";
import { useTheme } from "@/context/ThemeContext";

type ScreenWrapperProps = {
  children: ReactNode;
  className?: string;
  edges?: ("top" | "bottom" | "left" | "right")[];
};

export default function ScreenWrapper({
  children,
  className = "",
  edges = ["top"],
}: ScreenWrapperProps) {
  const { isDarkMode } = useTheme();

  return (
    <SafeAreaView
      edges={edges}
      className={`flex-1 ${isDarkMode ? "bg-dark-bg" : "bg-sepia-100"} ${className}`}
    >
      {children}
    </SafeAreaView>
  );
}