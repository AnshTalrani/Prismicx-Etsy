/**
 * Theme Provider
 * ---------------
 * Manages dark/light mode using next-themes.
 * Light mode is the default (Prismicx warm earthy theme).
 * CSS: :root has light-mode values, .dark overrides them.
 */

import { ThemeProvider as NextThemesProvider } from "next-themes";

type ThemeProviderProps = React.ComponentProps<typeof NextThemesProvider>;

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      storageKey="prismicx-theme"
      enableSystem={false}
      disableTransitionOnChange={false}
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
