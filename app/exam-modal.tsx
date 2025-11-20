import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Switch, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { useCareerStore, Exam } from '@/store/careerStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function ExamModal() {
  const { exams, addExam, updateExam, removeExam } = useCareerStore();
  const router = useRouter();
  const params = useLocalSearchParams();
  const examId = params.id as string;

  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  const [name, setName] = useState('');
  const [credits, setCredits] = useState('');
  const [grade, setGrade] = useState('');
  const [passed, setPassed] = useState(false);
  const [date, setDate] = useState('');

  useEffect(() => {
    if (examId) {
      const exam = exams.find(e => e.id === examId);
      if (exam) {
        setName(exam.name);
        setCredits(exam.credits.toString());
        setGrade(exam.grade?.toString() || '');
        setPassed(exam.passed);
        setDate(exam.date || '');
      }
    }
  }, [examId]);

  const handleSave = () => {
    if (!name || !credits) return;

    const examData: Partial<Exam> = {
      name,
      credits: parseInt(credits),
      passed,
      grade: passed && grade ? parseInt(grade) : undefined,
      date: !passed ? date : undefined,
    };

    if (examId) {
      updateExam(examId, examData);
    } else {
      addExam({
        id: Math.random().toString(36).substr(2, 9),
        ...examData,
      } as Exam);
    }
    router.back();
  };

  const handleDelete = () => {
      if (examId) {
          removeExam(examId);
          router.back();
      }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.form}>
            <Text style={[styles.label, { color: theme.text }]}>Nome Esame</Text>
            <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.icon + '40', backgroundColor: theme.cardBackground }]}
                value={name}
                onChangeText={setName}
                placeholder="Es. Analisi 2"
                placeholderTextColor={theme.icon}
            />

            <Text style={[styles.label, { color: theme.text }]}>Crediti (CFU)</Text>
            <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.icon + '40', backgroundColor: theme.cardBackground }]}
                value={credits}
                onChangeText={setCredits}
                keyboardType="numeric"
                placeholder="Es. 9"
                placeholderTextColor={theme.icon}
            />

            <View style={styles.switchRow}>
                <Text style={[styles.label, { marginBottom: 0, color: theme.text }]}>Esame Superato?</Text>
                <Switch value={passed} onValueChange={setPassed} trackColor={{ true: theme.tint }} />
            </View>

            {passed ? (
                <>
                    <Text style={[styles.label, { color: theme.text }]}>Voto</Text>
                    <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.icon + '40', backgroundColor: theme.cardBackground }]}
                        value={grade}
                        onChangeText={setGrade}
                        keyboardType="numeric"
                        placeholder="Es. 28"
                        placeholderTextColor={theme.icon}
                    />
                </>
            ) : (
                <>
                    <Text style={[styles.label, { color: theme.text }]}>Data Appello</Text>
                     <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.icon + '40', backgroundColor: theme.cardBackground }]}
                        value={date}
                        onChangeText={setDate}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={theme.icon}
                    />
                </>
            )}

            <TouchableOpacity 
                style={[styles.saveButton, { backgroundColor: theme.tint }]}
                onPress={handleSave}
            >
                <Text style={styles.saveButtonText}>{examId ? 'Aggiorna' : 'Salva'}</Text>
            </TouchableOpacity>

            {examId && (
                 <TouchableOpacity 
                    style={[styles.deleteButton]}
                    onPress={handleDelete}
                >
                    <Text style={styles.deleteButtonText}>Elimina Esame</Text>
                </TouchableOpacity>
            )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  switchRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 24,
      marginBottom: 16,
  },
  saveButton: {
    marginTop: 32,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  deleteButton: {
      marginTop: 16,
      padding: 16,
      alignItems: 'center',
  },
  deleteButtonText: {
      color: '#FF3B30',
      fontWeight: '600',
      fontSize: 16,
  }
});

