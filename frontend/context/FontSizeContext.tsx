import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type FontSizeOption = "small" | "medium" | "large";

const STORAGE_KEY = "@storymirror_font_size";

const scaleMap: Record<FontSizeOption, number> = {
  small: 0.9,
  medium: 1,
  large: 1.15,
};

const labelMap: Record<FontSizeOption, string> = {
  small: "Small",
  medium: "Medium",
  large: "Large",
};

interface FontSizeContextValue {
  fontSize: FontSizeOption;
  scale: number;
  label: string;
  setFontSize: (value: FontSizeOption) => void;
}

const FontSizeContext = createContext<FontSizeContextValue>({
  fontSize: "medium",
  scale: 1,
  label: "Medium",
  setFontSize: () => {},
});

export function FontSizeProvider({ children }: { children: React.ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSizeOption>("medium");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === "small" || saved === "medium" || saved === "large") {
        setFontSizeState(saved);
      }
    });
  }, []);

  const setFontSize = (value: FontSizeOption) => {
    setFontSizeState(value);
    AsyncStorage.setItem(STORAGE_KEY, value);
  };

  return (
    <FontSizeContext.Provider
      value={{
        fontSize,
        scale: scaleMap[fontSize],
        label: labelMap[fontSize],
        setFontSize,
      }}
    >
      {children}
    </FontSizeContext.Provider>
  );
}

export function useFontSize() {
  return useContext(FontSizeContext);
} 