import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useCareerStore } from '@/store/careerStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from 'expo-router';

export default function StatsScreen() {
  const { exams, fetchExams } = useCareerStore();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { t } = useTranslation();

  // Ricarica gli esami quando la pagina viene visualizzata per assicurarsi che le stats siano aggiornate
  useFocusEffect(
    useCallback(() => {
      fetchExams();
    }, [fetchExams])
  );

  // Calcola le statistiche direttamente da exams in modo reattivo
  const stats = useMemo(() => {
    const passedExams = exams.filter((e) => e.passed && e.grade !== undefined);
    
    if (passedExams.length === 0) {
      return { average: 0, weightedAverage: 0, totalCredits: 0, passedExamsCount: 0 };
    }

    const totalCredits = passedExams.reduce((acc, e) => acc + e.credits, 0);
    const sumGrades = passedExams.reduce((acc, e) => acc + (e.grade || 0), 0);
    const sumWeighted = passedExams.reduce((acc, e) => acc + (e.grade || 0) * e.credits, 0);

    return {
      average: parseFloat((sumGrades / passedExams.length).toFixed(2)),
      weightedAverage: parseFloat((sumWeighted / totalCredits).toFixed(2)),
      totalCredits,
      passedExamsCount: passedExams.length,
    };
  }, [exams]);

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
