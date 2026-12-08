import { useThemeContext } from "../providers/theme-provider";

// Hook to generate theme-aware class names
export function useThemeClass(baseClasses: string = "", lightClasses: string = "", darkClasses: string = ""): string {
  const { theme } = useThemeContext();
  
  return `${baseClasses} ${theme === 'light' ? lightClasses : darkClasses}`;
}

// Hook to get theme-aware background classes
export function useBackgroundClass(): string {
  const { theme } = useThemeContext();
  
  return theme === 'light' ? 'bg-background' : 'bg-background dark';
}

// Hook to get theme-aware card classes
export function useCardClass(): string {
  const { theme } = useThemeContext();
  
  return theme === 'light' ? 'bg-content1' : 'bg-content1 dark';
}
