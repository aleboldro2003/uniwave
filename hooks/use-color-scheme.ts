import { useThemeStore } from '@/store/themeStore';

export function useColorScheme() {
  const { colorScheme } = useThemeStore();
  return colorScheme;
}
