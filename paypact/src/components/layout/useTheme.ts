import * as React from "react";

const THEME_STORAGE_KEY = "paypact.theme.v2";

export function useTheme() {
  const [isDark, setIsDark] = React.useState(() => localStorage.getItem(THEME_STORAGE_KEY) === "dark");

  React.useEffect(() => {
    const theme = isDark ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [isDark]);

  return {
    isDark,
    toggleTheme: () => setIsDark((value) => !value),
  };
}
