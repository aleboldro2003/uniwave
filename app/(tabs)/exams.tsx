import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform } from 'react-native';
import { useCareerStore } from '@/store/careerStore';
import { ExamCard } from '@/components/ExamCard';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ExamsScreen() {
  const { exams, fetchExams } = useCareerStore();
  const [filter, setFilter] = useState<'todo' | 'passed'>('todo');
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { t } = useTranslation();
  const router = useRouter();

  useEffect(() => {
      fetchExams();
  }, []);

  const filteredExams = exams.filter((exam) => 
    filter === 'todo' ? !exam.passed : exam.passed
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[
            styles.tab, 
            filter === 'todo' && { borderBottomWidth: 2, borderBottomColor: theme.tint }
          ]}
          onPress={() => setFilter('todo')}
        >
          <Text style={[
              styles.tabText, 
              { color: filter === 'todo' ? theme.tint : theme.icon }
          ]}>
              {t('exams.todo')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab, 
            filter === 'passed' && { borderBottomWidth: 2, borderBottomColor: theme.tint }
          ]}
          onPress={() => setFilter('passed')}
        >
          <Text style={[
              styles.tabText, 
              { color: filter === 'passed' ? theme.tint : theme.icon }
          ]}>
              {t('exams.passed')}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredExams}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
            <TouchableOpacity onPress={() => router.push({ pathname: "/exam-modal", params: { id: item.id } })}>
                <ExamCard exam={item} />
            </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
            <Text style={[styles.emptyText, { color: theme.icon }]}>
                {t('home.noTasks')}
            </Text>
        }
      />

      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: theme.tint }]}
        onPress={() => router.push("/exam-modal")}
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
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100, // Space for FAB
  },
  emptyText: {
      textAlign: 'center',
      marginTop: 20,
      fontStyle: 'italic',
  },
  fab: {
    position: 'absolute',
    bottom: 100, // Increased to clear the TabBar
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
