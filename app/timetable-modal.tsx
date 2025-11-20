import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView, Alert } from 'react-native';
import { useCalendarStore, Lesson } from '@/store/calendarStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from 'react-i18next';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';

export default function TimetableModal() {
  const { weeklySchedule, addLesson, updateLesson, removeLesson } = useCalendarStore();
  const [selectedDay, setSelectedDay] = useState(1); // Monday default
  
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [room, setRoom] = useState('');
  const [validFrom, setValidFrom] = useState('');
  const [validTo, setValidTo] = useState('');

  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const { t } = useTranslation();
  const router = useRouter();

  const days = [
      { id: 1, label: 'Lun' }, { id: 2, label: 'Mar' }, { id: 3, label: 'Mer' },
      { id: 4, label: 'Gio' }, { id: 5, label: 'Ven' }, { id: 6, label: 'Sab' }, { id: 0, label: 'Dom' }
  ];

  const handleEdit = (lesson: Lesson) => {
    setEditingId(lesson.id);
    setTitle(lesson.title);
    
    // Split "09:00 - 11:00" into start and end
    const parts = lesson.time.split(' - ');
    if (parts.length === 2) {
        setStartTime(parts[0]);
        setEndTime(parts[1]);
    } else {
        setStartTime(lesson.time);
        setEndTime('');
    }
    
    setRoom(lesson.room);
    setValidFrom(lesson.validFrom || '');
    setValidTo(lesson.validTo || '');
  };

  const handleCancelEdit = () => {
      setEditingId(null);
      setTitle('');
      setStartTime('');
      setEndTime('');
      setRoom('');
      setValidFrom('');
      setValidTo('');
  };

  const handleSave = () => {
    if (!title || !startTime || !endTime) {
        Alert.alert("Errore", "Titolo, Ora Inizio e Ora Fine sono obbligatori");
        return;
    }

    const timeString = `${startTime} - ${endTime}`;

    if (editingId) {
        updateLesson(editingId, {
            title,
            time: timeString,
            room,
            validFrom: validFrom || undefined,
            validTo: validTo || undefined,
            dayOfWeek: selectedDay
        });
    } else {
        addLesson({ 
            title, 
            time: timeString, 
            room, 
            dayOfWeek: selectedDay,
            validFrom: validFrom || undefined,
            validTo: validTo || undefined
        });
    }
    
    handleCancelEdit();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        
        {/* Day Selector */}
        <View style={styles.daySelector}>
          {days.map((day) => (
            <TouchableOpacity
              key={day.id}
              onPress={() => setSelectedDay(day.id)}
              style={[
                styles.dayButton,
                selectedDay === day.id && { backgroundColor: theme.tint }
              ]}
            >
              <Text style={[
                styles.dayText,
                selectedDay === day.id ? { color: '#fff' } : { color: theme.text }
              ]}>{day.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView style={styles.content}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Lezioni del Giorno</Text>
          
          {(weeklySchedule[selectedDay] || []).map((lesson) => (
            <TouchableOpacity 
                key={lesson.id} 
                style={[
                    styles.lessonRow, 
                    { backgroundColor: theme.cardBackground },
                    editingId === lesson.id && { borderColor: theme.tint, borderWidth: 2 }
                ]}
                onPress={() => handleEdit(lesson)}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.lessonTitle, { color: theme.text }]}>{lesson.title}</Text>
                <Text style={{ color: theme.icon }}>{lesson.time} • {lesson.room}</Text>
                {(lesson.validFrom || lesson.validTo) && (
                    <Text style={{ color: theme.icon, fontSize: 10, marginTop: 2 }}>
                        {lesson.validFrom ? `Dal ${lesson.validFrom}` : ''} 
                        {lesson.validTo ? ` Al ${lesson.validTo}` : ''}
                    </Text>
                )}
              </View>
              <TouchableOpacity onPress={() => removeLesson(lesson.id)}>
                <IconSymbol name="trash.fill" size={20} color="#FF3B30" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}

          <View style={[styles.addForm, { backgroundColor: theme.cardBackground }]}>
            <Text style={[styles.formTitle, { color: theme.text }]}>
                {editingId ? 'Modifica Lezione' : 'Aggiungi Lezione'}
            </Text>
            
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.icon + '40' }]}
              placeholder="Materia (es. Analisi)"
              placeholderTextColor={theme.icon}
              value={title}
              onChangeText={setTitle}
            />
             
             <View style={styles.row}>
                <TextInput
                    style={[styles.input, { flex: 1, marginRight: 8, color: theme.text, borderColor: theme.icon + '40' }]}
                    placeholder="Inizio (09:00)"
                    placeholderTextColor={theme.icon}
                    value={startTime}
                    onChangeText={setStartTime}
                    maxLength={5}
                />
                <TextInput
                    style={[styles.input, { flex: 1, marginLeft: 8, color: theme.text, borderColor: theme.icon + '40' }]}
                    placeholder="Fine (11:00)"
                    placeholderTextColor={theme.icon}
                    value={endTime}
                    onChangeText={setEndTime}
                    maxLength={5}
                />
             </View>

             <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.icon + '40' }]}
              placeholder="Aula (es. A1)"
              placeholderTextColor={theme.icon}
              value={room}
              onChangeText={setRoom}
            />

             <View style={styles.row}>
                <TextInput
                    style={[styles.input, { flex: 1, marginRight: 8, color: theme.text, borderColor: theme.icon + '40' }]}
                    placeholder="Dal (YYYY-MM-DD)"
                    placeholderTextColor={theme.icon}
                    value={validFrom}
                    onChangeText={setValidFrom}
                />
                <TextInput
                    style={[styles.input, { flex: 1, marginLeft: 8, color: theme.text, borderColor: theme.icon + '40' }]}
                    placeholder="Al (YYYY-MM-DD)"
                    placeholderTextColor={theme.icon}
                    value={validTo}
                    onChangeText={setValidTo}
                />
             </View>
            
            <View style={styles.buttonRow}>
                {editingId && (
                     <TouchableOpacity 
                        style={[styles.cancelButton, { borderColor: theme.icon }]}
                        onPress={handleCancelEdit}
                    >
                        <Text style={{ color: theme.text }}>Annulla</Text>
                    </TouchableOpacity>
                )}
                <TouchableOpacity 
                    style={[styles.addButton, { backgroundColor: theme.tint, flex: 1 }]}
                    onPress={handleSave}
                >
                    <Text style={styles.addButtonText}>{editingId ? 'Aggiorna' : 'Aggiungi'}</Text>
                </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  daySelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  dayButton: {
    padding: 10,
    borderRadius: 20,
    minWidth: 40,
    alignItems: 'center',
  },
  dayText: {
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  lessonTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  addForm: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    marginBottom: 50,
  },
  formTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
  },
  buttonRow: {
      flexDirection: 'row',
      gap: 12,
  },
  addButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
      padding: 12,
      borderRadius: 8,
      alignItems: 'center',
      borderWidth: 1,
      width: 100,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
