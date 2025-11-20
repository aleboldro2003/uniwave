import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Exam } from '@/store/careerStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from 'react-i18next';

interface ExamCardProps {
  exam: Exam;
}

export const ExamCard = ({ exam }: ExamCardProps) => {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { t } = useTranslation();

  return (
    <View style={[styles.card, { backgroundColor: theme.cardBackground }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>{exam.name}</Text>
        <View style={[
            styles.badge, 
            { backgroundColor: exam.passed ? '#34C759' : theme.tint }
        ]}>
            <Text style={styles.badgeText}>
                {exam.passed ? t('exams.passed') : t('exams.todo')}
            </Text>
        </View>
      </View>
      
      <View style={styles.details}>
        <Text style={[styles.detailText, { color: theme.icon }]}>
          {exam.credits} {t('exams.credits')}
        </Text>
        {exam.passed ? (
          <Text style={[styles.grade, { color: theme.text }]}>
            {exam.grade}{exam.laude ? 'L' : ''}
          </Text>
        ) : (
          <Text style={[styles.date, { color: theme.text }]}>
            {exam.date || 'TBA'}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
  },
  grade: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  date: {
    fontSize: 14,
    fontWeight: '500',
  },
});

