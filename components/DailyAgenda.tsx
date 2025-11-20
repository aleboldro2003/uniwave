import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useCalendarStore } from '@/store/calendarStore';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';

export const DailyAgenda = () => {
  const { selectedDate, tasks, toggleTask, getLessonsForDate } = useCalendarStore();
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const router = useRouter();

  const dateKey = format(selectedDate, 'yyyy-MM-dd');
  // Fetch recurring lessons for the selected day
  const dailyLessons = getLessonsForDate(selectedDate);
  const dailyTasks = tasks[dateKey] || [];

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('home.lessons')}</Text>
        {dailyLessons.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.icon }]}>{t('home.noLessons')}</Text>
        ) : (
          dailyLessons.map((lesson) => (
            <View key={lesson.id} style={[styles.card, { backgroundColor: theme.cardBackground || '#f0f0f0' }]}>
              <View style={styles.timeContainer}>
                <Text style={[styles.time, { color: theme.tint }]}>{lesson.time}</Text>
              </View>
              <View style={styles.lessonInfo}>
                <Text style={[styles.lessonTitle, { color: theme.text }]}>{lesson.title}</Text>
                <Text style={[styles.room, { color: theme.icon }]}>{lesson.room}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('home.tasks')}</Text>
        {dailyTasks.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.icon }]}>{t('home.noTasks')}</Text>
        ) : (
          dailyTasks.map((task) => (
            <TouchableOpacity 
                key={task.id} 
                onPress={() => router.push({ pathname: "/task-modal", params: { id: task.id } })}
                style={[styles.taskCard, { backgroundColor: theme.cardBackground || '#f0f0f0' }]}
            >
               <TouchableOpacity onPress={() => toggleTask(task.id, !task.completed)}>
                   <IconSymbol 
                        size={24} 
                        name={task.completed ? "checkmark.circle.fill" : "circle"} 
                        color={task.completed ? theme.tint : theme.icon} 
                   />
               </TouchableOpacity>
               
               <View style={{ flex: 1 }}>
                   <Text style={[
                       styles.taskTitle, 
                       { color: theme.text },
                       task.completed && { textDecorationLine: 'line-through', opacity: 0.6 }
                   ]}>
                       {task.title}
                   </Text>
                   {task.due_time && (
                       <Text style={{ color: theme.tint, fontSize: 12 }}>
                           {task.due_time}
                       </Text>
                   )}
                   {task.description && (
                       <Text style={{ color: theme.icon, fontSize: 12 }} numberOfLines={1}>
                           {task.description}
                       </Text>
                   )}
               </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  emptyText: {
    fontStyle: 'italic',
  },
  card: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 16,
  },
  timeContainer: {
    justifyContent: 'center',
  },
  time: {
    fontWeight: 'bold',
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  room: {
    fontSize: 14,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  taskTitle: {
    fontSize: 16,
  },
});
