import React, { useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { WeekCalendarStrip } from '@/components/WeekCalendarStrip';
import { DailyAgenda } from '@/components/DailyAgenda';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useCalendarStore } from '@/store/calendarStore';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { t } = useTranslation();
  const router = useRouter();
  const { fetchData } = useCalendarStore();

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
         {/* Header content if needed, currently handled by WeekCalendarStrip mostly */}
      </View>
      <WeekCalendarStrip />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <DailyAgenda />
      </ScrollView>

      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: theme.tint }]}
        onPress={() => router.push("/task-modal")}
      >
          <IconSymbol name="plus" size={32} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    // Add header styles if needed
  },
  scrollContent: {
    paddingBottom: 100, // Space for tab bar
  },
  fab: {
    position: 'absolute',
    bottom: 100, // Clear tab bar
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  }
});
