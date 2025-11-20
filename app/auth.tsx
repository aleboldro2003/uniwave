import React, { useState } from 'react';
import { Alert, StyleSheet, View, AppState, TextInput, TouchableOpacity, Text, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Linking from 'expo-linking';

AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  async function handleAuth() {
    setLoading(true);
    
    if (isSignUp) {
        const { data: { session }, error } = await supabase.auth.signUp({
            email,
            password,
        });
        if (error) Alert.alert("Errore Registrazione", error.message);
        else if (!session) Alert.alert("Controlla la tua email", "Ti abbiamo inviato un link di conferma!");
    } else {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) Alert.alert("Errore Login", error.message);
    }
    
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
            <IconSymbol name="house.fill" size={60} color={theme.tint} />
            <Text style={[styles.title, { color: theme.text }]}>UniWave</Text>
            <Text style={[styles.subtitle, { color: theme.icon }]}>
                {isSignUp ? "Crea il tuo account" : "Bentornato!"}
            </Text>
        </View>

        <View style={styles.form}>
            <TextInput
                style={[styles.input, { backgroundColor: theme.cardBackground, color: theme.text, borderColor: theme.icon + '40' }]}
                onChangeText={(text) => setEmail(text)}
                value={email}
                placeholder="email@universita.it"
                placeholderTextColor={theme.icon}
                autoCapitalize={'none'}
                keyboardType="email-address"
            />
            <TextInput
                style={[styles.input, { backgroundColor: theme.cardBackground, color: theme.text, borderColor: theme.icon + '40' }]}
                onChangeText={(text) => setPassword(text)}
                value={password}
                secureTextEntry={true}
                placeholder="Password"
                placeholderTextColor={theme.icon}
                autoCapitalize={'none'}
            />
            
            <TouchableOpacity 
                style={[styles.button, { backgroundColor: theme.tint, opacity: loading ? 0.7 : 1 }]} 
                onPress={handleAuth}
                disabled={loading}
            >
                <Text style={styles.buttonText}>
                    {loading ? 'Caricamento...' : (isSignUp ? 'Registrati' : 'Accedi')}
                </Text>
            </TouchableOpacity>

            <View style={styles.switchContainer}>
                <Text style={{ color: theme.text }}>
                    {isSignUp ? "Hai già un account?" : "Non hai un account?"}
                </Text>
                <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
                    <Text style={[styles.linkText, { color: theme.tint }]}>
                        {isSignUp ? " Accedi" : " Registrati"}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
      alignItems: 'center',
      marginBottom: 40,
  },
  title: {
      fontSize: 36,
      fontWeight: 'bold',
      marginTop: 10,
  },
  subtitle: {
      fontSize: 18,
      marginTop: 8,
  },
  form: {
      gap: 16,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    fontSize: 16,
  },
  button: {
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 10,
  },
  buttonText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 16,
  },
  switchContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 20,
  },
  linkText: {
      fontWeight: 'bold',
  }
});
