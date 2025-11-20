import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance, ColorSchemeName } from 'react-native';

type ThemeType = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: ThemeType;
  colorScheme: ColorSchemeName; // The actual resolved color scheme
  setTheme: (theme: ThemeType) => Promise<void>;
  loadTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'system',
  colorScheme: Appearance.getColorScheme(),
  
  setTheme: async (theme) => {
    await AsyncStorage.setItem('user_theme', theme);
    
    let resolvedScheme: ColorSchemeName = 'light';
    if (theme === 'system') {
        resolvedScheme = Appearance.getColorScheme();
    } else {
        resolvedScheme = theme;
    }

    set({ theme, colorScheme: resolvedScheme });
  },

  loadTheme: async () => {
    const savedTheme = (await AsyncStorage.getItem('user_theme')) as ThemeType | null;
    const theme = savedTheme || 'system';
    
    let resolvedScheme: ColorSchemeName = 'light';
    if (theme === 'system') {
        resolvedScheme = Appearance.getColorScheme();
    } else {
        resolvedScheme = theme;
    }

    set({ theme, colorScheme: resolvedScheme });
  }
}));

// Listen for system changes if in system mode
Appearance.addChangeListener(({ colorScheme }) => {
    const { theme } = useThemeStore.getState();
    if (theme === 'system') {
        useThemeStore.setState({ colorScheme });
    }
});

