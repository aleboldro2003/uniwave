import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Alert } from 'react-native';

export interface Exam {
  id: string;
  name: string;
  date?: string; // Date for future exams
  grade?: number; // Grade for passed exams
  credits: number;
  passed: boolean;
  laude?: boolean;
}

interface CareerState {
  exams: Exam[];
  fetchExams: () => Promise<void>;
  addExam: (exam: Omit<Exam, 'id'>) => Promise<void>;
  updateExam: (id: string, updates: Partial<Exam>) => Promise<void>;
  removeExam: (id: string) => Promise<void>;
  getStats: () => {
    average: number;
    weightedAverage: number;
    totalCredits: number;
    passedExamsCount: number;
  };
}

export const useCareerStore = create<CareerState>((set, get) => ({
  exams: [],

  fetchExams: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
        console.error(error);
        return;
    }

    const exams: Exam[] = data.map((e: any) => ({
        id: e.id,
        name: e.name,
        credits: e.credits,
        grade: e.grade,
        date: e.date,
        passed: e.passed,
        laude: e.laude
    }));

    set({ exams });
  },

  addExam: async (exam) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('exams')
      .insert({
          user_id: user.id,
          name: exam.name,
          credits: exam.credits,
          grade: exam.passed ? exam.grade : null,
          date: !exam.passed ? exam.date : null,
          passed: exam.passed,
          laude: exam.laude || false
      });

    if (error) Alert.alert('Errore', error.message);
    await get().fetchExams();
  },

  updateExam: async (id, updates) => {
    const { error } = await supabase
      .from('exams')
      .update({
          name: updates.name,
          credits: updates.credits,
          grade: updates.passed ? updates.grade : null,
          date: !updates.passed ? updates.date : null,
          passed: updates.passed,
          laude: updates.laude
      })
      .eq('id', id);

    if (error) Alert.alert('Errore', error.message);
    await get().fetchExams();
  },

  removeExam: async (id) => {
      const { error } = await supabase.from('exams').delete().eq('id', id);
      if (error) Alert.alert('Errore', error.message);
      await get().fetchExams();
  },

  getStats: () => {
    const { exams } = get();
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
  },
}));
