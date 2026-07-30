import { createContext, useContext, useState, ReactNode } from "react";

interface RefreshContextType {
  shouldRefreshHome: boolean;
  triggerHomeRefresh: () => void;
  clearHomeRefresh: () => void;

  shouldRefreshLibrary: boolean;
  triggerLibraryRefresh: () => void;
  clearLibraryRefresh: () => void;
}

const RefreshContext = createContext<RefreshContextType>({
  shouldRefreshHome: false,
  triggerHomeRefresh: () => {},
  clearHomeRefresh: () => {},

  shouldRefreshLibrary: false,
  triggerLibraryRefresh: () => {},
  clearLibraryRefresh: () => {},
});

export function RefreshProvider({ children }: { children: ReactNode }) {
  const [shouldRefreshHome, setShouldRefreshHome] = useState(false);
  const [shouldRefreshLibrary, setShouldRefreshLibrary] = useState(false);

  return (
    <RefreshContext.Provider
      value={{
        shouldRefreshHome,
        triggerHomeRefresh: () => setShouldRefreshHome(true),
        clearHomeRefresh: () => setShouldRefreshHome(false),

        shouldRefreshLibrary,
        triggerLibraryRefresh: () => setShouldRefreshLibrary(true),
        clearLibraryRefresh: () => setShouldRefreshLibrary(false),
      }}
    >
      {children}
    </RefreshContext.Provider>
  );
}

export function useRefresh() {
  return useContext(RefreshContext);
}