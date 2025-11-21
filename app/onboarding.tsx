import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { useProfileStore } from '@/store/profileStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';

export default function OnboardingScreen() {
  const { updateProfile, fetchProfile } = useProfileStore();
  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('');
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const router = useRouter();

  const handleComplete = async () => {
    if (fullName && university) {
        await updateProfile({ full_name: fullName, university }, false);
        // Ricarica il profilo dal database per sincronizzare
        await fetchProfile();
        // Navigation will be handled by _layout redirect or we force it
        router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, padding: 24 }}>
          
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>Benvenuto in UniWave! 👋</Text>
            <Text style={[styles.subtitle, { color: theme.icon }]}>
                Prima di iniziare, dicci qualcosa su di te per personalizzare la tua esperienza.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={[styles.label, { color: theme.text }]}>Come ti chiami?</Text>
            <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
                placeholder="Nome e Cognome"
                placeholderTextColor={theme.icon}
                value={fullName}
                onChangeText={setFullName}
            />

            <Text style={[styles.label, { color: theme.text }]}>Quale università frequenti?</Text>
            <TextInput
                style={[styles.input, { color: theme.text, backgroundColor: theme.cardBackground, borderColor: theme.icon + '40' }]}
                placeholder="Es. Sapienza, Polimi..."
                placeholderTextColor={theme.icon}
                value={university}
                onChangeText={setUniversity}
            />
          </View>

          <TouchableOpacity 
            style={[styles.button, { backgroundColor: theme.tint, opacity: (fullName && university) ? 1 : 0.5 }]}
            onPress={handleComplete}
            disabled={!fullName || !university}
          >
              <Text style={styles.buttonText}>Inizia</Text>
          </TouchableOpacity>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
      marginTop: 40,
      marginBottom: 40,
  },
  title: {
      fontSize: 28,
      fontWeight: 'bold',
      marginBottom: 12,
  },
  subtitle: {
      fontSize: 16,
      lineHeight: 24,
  },
  form: {
      gap: 24,
  },
  label: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 8,
  },
  input: {
      borderWidth: 1,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
  },
  button: {
      marginTop: 'auto',
      marginBottom: 20,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
  },
  buttonText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 18,
  }
});

