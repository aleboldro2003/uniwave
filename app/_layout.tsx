import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/store/authStore';
import { useProfileStore } from '@/store/profileStore';
import { useThemeStore } from '@/store/themeStore';
import '../i18n';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { session, initialized, initialize } = useAuthStore();
  const { profile, fetchProfile, isProfileComplete, isLoading: profileLoading } = useProfileStore();
  const { loadTheme } = useThemeStore();
  const segments = useSegments();
  const router = useRouter();

  // Initialize theme
  useEffect(() => {
      loadTheme();
  }, []);

  // Initialize auth
  useEffect(() => {
    if (!initialized) {
      initialize();
    }
  }, [initialized]);

  // Fetch profile when session exists
  useEffect(() => {
      if (session && !profile) {
          fetchProfile();
      }
  }, [session, profile]);

  // Protect routes
  useEffect(() => {
    if (!initialized || profileLoading) return;

    const inAuthGroup = segments[0] === 'auth';
    const inOnboarding = segments[0] === 'onboarding';

    if (!session && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/auth');
    } else if (session) {
        // Assicuriamoci che il profilo sia caricato
        if (!profile) {
            fetchProfile();
            return;
        }
        
        if (!inAuthGroup && !isProfileComplete() && !inOnboarding) {
            // Redirect to onboarding if profile incomplete
            router.replace('/onboarding');
        } else if (inAuthGroup) {
            // Redirect to home (or onboarding) if authenticated and in auth group
             if (!isProfileComplete()) {
                 router.replace('/onboarding');
             } else {
                 router.replace('/(tabs)');
             }
        }
    }
  }, [session, initialized, segments, profile, profileLoading]);

  if (!initialized) {
      return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ title: 'Il mio Profilo' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="timetable-modal" options={{ presentation: 'modal', title: 'Gestisci Orario' }} />
        <Stack.Screen name="exam-modal" options={{ presentation: 'modal', title: 'Gestisci Esame' }} />
        <Stack.Screen name="task-modal" options={{ presentation: 'transparentModal', headerShown: false, animation: 'fade' }} />
      </Stack>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}
