import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useProfileStore } from '@/store/profileStore';
import { useAuthStore } from '@/store/authStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const { profile, fetchProfile, updateProfile, isLoading } = useProfileStore();
  const { signOut } = useAuthStore();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const router = useRouter();

  // Local state for form
  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('');
  const [degree, setDegree] = useState('');
  const [year, setYear] = useState('');
  const [studentId, setStudentId] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setUniversity(profile.university || '');
      setDegree(profile.degree || '');
      setYear(profile.year?.toString() || '');
      setStudentId(profile.student_id || '');
    }
  }, [profile]);

  const handleSave = () => {
    updateProfile({
        full_name: fullName,
        university,
        degree,
        year: year ? parseInt(year) : undefined,
        student_id: studentId
    });
  };

  const handleLogout = async () => {
      await signOut();
      router.replace('/auth');
  };

  if (isLoading && !profile) {
      return <View style={[styles.container, { justifyContent: 'center', backgroundColor: theme.background }]}><ActivityIndicator /></View>;
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
        
        <View style={styles.header}>
            <View style={[styles.avatar, { backgroundColor: theme.tint }]}>
                <Text style={styles.avatarText}>
                    {fullName ? fullName.charAt(0).toUpperCase() : '?'}
                </Text>
            </View>
            <Text style={[styles.email, { color: theme.icon }]}>{profile?.email}</Text>
        </View>

        <View style={styles.form}>
            <Text style={[styles.label, { color: theme.icon }]}>NOME COMPLETO</Text>
            <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Mario Rossi"
                placeholderTextColor={theme.icon}
            />

            <Text style={[styles.label, { color: theme.icon }]}>UNIVERSITÀ / SCUOLA</Text>
            <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
                value={university}
                onChangeText={setUniversity}
                placeholder="Politecnico di Milano"
                placeholderTextColor={theme.icon}
            />

            <Text style={[styles.label, { color: theme.icon }]}>CORSO DI LAUREA</Text>
            <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
                value={degree}
                onChangeText={setDegree}
                placeholder="Ingegneria Informatica"
                placeholderTextColor={theme.icon}
            />

            <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={[styles.label, { color: theme.icon }]}>ANNO</Text>
                    <TextInput
                        style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
                        value={year}
                        onChangeText={setYear}
                        keyboardType="numeric"
                        placeholder="1"
                        placeholderTextColor={theme.icon}
                    />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                     <Text style={[styles.label, { color: theme.icon }]}>MATRICOLA</Text>
                    <TextInput
                        style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
                        value={studentId}
                        onChangeText={setStudentId}
                        placeholder="123456"
                        placeholderTextColor={theme.icon}
                    />
                </View>
            </View>

            <TouchableOpacity 
                style={[styles.saveButton, { backgroundColor: theme.tint }]}
                onPress={handleSave}
            >
                <Text style={styles.saveButtonText}>Salva Modifiche</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={[styles.logoutButton]}
                onPress={handleLogout}
            >
                <IconSymbol name="arrow.right.circle.fill" size={20} color="#FF3B30" />
                <Text style={styles.logoutButtonText}>Esci</Text>
            </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
      alignItems: 'center',
      padding: 32,
  },
  avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
  },
  avatarText: {
      color: '#fff',
      fontSize: 32,
      fontWeight: 'bold',
  },
  email: {
      fontSize: 16,
  },
  form: {
      padding: 16,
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
  row: {
      flexDirection: 'row',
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
      fontSize: 16,
  },
  logoutButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 8,
      marginTop: 32,
      marginBottom: 50,
      padding: 16,
  },
  logoutButtonText: {
      color: '#FF3B30',
      fontWeight: 'bold',
      fontSize: 16,
  }
});

