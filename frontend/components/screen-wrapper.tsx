import { SafeAreaView } from "react-native-safe-area-context";
import { ReactNode } from "react";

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
  return (
    <SafeAreaView edges={edges} className={`flex-1 bg-sepia-100 ${className}`}>
      {children}
    </SafeAreaView>
  );
}