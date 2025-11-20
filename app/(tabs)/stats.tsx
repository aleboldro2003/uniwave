import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useCareerStore } from '@/store/careerStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from 'react-i18next';

export default function StatsScreen() {
  const { getStats } = useCareerStore();
  const stats = getStats();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { t } = useTranslation();

  const StatBox = ({ title, value, suffix = '' }: { title: string; value: string | number; suffix?: string }) => (
    <View style={[styles.statBox, { backgroundColor: theme.cardBackground }]}>
      <Text style={[styles.statTitle, { color: theme.icon }]}>{title}</Text>
      <Text style={[styles.statValue, { color: theme.text }]}>
        {value}
        <Text style={styles.statSuffix}>{suffix}</Text>
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>{t('stats.title')}</Text>
        
        <View style={styles.grid}>
            <StatBox title={t('stats.weighted')} value={stats.weightedAverage} />
            <StatBox title={t('stats.arithmetic')} value={stats.average} />
            <StatBox title={t('stats.totalCredits')} value={stats.totalCredits} />
            <StatBox title="Esami Superati" value={stats.passedExamsCount} />
        </View>

        <View style={[styles.projectionCard, { backgroundColor: theme.tint }]}>
            <Text style={styles.projectionTitle}>{t('stats.projection')}</Text>
            <Text style={styles.projectionValue}>
                {((stats.weightedAverage * 110) / 30).toFixed(0)} 
                <Text style={styles.projectionSuffix}>/110</Text>
            </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  headerTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statBox: {
    width: '48%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: 1.2,
  },
  statTitle: {
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statSuffix: {
    fontSize: 16,
    fontWeight: 'normal',
  },
  projectionCard: {
      padding: 24,
      borderRadius: 20,
      alignItems: 'center',
  },
  projectionTitle: {
      color: 'rgba(255,255,255,0.8)',
      fontSize: 16,
      marginBottom: 8,
  },
  projectionValue: {
      color: '#fff',
      fontSize: 48,
      fontWeight: 'bold',
  },
  projectionSuffix: {
      fontSize: 24,
      opacity: 0.8,
  }
});
