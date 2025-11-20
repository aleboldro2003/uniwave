import { create } from 'zustand';
import { format, getDay, isAfter, isBefore, parseISO } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { Alert } from 'react-native';

export interface Lesson {
  id: string;
  title: string;
  time: string;
  room: string;
  dayOfWeek: number;
  validFrom?: string;
  validTo?: string;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  due_date: string;
  due_time?: string; // HH:mm
}

interface CalendarState {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  
  weeklySchedule: Record<number, Lesson[]>;
  tasks: Record<string, Task[]>;
  
  // Actions
  fetchData: () => Promise<void>;
  
  addLesson: (lesson: Omit<Lesson, 'id'>) => Promise<void>;
  updateLesson: (id: string, lesson: Partial<Lesson>) => Promise<void>;
  removeLesson: (id: string) => Promise<void>;
  
  addTask: (task: Omit<Task, 'id' | 'completed'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  toggleTask: (taskId: string, completed: boolean) => Promise<void>;
  
  getLessonsForDate: (date: Date) => Lesson[];
}

const today = new Date();

export const useCalendarStore = create<CalendarState>((set, get) => ({
  selectedDate: today,
  weeklySchedule: {},
  tasks: {},

  setSelectedDate: (date) => set({ selectedDate: date }),

  fetchData: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch Lessons
    const { data: lessons, error: lessonsError } = await supabase
      .from('lessons')
      .select('*')
      .eq('user_id', user.id);

    if (lessonsError) console.error(lessonsError);
    
    // Group lessons by dayOfWeek
    const schedule: Record<number, Lesson[]> = {};
    lessons?.forEach((l: any) => {
      const day = l.day_of_week;
      if (!schedule[day]) schedule[day] = [];
      schedule[day].push({
        id: l.id,
        title: l.title,
        time: l.time,
        room: l.room,
        dayOfWeek: l.day_of_week,
        validFrom: l.valid_from,
        validTo: l.valid_to,
      });
    });

    // Fetch Tasks
    const { data: tasksData, error: tasksError } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id);

    if (tasksError) console.error(tasksError);

    // Group tasks by date
    const tasksMap: Record<string, Task[]> = {};
    tasksData?.forEach((t: any) => {
      const date = t.due_date; // YYYY-MM-DD
      if (!tasksMap[date]) tasksMap[date] = [];
      tasksMap[date].push({
          id: t.id,
          title: t.title,
          description: t.description,
          completed: t.completed,
          due_date: t.due_date,
          due_time: t.due_time
      });
    });

    set({ weeklySchedule: schedule, tasks: tasksMap });
  },

  addLesson: async (lesson) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('lessons')
      .insert({
        user_id: user.id,
        title: lesson.title,
        time: lesson.time,
        room: lesson.room,
        day_of_week: lesson.dayOfWeek,
        valid_from: lesson.validFrom || null,
        valid_to: lesson.validTo || null,
      })
      .select()
      .single();

    if (error) {
      Alert.alert('Errore', error.message);
      return;
    }
    await get().fetchData();
  },

  updateLesson: async (id, updates) => {
      const { error } = await supabase
          .from('lessons')
          .update({
              title: updates.title,
              time: updates.time,
              room: updates.room,
              day_of_week: updates.dayOfWeek,
              valid_from: updates.validFrom || null,
              valid_to: updates.validTo || null,
          })
          .eq('id', id);

      if (error) Alert.alert('Errore', error.message);
      await get().fetchData();
  },

  removeLesson: async (id) => {
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (error) Alert.alert('Errore', error.message);
    await get().fetchData();
  },

  addTask: async (task) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('tasks').insert({
      user_id: user.id,
      title: task.title,
      description: task.description || null,
      due_date: task.due_date,
      due_time: task.due_time || null,
      completed: false
    });

    if (error) Alert.alert('Errore', error.message);
    await get().fetchData();
  },

  updateTask: async (id, updates) => {
      const { error } = await supabase
        .from('tasks')
        .update({
            title: updates.title,
            description: updates.description,
            due_date: updates.due_date,
            due_time: updates.due_time,
            completed: updates.completed
        })
        .eq('id', id);

      if (error) Alert.alert('Errore', error.message);
      await get().fetchData();
  },

  removeTask: async (id) => {
      const { error } = await supabase.from('tasks').delete().eq('id', id);
      if (error) Alert.alert('Errore', error.message);
      await get().fetchData();
  },

  toggleTask: async (taskId, completed) => {
    const { error } = await supabase
        .from('tasks')
        .update({ completed })
        .eq('id', taskId);

    if (error) Alert.alert('Errore', error.message);
    await get().fetchData();
  },

  getLessonsForDate: (date: Date) => {
    const dayOfWeek = getDay(date); // 0-6
    const { weeklySchedule } = get();
    const lessons = weeklySchedule[dayOfWeek] || [];
    
    return lessons.filter(lesson => {
        if (lesson.validFrom && isBefore(date, parseISO(lesson.validFrom))) return false;
        if (lesson.validTo && isAfter(date, parseISO(lesson.validTo))) return false;
        return true;
    });
  }
}));
