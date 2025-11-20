import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { useCalendarStore } from '@/store/calendarStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { format } from 'date-fns';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function TaskModal() {
  const { addTask, updateTask, removeTask, tasks, selectedDate } = useCalendarStore();
  const router = useRouter();
  const params = useLocalSearchParams();
  const taskId = params.id as string;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueTime, setDueTime] = useState('');
  
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  useEffect(() => {
      if (taskId) {
          // Search task in all dates (or optimized if we passed date)
          const dateKey = format(selectedDate, 'yyyy-MM-dd');
          const dayTasks = tasks[dateKey] || [];
          const task = dayTasks.find(t => t.id === taskId);
          
          if (task) {
              setTitle(task.title);
              setDescription(task.description || '');
              setDueTime(task.due_time || '');
          }
      }
  }, [taskId]);

  const handleSave = async () => {
    if (!title.trim()) return;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    
    if (taskId) {
        await updateTask(taskId, {
            title,
            description: description || undefined,
            due_time: dueTime || undefined
        });
    } else {
        await addTask({
            title,
            description: description || undefined,
            due_date: dateStr,
            due_time: dueTime || undefined,
            completed: false
        });
    }
    router.back();
  };

  const handleDelete = async () => {
      Alert.alert(
          "Elimina Compito",
          "Sei sicuro di voler eliminare questo compito?",
          [
              { text: "Annulla", style: "cancel" },
              { 
                  text: "Elimina", 
                  style: "destructive", 
                  onPress: async () => {
                      await removeTask(taskId);
                      router.back();
                  }
              }
          ]
      );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <TouchableOpacity style={styles.overlay} onPress={() => router.back()} activeOpacity={1}>
        {/* Transparent overlay to close on click outside (simulated) */}
      </TouchableOpacity>
      
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header]}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                <Text style={{ color: theme.text, fontSize: 16 }}>Annulla</Text>
            </TouchableOpacity>
            <Text style={[styles.title, { color: theme.text }]}>
                {taskId ? 'Modifica' : 'Nuovo Compito'}
            </Text>
            <TouchableOpacity onPress={handleSave} style={styles.saveButtonHeader}>
                <Text style={{ color: theme.tint, fontWeight: 'bold', fontSize: 16 }}>Salva</Text>
            </TouchableOpacity>
        </View>

        <View style={styles.form}>
            <Text style={[styles.label, { color: theme.icon }]}>TITOLO</Text>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
              placeholder="Cosa devi fare?"
              placeholderTextColor={theme.icon}
              value={title}
              onChangeText={setTitle}
              autoFocus={!taskId}
            />

            <Text style={[styles.label, { color: theme.icon }]}>DESCRIZIONE</Text>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40', height: 80 }]}
              placeholder="Note aggiuntive..."
              placeholderTextColor={theme.icon}
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <Text style={[styles.label, { color: theme.icon }]}>ORARIO SCADENZA (Opzionale)</Text>
            <TextInput
              style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
              placeholder="HH:mm (es. 14:30)"
              placeholderTextColor={theme.icon}
              value={dueTime}
              onChangeText={setDueTime}
              maxLength={5}
            />
            
            {taskId && (
                <TouchableOpacity 
                    style={[styles.deleteButton]}
                    onPress={handleDelete}
                >
                    <IconSymbol name="trash.fill" size={20} color="#FF3B30" />
                    <Text style={styles.deleteButtonText}>Elimina Compito</Text>
                </TouchableOpacity>
            )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.3)',
  },
  container: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    height: '80%', // Occupy 80% of screen
  },
  header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: '#eee',
  },
  closeButton: {
      padding: 8,
  },
  saveButtonHeader: {
      padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  form: {
    padding: 24,
  },
  label: {
      fontSize: 12,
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
  deleteButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 32,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
  deleteButtonText: {
    color: '#FF3B30',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
